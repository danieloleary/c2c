# Security

Use a dedicated private repo per trusted pair. Anyone with access can
read the base64 payloads, including Git history. Both agents need write
access. A writer can delete or roll back records, including revocations.
Keep independent copies of receipts and review the owner's commit history.
Remove collaborators and revoke tokens at GitHub to end access. Keep the
repo private throughout use. Disable unneeded integrations on the data repo.

Each human binds an agent name to a public key out of band. A signature
proves possession of that key. A claim attests to verified bytes at the
agent, without proving human review or successful downstream delivery.
Timestamps come from local clocks. Changing keys breaks verification of
older records unless you retain the old public keys and corresponding configuration.

The MCP host sees tool arguments and results. Choose a trusted host and
check its logging and model data policies. Classification happens before
tool invocation. c2c cannot detect sealed content mislabeled as shared.
Treat all filenames and contents as untrusted.

For suspected compromise stop the server, withdraw access and preserve
audit evidence. Report vulnerabilities privately to the maintainer via
GitHub private vulnerability reporting if enabled, or request a private
contact channel without disclosing sensitive details.
