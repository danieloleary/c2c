import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { input, transfers } from "../src/protocol.ts";
import { server } from "../src/server.ts";
import { github, type Store } from "../src/store.ts";

function setup() {
	const a = generateKeyPairSync("ed25519"),
		b = generateKeyPairSync("ed25519");
	const keys = new Map([
		["a", a.publicKey],
		["b", b.publicKey],
	]);
	const rows = new Map<string, { value: unknown; version: string }>();
	const store: Store = {
		async ids() {
			return [...rows.keys()];
		},
		async get(id) {
			const row = rows.get(id);
			if (!row) throw Error("missing");
			return structuredClone(row);
		},
		async put(id, value, version) {
			if (rows.get(id)?.version !== version) throw Error("conflict");
			rows.set(id, {
				value: structuredClone(value),
				version: String(Number(version ?? 0) + 1),
			});
		},
	};
	return {
		rows,
		alice: transfers(store, "a", a.privateKey, keys, "a"),
		bob: transfers(store, "b", b.privateKey, keys, "a"),
	};
}
const file = {
	tier: "shared" as const,
	name: "hello.txt",
	data: "aGk=",
	recipient: "b",
	expires: new Date(Date.now() + 3600000).toISOString(),
};
test("both peers verify the same send and claim receipts", async () => {
	const { alice, bob } = setup();
	const sent = await alice.send(file);
	const id = sent.manifest.id;
	assert.equal(
		sent.manifest.sha256,
		"8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4",
	);
	assert.deepEqual(await bob.list(), [sent]);
	await assert.rejects(alice.claim(id));
	const claimed = await bob.claim(id);
	assert.equal(claimed.data, file.data);
	assert.deepEqual(claimed.send, sent.send);
	assert.ok(claimed.claim);
	assert.deepEqual((await alice.inspect(id)).claim, claimed.claim);
	assert.deepEqual(await bob.claim(id), claimed);
	await assert.rejects(bob.revoke(id));
	const revoked = await alice.revoke(id);
	assert.deepEqual(await bob.inspect(id), revoked);
	assert.deepEqual(revoked.claim, claimed.claim);
	await assert.rejects(bob.claim(id));
});
test("changed manifest, payload, signature and swapped receipts fail verification", async () => {
	const { alice, bob, rows } = setup();
	const sent = await alice.send(file);
	const id = sent.manifest.id;
	const other = await alice.send(file);
	const row = rows.get(id);
	assert.ok(row);
	const original = await bob.claim(id);
	const { expired: _, ...value } = original;
	const current = rows.get(id);
	assert.ok(current);
	for (const change of [
		{ manifest: { ...sent.manifest, name: "other" } },
		{ data: "AA==" },
		{ signature: other.signature },
		{ send: other.send },
		{ claim: { ...original.claim, signature: sent.signature } },
	]) {
		current.value = { ...value, ...change };
		await assert.rejects(alice.inspect(id));
	}
});
test("only an empty signal can cross without a file", async () => {
	const { alice, bob } = setup();
	assert.equal(input.safeParse({ ...file, tier: "sealed" }).success, false);
	assert.equal(
		input.safeParse({ ...file, tier: "signal-only" }).success,
		false,
	);
	const sent = await alice.send({
		tier: "signal-only",
		recipient: "b",
		expires: file.expires,
	});
	assert.equal((await bob.claim(sent.manifest.id)).data, "");
});
test("expiry and conflicting writes fail closed", async (t) => {
	const { alice, bob } = setup();
	const { manifest } = await alice.send(file);
	const results = await Promise.allSettled([
		alice.revoke(manifest.id),
		bob.claim(manifest.id),
	]);
	assert.equal(results.filter((r) => r.status === "rejected").length, 1);
	await assert.rejects(bob.claim(manifest.id));
	const second = await alice.send(file);
	t.mock.timers.enable({ apis: ["Date"], now: Date.parse(file.expires) });
	await assert.rejects(bob.claim(second.manifest.id));
	await assert.rejects(alice.send(file));
});
test("MCP client sends and claims over linked transports", async () => {
	const { alice, bob } = setup();
	async function connect(peer: typeof alice) {
		const [a, b] = InMemoryTransport.createLinkedPair();
		const client = new Client({ name: "test", version: "1" });
		await server(peer).connect(a);
		await client.connect(b);
		return client;
	}
	const a = await connect(alice),
		b = await connect(bob);
	const sent = await a.callTool({
		name: "send",
		arguments: { transfer: file },
	});
	const content = sent.content as { text: string }[];
	const id = JSON.parse(content[0]?.text ?? "").manifest.id;
	const claim = await b.callTool({ name: "claim", arguments: { id } });
	assert.match(JSON.stringify(claim.content), /aGk=/);
	await a.close();
	await b.close();
});
test("GitHub adapter checks privacy and uses the blob SHA for replacement", async () => {
	const id = "b06b72cb-ec15-41b5-8415-9d9b536169aa";
	let privateRepo = true;
	let content = "";
	const api: typeof fetch = async (url, init) => {
		if (String(url).endsWith("/org/repo"))
			return Response.json({ private: privateRepo, default_branch: "main" });
		if (init?.method === "PUT") {
			const body = JSON.parse(String(init.body));
			assert.equal(body.sha, content ? "old" : undefined);
			content = body.content;
			return Response.json({});
		}
		if (String(url).includes("c2c?"))
			return Response.json([{ name: `${id}.json` }]);
		return Response.json({
			sha: "old",
			content,
			encoding: "base64",
			type: "file",
		});
	};
	const store = await github("org/repo", "fake", api);
	await store.put(id, { a: 1 });
	assert.deepEqual(await store.ids(), [id]);
	const row = await store.get(id);
	assert.deepEqual(row.value, { a: 1 });
	await store.put(id, {}, row.version);
	privateRepo = false;
	await assert.rejects(store.put(id, {}));
	await assert.rejects(github("org/repo", "fake", api));
});
