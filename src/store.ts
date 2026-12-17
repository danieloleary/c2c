import { z } from "zod";

export interface Store {
	ids(): Promise<string[]>;
	get(id: string): Promise<{ value: unknown; version: string }>;
	// Create only when version is omitted. Reject stale updates.
	put(id: string, value: unknown, version?: string): Promise<void>;
}

export async function github(
	repo: string,
	token: string,
	request = fetch,
): Promise<Store> {
	if (!/^[\w-]+\/[\w.-]+$/.test(repo) || !token)
		throw Error("Check repository and token");
	async function api(path: string, body?: object) {
		const response = await request(
			`https://api.github.com/repos/${repo}${path}`,
			{
				redirect: "error",
				headers: {
					Authorization: `Bearer ${token}`,
					"Content-Type": "application/json",
				},
				...(body ? { method: "PUT", body: JSON.stringify(body) } : {}),
			},
		);
		if (!response.ok)
			throw Error(
				`GitHub ${response.status}. Check permissions or refresh before retrying.`,
			);
		return response.json();
	}
	const privateRepo = async () =>
		z
			.object({ private: z.literal(true), default_branch: z.string() })
			.parse(await api(""));
	const info = await privateRepo();
	const root = "/contents/c2c";
	const ref = `?ref=${encodeURIComponent(info.default_branch)}`;
	const file = (id: string) => `${root}/${z.uuidv4().parse(id)}.json`;
	return {
		async ids() {
			const entries = z
				.array(z.object({ name: z.string() }))
				.parse(await api(root + ref));
			if (entries.length >= 1000)
				throw Error("Directory may be truncated. Inspect by ID.");
			return entries
				.filter((e) => e.name.endsWith(".json"))
				.map((e) => e.name.slice(0, -5));
		},
		async get(id) {
			const blob = z
				.object({
					sha: z.string(),
					encoding: z.literal("base64"),
					content: z.string(),
					type: z.literal("file"),
				})
				.parse(await api(file(id) + ref));
			return {
				version: blob.sha,
				value: JSON.parse(Buffer.from(blob.content, "base64").toString()),
			};
		},
		async put(id, value, version) {
			await privateRepo();
			const bytes = Buffer.from(JSON.stringify(value));
			if (bytes.length > 1000000) throw Error("Record exceeds safety limit");
			await api(file(id), {
				message: `c2c ${id}`,
				branch: info.default_branch,
				sha: version,
				content: bytes.toString("base64"),
			});
		},
	};
}
