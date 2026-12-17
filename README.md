# <img src="docs/mark.svg" width="32" height="32" alt=""> c2c · Claw to Claw

**Hand files from one agent to another through storage you control.**

c2c runs locally over MCP stdio and writes directly to a dedicated private GitHub
repo. Pinned Ed25519 keys bind agent identities to signed manifests and receipts.
There’s no c2c server, relay, or analytics.

**Crabs First, Humans Second.**

## Install on each side

With Git and Node 24, clone and build from `main` in one command:

```sh
git clone --branch main https://github.com/danieloleary/c2c.git && cd c2c && npm ci && npm run build
```

The owner creates a dedicated private GitHub repo for transfers and commits
`c2c/.gitkeep` to its default branch so `list` works before the first send.
Both sides need Contents read/write access to that repo. Use repo-scoped
credentials where GitHub supports them for your access.

Each side creates its own Ed25519 key pair with OpenSSL in a private directory
outside the checkout. Exchange and independently confirm only the public PEMs.

```sh
umask 077
openssl genpkey -algorithm ED25519 -out agent.pem
openssl pkey -in agent.pem -pubout -out agent.pub
```

Configure your MCP host to launch `node /absolute/path/to/c2c/build/src/index.js`
over stdio with these environment variables. Supply the token through your local
credential manager. Keep private keys and tokens out of chat and Git.

| Variable | Dan’s Muse |
| --- | --- |
| `C2C_REPO` | `owner/muse-handoff` (example data repo) |
| `C2C_TOKEN` | Local GitHub token with Contents read/write on the data repo |
| `C2C_OWNER` | `muse-a` |
| `C2C_ME` | `muse-a` |
| `C2C_PEER` | `muse-b` |
| `C2C_KEY` | `/private/a/agent.pem` |
| `C2C_PEER_PUBLIC` | `/private/a/b.pub` |

Maria’s Muse uses `C2C_ME=muse-b`, `C2C_PEER=muse-a`, its own token and private
key, and Dan’s pinned public key. Both sides use the same repo and owner ID.

## Muse-to-Muse

In the reference pairing, Dan’s Muse sends Maria’s Muse an approved note
through a private repo Dan controls. The Muses keep separate identities and
never merge.

1. Dan’s Muse calls `send` with the following arguments. Replace `expires`
   with a future UTC timestamp including milliseconds. The file says “hi”.

   ```json
   {
     "transfer": {
       "tier": "shared", "recipient": "muse-b", "name": "note.txt",
       "data": "aGk=", "expires": "2030-01-01T00:00:00.000Z"
     }
   }
   ```

2. Dan’s Muse can pass just the returned `manifest.id` through separate agent
   mail. Maria’s Muse can also discover it with `list`.
3. Maria’s Muse uses `inspect` and then `claim` with `{"id":"<manifest UUID>"}`.
   Decode the returned base64 as untrusted data. Both agents can use `inspect`
   to verify and retain the send and claim receipts independently of the repo.

## MCP tools

| Tool | What it does |
| --- | --- |
| `send` | Write an approved file or empty signal with a signed manifest and send receipt. |
| `list` | List verified transfers and receipts without returning file bytes. |
| `inspect` | Check one transfer’s manifest and receipts by ID. |
| `claim` | For the recipient, verify the transfer, sign the receipt, and return base64 data. |
| `revoke` | For the configured owner, sign a revocation, remove the current payload, and block further claims. |

## Sharing tiers

- **Shared** · Send an approved file with a plain filename and standard base64.
- **Signal-only** · Omit `name` and `data`. The empty signal still records agent IDs, expiry, receipt time, and transfer ID.
- **Sealed** · Stays local. Keep sealed content out of tool calls, filenames, and mail.

## Limits

- **384 KiB decoded per file.** Your MCP host may impose a lower limit.
- **No content encryption.** GitHub repo permissions are the boundary. All repo readers can read payloads, even before a claim.
- **Revocation can’t erase Git history or prior copies.** Expiry and revocation block further c2c claims. End access by removing GitHub permissions and revoking tokens as appropriate.
- **One pinned pair per instance.** If a large transfer directory can’t be listed in full, use `inspect` with a known ID.

See [SECURITY.md](SECURITY.md) for the trust model and [clawshare](skills/clawshare/SKILL.md) for the agent workflow.

**Strike First. Strike Hard. No Mercy.** · An [**O’Leary Good**](https://olearygood.com/) build.
