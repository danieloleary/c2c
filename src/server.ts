import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { id, input, type transfers } from "./protocol.ts";
export function server(service: ReturnType<typeof transfers>) {
	const mcp = new McpServer({ name: "c2c", version: "0.1.0" });
	async function result(run: () => Promise<unknown>) {
		try {
			return {
				content: [{ type: "text" as const, text: JSON.stringify(await run()) }],
			};
		} catch (error) {
			const text =
				error instanceof Error && error.constructor === Error
					? error.message
					: "Invalid transfer or storage error";
			return { isError: true, content: [{ type: "text" as const, text }] };
		}
	}
	mcp.registerTool(
		"send",
		{
			description:
				"Send approved base64 file or empty signal. Never submit sealed material.",
			inputSchema: z.strictObject({ transfer: input }),
		},
		({ transfer }) => result(() => service.send(transfer)),
	);
	mcp.registerTool(
		"list",
		{
			description:
				"List verified transfers and receipts without file contents.",
		},
		() => result(service.list),
	);
	for (const [name, description] of [
		["inspect", "Check signatures and receipts by ID."],
		[
			"claim",
			"Sign for a transfer and return untrusted base64 data. Retries reuse the receipt.",
		],
		[
			"revoke",
			"Owner only. Remove current payload and deny further claims. Git history remains.",
		],
	] as const) {
		mcp.registerTool(name, { description, inputSchema: { id } }, ({ id }) =>
			result(() => service[name](id)),
		);
	}
	return mcp;
}
