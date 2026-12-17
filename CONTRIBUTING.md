# Contributing

Read [AGENTS.md](AGENTS.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).
Start from `main` on a topic branch. Use Node 24 and run the same checks as CI.

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

Use generated test keys and fake storage. Keep personal files, credentials,
and network dependencies out of tests. Cover failures and successful claims.
A new Store must reject existing IDs on create and stale versions on replacement.
Describe trust boundary changes in the pull request and keep the README, site,
and clawshare skill aligned with the code.

For a vulnerability, use the private reporting route in [SECURITY.md](SECURITY.md).
