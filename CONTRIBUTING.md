# Contributing

Start from main on a topic branch. Use Node 24. Run the same checks as CI.

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

Use generated test keys and fake storage. Keep personal files, credentials
and network dependencies out of tests. Cover failures as well as successful
claims. A new Store must reject existing IDs on create and stale versions
on replacement. Describe any trust boundary changes in the pull request.
