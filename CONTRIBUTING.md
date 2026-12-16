# Contributing

Thanks for looking. Rupa is a personal project with one maintainer, so small, focused pull requests get reviewed fastest. For anything bigger than a bug fix, open an issue first so we can agree on the approach.

## Setup

- `apps/server`: the optimizer service (Node, TypeScript run directly by Node 24, no build step).
- `apps/site`: the website and docs (Next.js, Fumadocs).

You need Node 24 and pnpm (the version in `package.json`). `pnpm install` at the root installs both apps.

To run the server against a real bucket, copy `apps/server/config.example.json` to `apps/server/config.local.json` (gitignored), fill in an S3 endpoint and keys, then:

```bash
cd apps/server
RUPA_CONFIG=./config.local.json PORT=4899 pnpm dev
```

## Before you open a PR

The server:

```bash
pnpm --filter @rupa/server typecheck
pnpm --filter @rupa/server test
```

The site:

```bash
pnpm --filter @rupa/site typecheck
pnpm --filter @rupa/site test
pnpm --filter @rupa/site build
```

Style and release:

```bash
bash scripts/check-style.sh
node scripts/release.ts check
```

CI runs these, plus the style check's own self-test and a Docker build of the server.

## Conventions

- Commits, branches, pull requests and changelog entries follow [docs/style/git.md](docs/style/git.md). In short: [Conventional Commits](https://www.conventionalcommits.org), one logical change per commit, and a change someone running Rupa would notice adds one line under `## Unreleased` in `apps/site/content/docs/changelog.mdx`.
- Text follows [docs/style/writing.md](docs/style/writing.md), code follows [docs/style/code.md](docs/style/code.md), and anything visible follows [docs/style/ui.md](docs/style/ui.md). `bash scripts/check-style.sh` checks the writing rules.
- Add or update tests for behavior changes.
- If a change touches the API, the output layout or the config, update the docs in `apps/site/content/docs` in the same PR.
- Don't put real names, phone numbers, emails, bucket keys or tokens in tests, fixtures or docs. Use placeholders that are plainly made up.

`AGENTS.md` has the full set of conventions.

## Security

Found a vulnerability? Don't open an issue or a pull request. Follow [SECURITY.md](SECURITY.md).

## Code of conduct

Taking part means following the [code of conduct](CODE_OF_CONDUCT.md).

## License

By contributing, you agree your work is released under the [MIT License](LICENSE).
