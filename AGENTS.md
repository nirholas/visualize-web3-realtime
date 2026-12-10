# AGENTS.md

Operating notes for AI coding agents (Claude Code, Codex, Cursor, Copilot and others) working in this repository. Everything here is derived from the files actually in the tree, so trust it over guesses, and update it when the facts change.

## What this repository is

A TypeScript monorepo that renders streaming data as a real-time 3D force-directed graph (React, Three.js, d3-force), with data providers for Pump.fun, Ethereum, Base and Binance and an AI agent orchestration view.

- Homepage: https://swarming.world
- Source: https://github.com/nirholas/visualize-web3-realtime
- Primary language: TypeScript
- License: all rights reserved (see the LICENSE file)

## Repository layout

- `app/`
- `apps/`
- `benchmarks/`
- `components/`
- `docs/`
- `features/`
- `hooks/`
- `lib/`
- `packages/`
- `prompts/`
- `providers/`
- `public/`
- `scripts/`
- `tasks/`
- `README.md`
- `LICENSE`
- `CONTRIBUTING.md`
- `CHANGELOG.md`
- `CLAUDE.md`
- `package.json`

## Documentation site

https://swarming.world is a static GitHub Pages site (legacy build, branch `main`, folder `/docs`, custom domain in `docs/CNAME`). Edit `docs/index.html`, `docs/robots.txt`, `docs/sitemap.xml` and `docs/llms.txt` directly; a push to `main` deploys it. The Next.js app in `app/` is not what that domain serves.

## Setup

```bash
npm install
```

## Commands

| Task | Command |
|---|---|
| dev | `npm run dev` |
| start | `npm start` |
| build | `npm run build` |
| test | `npm test` |
| lint | `npm run lint` |
| typecheck | `npm run typecheck` |

Run the test and lint commands above before you consider a change finished. If a command fails on code you did not touch, say so in your report instead of silently skipping it.

## Conventions

- This is a monorepo (`workspaces` in `package.json`); run scripts from the root unless a package README says otherwise.
- TypeScript runs in strict mode; do not loosen `tsconfig.json` to make an error go away.
- `.env` files are gitignored; never commit credentials, and read configuration from environment variables.
- Commit messages follow Conventional Commits (`type(scope): summary`), matching the existing history.
- Read `CONTRIBUTING.md` before opening a pull request.
- User-visible changes get an entry in `CHANGELOG.md`.
- `CLAUDE.md` holds additional, more detailed operating rules; it takes precedence where the two overlap.
- Read the surrounding code before adding to it, and match its naming, file organisation and error-handling style.
- Keep `README.md` accurate: if a change alters behaviour, commands or configuration, update the docs in the same commit.
- Do not leave TODO comments, stub functions, placeholder data or commented-out code behind. Finish what you start or leave it out.
- Small, focused commits with a subject line that describes the change, not the act of committing.

## Where to raise things

- Bugs and feature requests: https://github.com/nirholas/visualize-web3-realtime/issues
- Questions and ideas: https://github.com/nirholas/visualize-web3-realtime/discussions
- Security issues: report privately at https://github.com/nirholas/visualize-web3-realtime/security/advisories/new, never in a public issue.
