# Getting started with visualize-web3-realtime

visualize-web3-realtime is a TypeScript monorepo that renders streaming data as a real-time 3D force-directed graph in the browser. It contains the swarming engine, a Next.js reference app, data providers and an AI agent orchestration view.

## Run the app

The `@web3viz/*` and `@swarming/*` workspace packages are not on npm, so you run the app from a clone:

```bash
git clone https://github.com/nirholas/visualize-web3-realtime.git
cd visualize-web3-realtime
npm install
npm run dev
```

Open `http://localhost:3100`. The default providers need no API keys. Copy `.env.example` to `.env.local` to configure optional keys (see the Environment Variables table in the README).

## Commands

| Command | Runs |
|---|---|
| `npm run dev` | `next dev -p 3100` |
| `npm run build` | `next build` |
| `npm run start` | `next start -p 3100` |
| `npm run lint` | `eslint .` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | `vitest run` |

## Embed the graph in your own page

The `@nirholas/swarming` package is published on npm and ships a UMD bundle for script tags:

```html
<div id="viz" style="width: 100%; height: 600px"></div>
<script src="https://unpkg.com/@nirholas/swarming/dist/swarming.umd.js"></script>
<script>
  Swarming.create('#viz', { source: 'wss://my-data-stream' });
</script>
```

## Next steps

- [Examples](./examples.md) shows runnable snippets.
- The [README](https://github.com/nirholas/visualize-web3-realtime#readme) is the complete reference.
- Found a problem? [Open an issue](https://github.com/nirholas/visualize-web3-realtime/issues).
