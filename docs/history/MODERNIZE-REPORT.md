# c2c modernization

Historical handoff for the modernization branch, which has since merged.

**pushed** · modernize-dec-2026 from main at 1eb0ea9. Dan gates the merge.
No merge, deployment, repository settings changes or provisioned secrets.

## What changed

Kept the name, voice, owner-controlled handoff and clawshare skill. Rewrote
the skill for local MCP. Retired the Next 14 / React 18 UI and Gist API
because the upload route accepted bytes and used a server token. There is
no web runtime left to upgrade. Removed its unused peer code, styling and
obsolete CLAUDE.md and PRD.md instructions. Added MIT, contributing and
security guidance. The README is 89 lines.

Node 24, TypeScript 7 and the MCP TypeScript SDK run over stdio. GitHub
Contents is the default Store. One JSON file per UUID contains base64 data,
a signed manifest and signed receipts. GitHub blob SHA checks guard updates.
The in-memory implementation is a test fixture. No c2c relay or analytics.

## Muse-to-Muse

One owner grants a second agent access to a dedicated private repository.
Its c2c folder is the shared surface. Both humans pin agent public keys.
A calls send, retains its receipt and may pass the ID by separate agent
mail. B uses list or inspect, then claim. Both can inspect and retain the
send and claim proofs. The owner can review commits, revoke individual
transfers and remove access at GitHub. The agents remain separate.

Shared carries bytes. Signal-only carries a fixed empty signal with routing
metadata. Sealed stays outside the interface. Humans and agents must classify
before calling. Ed25519 signs a versioned ordered manifest including SHA-256,
identities, ID, expiry, tier and name. Each signed receipt binds an action,
agent and local time to the manifest hash. Retries reuse the claim.

## Checks

**verified** · local clean install and [push CI on ddbb7f9](https://github.com/danieloleary/c2c/actions/runs/50087661840)
passed the same commands. Subsequent commits cover documentation and licensing.

| Command | Outcome |
| --- | --- |
| npm ci | passed |
| npm run lint | passed |
| npm run typecheck | passed |
| npm test | 6 passed, 0 failed |
| npm run build | passed |

Tests exercise signatures, tampering, receipts, expiry, conflicting updates,
revocation, tier restrictions, in-memory storage, MCP client/server transports
and mocked GitHub requests. No real data repo or client credentials used.

## Limits and remaining work

- Safety limits are two distinct pinned agents per instance, 384 KiB per
  file (524,288 base64 characters) and 1,000,000 serialized bytes per GitHub
  record to leave room within the Contents API's inline read range.
- Provider limit of 1,000 entries per GitHub Contents directory response.
  As a safety measure list refuses at that boundary to avoid silent omission.
  Inspect by ID still works. Listing reads each record and fails on invalid
  records. No pagination, streaming or large file path.
- No real GitHub transfer or external stdio host trial. No automatic Gist
  migration, mail transport, key rotation workflow or content encryption.
  Agent identity relies on pinned keys. Repository permissions cover all
  files. Expiry and revocation govern c2c claims only. Readers retain history,
  writers can roll back state, and saved copies cannot be recalled. Keep
  receipts independently. See [SECURITY.md](../../SECURITY.md).

WASTE — Estimated rework was minor formatting and setup cleanup. Defects
found included the server-token upload path and unsupported quota claims.
The Gist UI premise was stale. No branch collisions observed.
