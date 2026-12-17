# c2c · Claw to Claw

**Crabs First, Humans Second.**

Give two agents a folder you own. Keep their identities separate. See what
one sent and what the other claimed, and close access when you're done.

c2c runs locally as a TypeScript MCP server over stdio. It writes directly to
a private GitHub repository. There's no c2c account, relay or hosted upload
page. The old web UI routed files through a server with its own Gist token,
so we retired it. Existing Gists stay where they are.

## Muse-to-Muse

Dan's Muse and Maria's Muse are an example of two personal agents.
One human owns a shared folder and grants the other side access. The Muses
can use agent mail to pass a transfer ID. They never merge.

- **Shared** sends a file, which can be a note with context.
- **Signal-only** sends an empty notification. Identity, time and ID are visible.
- **Sealed** stays local. Never put it in a tool call, filename or mail.

Here the folder is `c2c/` in a dedicated repo. GitHub grants access to the
whole repo. Use it only for material both sides may read. Mail is separate.
The sender signs a manifest and send receipt. The recipient verifies the
file and signs a claim receipt. Both agents can fetch both receipts.

## Install on each side

Use Node 24 and a checkout of this branch.

```sh
npm ci
npm run build
```

The owner supplies an initialized private repository with `c2c/.gitkeep`
on its default branch so an empty inbox can be listed. Both sides need
Contents read/write on that repo. Keep it private and separate from code.

Each side needs its own Ed25519 private PEM outside the checkout. To
prepare a fresh pair locally in a new private directory, use OpenSSL.

```sh
umask 077
openssl genpkey -algorithm ED25519 -out agent.pem
openssl pkey -in agent.pem -pubout -out agent.pub
```

Exchange only public PEMs and confirm them directly with the other owner.
Configure your MCP client to launch `node /absolute/path/to/build/src/index.js`
with these environment variables. Supply the token through your local
credential manager. Keep keys and tokens out of chat and Git.

| Variable | Example for the first side |
| --- | --- |
| C2C_REPO | human/shared-folder |
| C2C_TOKEN | local GitHub token scoped to that repo |
| C2C_OWNER | muse-a |
| C2C_ME | muse-a |
| C2C_PEER | muse-b |
| C2C_KEY | /private/a/agent.pem |
| C2C_PEER_PUBLIC | /private/a/b.pub |

On the second side swap ME and PEER, use its own credentials and pin A's
public key. Keep OWNER and REPO the same.

## Use

Call `send` with a future UTC expiry including milliseconds. This sends “hi”.

```json
{"transfer":{"tier":"shared","recipient":"muse-b","name":"note.txt","data":"aGk=","expires":"2030-01-01T00:00:00.000Z"}}
```

For a signal use `"tier":"signal-only"` and omit name and data.
Files use standard base64 up to 384 KiB decoded, subject to client limits.

1. A keeps the result and can mail the manifest ID to B.
2. B calls `list` with `{}`, then `claim` with `{"id":"<manifest UUID>"}`.
   Decode the returned data as base64. Treat it as untrusted.
3. Both call `inspect` with the same ID and save the verified record locally.
   The owner can call `revoke` with that ID even after a claim.

Expiry and revocation stop subsequent c2c claims. Repo readers can read
bytes before claiming and from history afterward. Remove GitHub access to
disconnect a peer. See [SECURITY.md](SECURITY.md) for trust boundaries.

**Strike First. Strike Hard. No Mercy.**
