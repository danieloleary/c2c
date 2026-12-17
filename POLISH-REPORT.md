# c2c polish report

**pushed** · `polish-oleary-good` from `main` at `e9afccd`.
Dan gates the merge and Pages publication. No merge, deployment, repository
settings changes, new secrets, or force-push were made.

## What shipped

| Surface | Changes |
| --- | --- |
| Branding | Hand-drawn, one-color crab mark and O’Leary Good credit on the README and site. |
| README | 99 lines with the one-command clone and build, stdio setup, a worked Dan-to-Maria Muse transfer, the five MCP tools, tiers, and limits. |
| Agents | Root [AGENTS.md](AGENTS.md) gives the repo map, commands, status vocabulary, and hard rules. [Clawshare](skills/clawshare/SKILL.md) follows the same setup and trust boundaries. |
| Site | [docs/index.html](docs/index.html) mirrors the README with compact navigation, responsive layouts, system light and dark schemes, local assets, and `.nojekyll`. It has no framework, scripts, fonts from a CDN, or trackers. |
| Community health | Added the [code of conduct](CODE_OF_CONDUCT.md), [PR template](.github/PULL_REQUEST_TEMPLATE.md), and [bug and feature forms plus config](.github/ISSUE_TEMPLATE/). Updated contributing and security guidance and checked ignore rules for builds, credentials, environment files, and OS cruft. Blank issues let readers request a private reporting channel without posting details. |
| Cleanup | Removed the unreferenced `test-document.pdf` after confirming it was a legacy test file. `.env.example` was already removed by modernization. Archived the [modernization report](docs/history/MODERNIZE-REPORT.md) under `docs/history/` and fixed its security link. Removed retired workflow references from active docs and obsolete ignore rules. Historical references remain in the archive. |

The palette lives in [docs/styles.css](docs/styles.css). Warm paper
(`#fbf7ee`) and ink (`#261d20`) ground the light scheme. The dark scheme
uses near-black (`#1c1719`) and warm white (`#fbefe4`). The claw accent
(`#a92e22` light, `#ff9d85` dark) marks navigation actions and the crab.
Muted green, amber, and violet support the shared, signal-only, and sealed
tier labels. [docs/mark.svg](docs/mark.svg) shares the two claw accent values
and serves as the site mark, favicon, and README mark.

## Proposed GitHub settings

| Setting | Value |
| --- | --- |
| Description | Local MCP for signed agent-to-agent file transfers through GitHub storage you control. |
| Topics | `mcp`, `model-context-protocol`, `ai-agents`, `agent-to-agent`, `file-transfer`, `github-contents`, `typescript`, `oleary-good` |
| Homepage | `https://danieloleary.github.io/c2c/` |

After merge, go to **Settings → Pages → Build and deployment → Source**.
Choose **Deploy from a branch**, select **main** and **/docs**, then click
**Save**. The resulting URL is `https://danieloleary.github.io/c2c/`.

## Verification

**staged** · Both implementation commits passed the staged whitespace check.

**verified** · Ran the existing CI commands locally on the polish branch
using Node `v24.22.3` and npm `11.19.1`.

| Exact command | Result |
| --- | --- |
| `npm ci` | Passed |
| `npm run lint` | Passed |
| `npm run typecheck` | Passed |
| `npm test` | 6 passed, 0 failed |
| `npm run build` | Passed |
| `git diff --check e9afccd HEAD` | Passed |

GitHub Actions `CI / check` passed on push for `395e522`, covering both
implementation commits and all five npm commands. The report-only commit
also triggers branch CI. [Verified push run](https://github.com/danieloleary/c2c/actions/runs/50093332203) · [Branch runs](https://github.com/danieloleary/c2c/actions?query=branch%3Apolish-oleary-good)

I also ran the exact README install line from a clean directory and
confirmed it built `build/src/index.js` from remote `main` at `e9afccd`.

```sh
git clone --branch main https://github.com/danieloleary/c2c.git && cd c2c && npm ci && npm run build
```

**Site render.** Served `docs/` under a local `/c2c/` path using Python’s
`http.server` bound to loopback. Headless Chromium 156 with the DevTools
Protocol loaded it at 320 × 800 and 1440 × 1000 in both light and dark.
All four runs loaded only the HTML, stylesheet, and SVG, with zero
external page requests and zero resource errors. The favicon resolved
under `/c2c/`. The header was 57 px high, tested primary tap targets were
at least 44 px high, and there was no horizontal overflow, including with
setup expanded. The install link and keyboard-operated setup disclosure
worked. I also reviewed light and dark browser captures.

**Hygiene.** Parsed the issue-form and config YAML, verified representative
ignore paths with `git check-ignore`, and ran a targeted secret-pattern scan
on project files and reachable Git blobs. No matches for private key PEMs
or common credential formats. Used generated keys and mocked storage for
tests.

## Limits and remaining work

- Existing **safety limits** are 384 KiB decoded per file, 1,000,000 bytes
  per serialized record, and one pinned pair per instance. No new caps
  were introduced. GitHub Contents has a **provider limit** of 1,000
  directory entries per response. c2c refuses to list at that boundary
  and can still inspect a known ID.
- No credentialed transfer between Dan’s and Maria’s Muses was attempted.
  Local tests cover signed transfers, tampering, tiers, expiry, revocation,
  MCP calls, and the mocked GitHub adapter. The runtime and protocol are unchanged.
- GitHub’s community profile reflects the default branch. The in-repo
  files are on the polish branch. The score after merge, metadata changes,
  and the Pages publication are still pending Dan’s review. Private
  vulnerability reporting is disabled in GitHub, so `SECURITY.md` gives
  the private-contact fallback.

WASTE — Estimated rework was a few minutes to correct the render harness’s
keyboard event and desktop scrollbar measurements. Found stale install wording,
missing community files, a retired fixture, and stale WebRTC repo metadata.
The `.env.example` cleanup premise was stale because the file was already
removed. Branch and working-tree collisions were zero.
