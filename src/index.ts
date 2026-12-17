import { createPrivateKey, createPublicKey } from "node:crypto";
import { readFileSync } from "node:fs";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { identity, transfers } from "./protocol.ts";
import { server } from "./server.ts";
import { github } from "./store.ts";

const env = z
	.object({
		C2C_REPO: z.string(),
		C2C_TOKEN: z.string(),
		C2C_OWNER: identity,
		C2C_ME: identity,
		C2C_PEER: identity,
		C2C_KEY: z.string(),
		C2C_PEER_PUBLIC: z.string(),
	})
	.parse(process.env);
const key = createPrivateKey(readFileSync(env.C2C_KEY));
const peer = readFileSync(env.C2C_PEER_PUBLIC, "utf8");
if (!peer.startsWith("-----BEGIN PUBLIC KEY-----"))
	throw Error("Expected a public PEM");
const keys = new Map([
	[env.C2C_ME, createPublicKey(key)],
	[env.C2C_PEER, createPublicKey(peer)],
]);
const store = await github(env.C2C_REPO, env.C2C_TOKEN);
await server(transfers(store, env.C2C_ME, key, keys, env.C2C_OWNER)).connect(
	new StdioServerTransport(),
);
