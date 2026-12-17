import {
	createHash,
	createPublicKey,
	type KeyObject,
	randomUUID,
	sign,
	verify,
} from "node:crypto";
import { z } from "zod";
import type { Store } from "./store.ts";

export const identity = z.string().regex(/^[a-zA-Z0-9_-]+$/);
export const id = z.uuidv4();
const time = z.iso.datetime({ precision: 3 });
const digest = z.string().regex(/^[0-9a-f]{64}$/);
const manifest = z.strictObject({
	id,
	sender: identity,
	recipient: identity,
	expires: time,
	sha256: digest,
	tier: z.enum(["shared", "signal-only"]),
	name: z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/),
});
const signature = z.base64();
const receipt = z.strictObject({
	manifestHash: digest,
	action: z.enum(["send", "claim", "revoke"]),
	by: identity,
	at: time,
	signature,
});
const record = z.strictObject({
	manifest,
	signature,
	send: receipt,
	claim: receipt.optional(),
	revoke: receipt.optional(),
	data: z.base64().optional(),
});
type RecordData = z.infer<typeof record>;
type Manifest = z.infer<typeof manifest>;
export const input = z.discriminatedUnion("tier", [
	z.strictObject({
		tier: z.literal("shared"),
		recipient: identity,
		expires: time,
		name: manifest.shape.name,
		data: z.base64(),
	}),
	z.strictObject({
		tier: z.literal("signal-only"),
		recipient: identity,
		expires: time,
	}),
]);
const hash = (bytes: Buffer) =>
	createHash("sha256").update(bytes).digest("hex");
// Explicit field order keeps signatures independent of JSON property order.
function encode(m: Manifest) {
	return Buffer.from(
		JSON.stringify([
			"c2c/1",
			m.id,
			m.sender,
			m.recipient,
			m.expires,
			m.sha256,
			m.tier,
			m.name,
		]),
	);
}
function proof(action: string, by: string, at: string, manifestHash: string) {
	return Buffer.from(
		JSON.stringify(["c2c/1/receipt", action, by, at, manifestHash]),
	);
}
export function transfers(
	store: Store,
	me: string,
	key: KeyObject,
	keys: Map<string, KeyObject>,
	owner: string,
) {
	const local = createPublicKey(key);
	if (
		keys.size !== 2 ||
		!keys.has(owner) ||
		!keys.get(me)?.equals(local) ||
		[...keys].some(
			([name, k]) =>
				!identity.safeParse(name).success ||
				k.asymmetricKeyType !== "ed25519" ||
				k.type !== "public" ||
				(name !== me && k.equals(local)),
		)
	)
		throw Error("Check owner, identities and Ed25519 keys");
	function signed(bytes: Buffer) {
		return sign(null, bytes, key).toString("base64");
	}
	function check(by: string, bytes: Buffer, sig: string) {
		const pub = keys.get(by);
		if (!pub || !verify(null, bytes, pub, Buffer.from(sig, "base64")))
			throw Error("Invalid signature");
	}
	function issue(action: "send" | "claim" | "revoke", m: Manifest) {
		const at = new Date().toISOString(),
			manifestHash = hash(encode(m));
		return {
			action,
			by: me,
			at,
			manifestHash,
			signature: signed(proof(action, me, at, manifestHash)),
		};
	}
	function validate(value: unknown, expected: string) {
		const r = record.parse(value),
			m = r.manifest;
		if (m.id !== expected || m.sender === m.recipient || !keys.has(m.recipient))
			throw Error("Invalid routing");
		check(m.sender, encode(m), r.signature);
		for (const [action, by] of [
			["send", m.sender],
			["claim", m.recipient],
			["revoke", owner],
		] as const) {
			const p = r[action];
			if (!p) continue;
			if (
				p.action !== action ||
				p.by !== by ||
				p.manifestHash !== hash(encode(m))
			)
				throw Error("Receipt mismatch");
			check(by, proof(action, by, p.at, p.manifestHash), p.signature);
		}
		if (
			r.revoke
				? r.data !== undefined
				: r.data === undefined ||
					hash(Buffer.from(r.data, "base64")) !== m.sha256
		)
			throw Error("Payload mismatch");
		if (
			m.tier === "signal-only" &&
			(m.name !== "signal" || m.sha256 !== hash(Buffer.alloc(0)))
		)
			throw Error("Invalid signal");
		return r;
	}
	function summary(r: RecordData) {
		const { data: _, ...audit } = r;
		return { ...audit, expired: Date.parse(r.manifest.expires) <= Date.now() };
	}
	async function read(uuid: string) {
		const { value, version } = await store.get(id.parse(uuid));
		return { r: validate(value, uuid), version };
	}
	return {
		async send(value: z.infer<typeof input>) {
			const req = input.parse(value);
			if (
				!keys.has(req.recipient) ||
				req.recipient === me ||
				Date.parse(req.expires) <= Date.now()
			)
				throw Error("Check recipient and expiry");
			const data = req.tier === "shared" ? req.data : "";
			if (data.length > 524288) throw Error("File exceeds 384 KiB");
			const m = {
				id: randomUUID(),
				sender: me,
				recipient: req.recipient,
				expires: req.expires,
				tier: req.tier,
				name: req.tier === "shared" ? req.name : "signal",
				sha256: hash(Buffer.from(data, "base64")),
			};
			const r = {
				manifest: m,
				signature: signed(encode(m)),
				send: issue("send", m),
				data,
			};
			await store.put(m.id, r);
			return summary(r);
		},
		async list() {
			const items = [];
			for (const uuid of await store.ids())
				items.push(summary((await read(uuid)).r));
			return items;
		},
		async inspect(uuid: string) {
			return summary((await read(uuid)).r);
		},
		async claim(uuid: string) {
			const { r, version } = await read(uuid);
			if (r.manifest.recipient !== me || r.revoke || summary(r).expired)
				throw Error("Claim denied");
			if (!r.claim) {
				r.claim = issue("claim", r.manifest);
				await store.put(uuid, r, version);
			}
			return { ...summary(r), data: r.data };
		},
		async revoke(uuid: string) {
			if (me !== owner) throw Error("Owner only");
			const { r, version } = await read(uuid);
			if (!r.revoke) {
				r.revoke = issue("revoke", r.manifest);
				delete r.data;
				await store.put(uuid, r, version);
			}
			return summary(r);
		},
	};
}
