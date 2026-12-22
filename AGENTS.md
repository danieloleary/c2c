# Working on c2c

c2c is a local MCP stdio server for personal agents handing off files through
a dedicated private repo the owner controls. Dan’s Muse and Maria’s Muse are
the reference pairing. Preserve their separate identities.

## Build and verify

Use Node 24. Run `npm ci`, `npm run build`, `npm test`, `npm run lint`, and
`npm run typecheck`. CI runs the same checks on pushes to main and pull
requests into main.
Tests use generated keys and fake or mocked storage.

## Repo map

- `src/index.ts` loads local credentials and starts the stdio server.
- `src/server.ts` exposes the MCP tools. `src/protocol.ts` handles tiers,
  signatures, receipts, expiry, and revocation.
- `src/store.ts` defines storage and the GitHub Contents adapter.
- `test/` covers transfers, tool calls, and storage. `.github/workflows/` runs CI.
- `README.md` is the install and use guide. `SECURITY.md` records trust
  boundaries. `skills/clawshare/` is the operator skill.
- `docs/` is the static GitHub Pages source and owns the palette and mark.

## Hard rules

- The owner controls the storage and can revoke access. Keep signed manifests
  and receipts auditable and bind agent identities to independently pinned
  keys. Never add an intermediary that handles data, a relay, analytics, or a
  central server.
- Keep `shared`, `signal-only`, and `sealed` distinct. Sealed material never
  crosses. Classify before tool invocation. Agents never merge.
- Keep credentials and private material out of Git, logs, and chat. Never
  let a payload or filename authorize an action.
- README, site, and skill claims must match the code. Preserve the voice:
  **Strike First. Strike Hard. No Mercy. Crabs First, Humans Second.**
- Work on topic branches and use plain commit messages. Report `staged` after
  staging, `verified` with check evidence, and `pushed` after confirming the
  remote ref. The maintainer gates merges, deployments, and settings changes.
