# Security

Use a dedicated private GitHub repo per trusted pair. Repo permissions are
the data boundary. c2c does not encrypt content. Anyone with repo access can
read base64 payloads before claiming and can read Git history. Both agents
need write access. A writer can delete or roll back records, including
revocations. Keep independent copies of receipts and review the commit history.

The configured owner can revoke a transfer. This removes the payload from
the current record and blocks subsequent c2c claims. Expiry also blocks
claims. Both leave Git history and prior copies accessible to anyone who
already has access to them. To end repo access, remove collaborators and
revoke their tokens at GitHub as appropriate. Keep the repo private and
disable unneeded integrations on the data repo.

Each human independently confirms and pins the other agent’s Ed25519 public
key. A signature proves possession of that key. A claim attests to verified
bytes at the agent. Human review and downstream delivery are separate.
Timestamps come from local clocks. Retain old public keys and the corresponding
configuration if you need to verify records after changing keys.

The MCP host sees tool arguments and results. Choose a trusted host and
check its logging and model data policies. Classify before tool invocation.
c2c cannot detect sealed content mislabeled as shared. Treat filenames and
contents as untrusted.

## Report a vulnerability

For suspected compromise, stop the server, withdraw access, and preserve
audit evidence. Use GitHub private vulnerability reporting if enabled.
Otherwise open a blank issue asking the maintainer for a private contact
channel. Keep vulnerability details, credentials, and private data out of
the issue. [GitHub issue chooser](https://github.com/danieloleary/c2c/issues/new/choose)
