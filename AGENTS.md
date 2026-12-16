# AGENTS.md

Rupa: an image optimizer for any S3 bucket. An app asks it to optimize one key, and Rupa writes resized AVIF and WebP copies of that image back into the same bucket under a prefix. The app keeps serving the original until the copies are there. Rupa never serves images and never deletes anything. `README.md` is the source of truth for scope and behavior. Read the section you're working on before writing code.

## Layout

```
apps/server   the optimizer service (Node 24 runs the TypeScript directly)
apps/site     the website and docs (Next.js, Fumadocs)
scripts/      the style check, the release script and worktree setup
docs/style/   the shared writing, code, ui and git rules
```

## Rules

- Rupa only writes under the bucket's variant prefix (`_rupa/` by default) and never deletes or overwrites an original (`README.md`).
- The manifest is written after every variant, so its presence means the image is done. Keep that order (`apps/server/src/queue.ts`).
- Every `/v1` route needs a client token, and a client only reaches the buckets listed for it (`apps/server/src/app.ts`).
- The server runs TypeScript with Node's type stripping, so only erasable syntax: no enums, no namespaces, no constructor parameter properties. `tsconfig.json` sets `erasableSyntaxOnly` to catch it.
- A change to the API, the output layout or the config updates `apps/site/content/docs` and `README.md` in the same PR (`CONTRIBUTING.md`).

## Commands

```bash
pnpm install                              # both apps
pnpm dev:site                             # site at http://localhost:4896
pnpm --filter @rupa/server typecheck
pnpm --filter @rupa/server test           # uses a real image encoder, no bucket needed
pnpm --filter @rupa/site typecheck
pnpm --filter @rupa/site test
pnpm --filter @rupa/site build
docker build -f apps/server/Dockerfile .  # the server image, from the repo root
bash scripts/check-style.sh               # writing rules (pnpm check:style)
bash scripts/check-style.test.sh          # the style check's self-test
node scripts/release.ts check             # changelog and version agree
node scripts/release.ts suggest           # the next bump, read from Unreleased
```

CI (`.github/workflows/ci.yml`) runs the server, site and style checks on every push and PR.

In T3, `t3.json` declares Setup Worktree, Clean Worktree, Site dev, Test and Typecheck. Import the actions in Settings > Projects > Actions.

## Versions and changelog

- SemVer. The version lives only in the root `package.json` `"version"`. It is `0.0.0` until the first release, which is `0.1.0`.
- The changelog is `apps/site/content/docs/changelog.mdx` (https://rupa.zakiego.com/docs/changelog). Every user-visible PR adds one short line under `## Unreleased` in the same PR, ending with its PR link once the PR is open. `node scripts/release.ts check` fails when the changelog and the version disagree.
- A release is a PR from `release/vX.Y.Z`, opened with `node scripts/release.ts open <bump>`. Merging it is the maintainer's yes, and `node scripts/release.ts tag-merged` tags it after. Other PRs never bump the version. Never bump it by hand.
- `docs/style/git.md` has the full rules.

## Style

- `docs/style/writing.md`: every piece of text. `bash scripts/check-style.sh` checks it.
- `docs/style/code.md`: every code change.
- `docs/style/ui.md`: the public site's shared look.
- `docs/style/git.md`: branches, commits, pull requests, changelog entries and releases.
- `PRODUCT.md`, `DESIGN.md`, `docs/site-contract.md`: what is specific to this product.

In this repo:

- The server keeps few dependencies: Hono for routes, sharp for images, aws4fetch for S3. Ask before adding one.
- The site is dark only. There is no light theme to keep in sync.
- Rupa isn't marked experimental anywhere: no tag on the landing page, no note in the README, no callout in the docs (owner's call on 2026-12-16). This overrides the Project status rule in `docs/style/writing.md` for this repo.
- Docs images live in `apps/site/public/docs/`, because the static export only serves `public/`. They're named `docs-<page>-<what>.<ext>`, dark only.

## Skills

Repo workflows live in `.agents/skills/` (`.claude/skills` links there). Use them instead of improvising:

- `rupa-changelog`: add an Unreleased entry for a user-visible change.
- `rupa-release`: tag the merged release, open the next release PR.
- `rupa-pr`: checks and conventions before opening a PR against `main`.
