<!-- three.ws:badges -->
[![GitHub stars](https://img.shields.io/github/stars/nirholas/visualize-web3-realtime?style=flat&logo=github)](https://github.com/nirholas/visualize-web3-realtime/stargazers) [![Last commit](https://img.shields.io/github/last-commit/nirholas/visualize-web3-realtime?style=flat)](https://github.com/nirholas/visualize-web3-realtime/commits) [![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat)](https://github.com/nirholas/visualize-web3-realtime/pulls) [![AI agent friendly](https://img.shields.io/badge/AI%20agents-AGENTS.md%20%2B%20llms.txt-6d5dfc?style=flat)](https://github.com/nirholas/visualize-web3-realtime/blob/HEAD/AGENTS.md)
<!-- /three.ws:badges -->

# visualize-web3-realtime

**visualize-web3-realtime** is a TypeScript monorepo that renders streaming data as a real-time 3D force-directed graph in the browser. It contains the **swarming** engine (React, Three.js, d3-force), a Next.js reference app, data providers for Pump.fun (Solana), Ethereum, Base and Binance, and a dashboard for visualizing AI agent orchestration. It is for developers who want to watch onchain activity, agent runs or any event stream as a live graph.

<p align="center">
  <img src="docs/assets/svg/header-banner.svg" alt="swarming" width="800" />
</p>

<p align="center">
  <img src="docs/assets/svg/network-animation.svg" alt="Real-time Web3 + AI Agent Visualization" width="800" />
</p>

<p align="center">
  <strong>GPU-instanced 3D graphs for live data streams.</strong><br/>
  <sub>GPU-accelerated force-directed graph engine for real-time data streams.<br/>Onchain transactions, AI agent orchestration, infrastructure telemetry: any event source, rendered as particles in 3D space.</sub>
</p>

<p align="center">
  <a href="https://github.com/nirholas/visualize-web3-realtime"><strong>Repository</strong></a> · <a href="docs/"><strong>Documentation</strong></a> · <a href="README.md#demo-scenarios-6"><strong>Demos</strong></a> · <a href="README.md#performance"><strong>Benchmarks</strong></a>
</p>

<p align="center">
  <sub>The hosted demo at swarming.dev is offline while hosting is being migrated. <a href="https://swarming.world">swarming.world</a> is the documentation index. Run <code>npm run dev</code> from a clone for the full live experience.</sub>
</p>

> Conventional graph libraries render each node as an individual DOM element or canvas draw: $O(n)$ draw calls per frame. swarming uses GPU-instanced rendering: a single `InstancedMesh` call submits all node geometry in one batch, while a `SpatialHash` grid resolves proximity queries in $O(1)$ amortized time. The engine targets thousands of live-streaming nodes in a standard browser, with force-directed physics running per-frame. The `benchmarks/` suite measures it against other libraries on your own hardware (see [Performance](#performance)).

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

## Get Started in 30 Seconds

```bash
git clone https://github.com/nirholas/visualize-web3-realtime.git
cd visualize-web3-realtime
npm install && npm run dev
```

Open **http://localhost:3100**: live visualization starts immediately. No API keys needed for the default providers.

Two packages are published on npm: [`@nirholas/swarming`](https://www.npmjs.com/package/@nirholas/swarming) (the script-tag and ES module bundle) and [`swarming-physics`](https://www.npmjs.com/package/swarming-physics) (the Rust/WASM simulation). The `@web3viz/*` and `@swarming/*` workspace packages and the scaffolders are not on the public registry, so consume those from a clone rather than from `npm install`:

```bash
git clone https://github.com/nirholas/visualize-web3-realtime.git
cd visualize-web3-realtime
npm install          # links every packages/* workspace
```

```tsx
import { ForceGraph } from '@web3viz/react-graph'

function App() {
  return <ForceGraph topTokens={hubs} traderEdges={edges} background="#0a0a0f" showLabels />
}
```

Or scaffold a full project with the in-repo generators (also unpublished, run them from the clone):

```bash
node packages/create-swarming-app/dist/index.js my-viz       # React + swarming, ready to go
node packages/create-swarming-plugin/dist/index.js my-plugin  # Plugin scaffold with hot reload
```

The built generators are committed under each package's `dist/`. To rebuild them, run `npm run build -w create-swarming-app -w create-swarming-plugin`.

### What You Get

```
localhost:3100/
├── /world           Force-directed 3D graph: live Solana/ETH/Base streams, desktop shell, AI chat
├── /agents          Agent orchestration graph: task DAGs, tool calls, reasoning traces
├── /embed           Embeddable widget: iframe or <script> tag, URL-parameterized
├── /demos/*         6 simulation scenarios (GitHub activity, K8s pods, API traffic, agents, social, IoT)
├── /playground      Live editor: modify graph parameters, observe results in real time
├── /docs            Full reference documentation
└── /plugins         Extensible plugin registry: data sources, renderers, themes
```

<br/>

## Features

<p align="center">
  <img src="docs/assets/svg/network-animation.svg" alt="Network visualization" width="800" />
</p>

<table>
<tr>
<td width="33%" align="center">
<strong>GPU-instanced rendering</strong><br />
<sub>One draw call per node type via InstancedMesh. SpatialHash grid for O(1) proximity queries.</sub>
</td>
<td width="33%" align="center">
<strong>Streaming data providers</strong><br />
<sub>WebSocket, REST, SSE, or custom callback. Event buffering with backpressure handling.</sub>
</td>
<td width="33%" align="center">
<strong>Force-directed simulation</strong><br />
<sub>d3-force-3d with framerate-independent damping, configurable charge/spring constants, Barnes-Hut optimization.</sub>
</td>
</tr>
<tr>
<td width="33%" align="center">
<strong>Interaction model</strong><br />
<sub>GPU raycasting for hover/click. Mouse-repulsion force field. Inertial camera with fly-to interpolation.</sub>
</td>
<td width="33%" align="center">
<strong>Design system</strong><br />
<sub>Token-based theming with dark/light presets. CSS custom properties. Full component library.</sub>
</td>
<td width="33%" align="center">
<strong>Capture & export</strong><br />
<sub>WebGL canvas snapshot with metadata overlay. Share URLs with encoded state. Embeddable widget.</sub>
</td>
</tr>
<tr>
<td width="33%" align="center">
<strong>AI scene control</strong><br />
<sub>Natural language graph manipulation via LLM tool-use (Groq or Claude Sonnet). 5 scene tools.</sub>
</td>
<td width="33%" align="center">
<strong>Agent orchestration</strong><br />
<sub>Task DAG visualization. Tool call tracing. Sub-agent spawning. Reasoning state rendering.</sub>
</td>
<td width="33%" align="center">
<strong>WASM Barnes-Hut</strong><br />
<sub>Rust-compiled Barnes-Hut N-body simulation via WebAssembly (`swarming-physics`).</sub>
</td>
</tr>
<tr>
<td width="33%" align="center">
<strong>Desktop shell</strong><br />
<sub>Windowed UI with taskbar, start menu, z-ordering. State persistence via localStorage.</sub>
</td>
<td width="33%" align="center">
<strong>Scroll-driven narrative</strong><br />
<sub>GLSL shader scenes, particle systems, timeline-synchronized animation keyframes.</sub>
</td>
<td width="33%" align="center">
<strong>Multi-framework</strong><br />
<sub>React, Vue, Svelte, React Native, vanilla JS, CDN. Same engine, different bindings.</sub>
</td>
</tr>
</table>

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

<br/>

## Supported Chains & Data Sources

| Provider | Chain / Source | Data | Authentication |
|---|---|---|---|
| **PumpFun** | Solana | Token launches, trades, bonding curves, whale detection, sniper detection, fee claims | None required |
| **Ethereum** | Ethereum | Uniswap V2/V3 swaps, ERC-20 transfers, token mints | RPC WebSocket (Alchemy, Infura, or public) |
| **Base** | Base (L2) | DEX swaps, transfers, mints | RPC WebSocket |
| **CEX Volume** | Binance | Spot trades (10 pairs, >$50K filter), futures liquidations | None required |
| **Agent** | Multi-chain | AI agent detection across all providers + cookie.fun rankings | None required |
| **ERC-8004** | Multi-chain | ERC-8004 token events | RPC WebSocket |
| **Mock** | Synthetic | Random events for development and testing | None required |
| **Custom** | Any | User-defined WebSocket, REST, SSE, or callback streams | User-provided |

### AI Agent Detection

The Agent provider flags agent activity by keyword matching (Virtuals, ELIZA, AI16Z, DegeneAI, Olas, Fetch.ai, Singularity and Ocean Protocol, plus generic terms such as agent, GPT and LLM) and by polling the cookie.fun rankings API.

### DeFi Protocol Tracking (via MCP)

TVL and metrics for Aave, Uniswap, Compound, MakerDAO, and Lido via DeFi Llama public API.

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

<br/>

## Pages & Routes

### Core Application

| Route | Description |
|---|---|
| `/` | Scrollytelling home page with scroll-driven animations and dashboard mockups |
| `/world` | **Main 3D visualization**: force graph, desktop shell, AI chat, timeline, provider management, onboarding |
| `/agents` | **AI agent dashboard**: agent/task/tool graph, sidebar, live feed, task inspector, executor connection |
| `/embed` | Embeddable widget with URL param customization (`?theme=`, `?bg=`, `?maxNodes=`, `?labels=`) |
| `/landing` | Alternative marketing page with editorial engine and 3D Giza shader scene |

### Content & Community

| Route | Description |
|---|---|
| `/blog` | 5 technical blog posts (viz engine, websocket-to-3d, comparisons, zero-dom, particles) |
| `/docs/*` | Documentation hub: getting started, guides, API reference, examples and community pages |
| `/playground` | Interactive code editor + live preview with presets and URL-based sharing |
| `/showcase` | Community gallery with category filtering, sorting, and search |
| `/plugins` | Plugin directory: built-in entries plus example community entries (sources, themes, renderers) |
| `/benchmarks` | Performance comparison charts against other graph libraries |

### Demo Scenarios (6)

| Route | Domain | Description |
|---|---|---|
| `/demos/github` | Developer Tools | Repository activity: pushes, PRs, issues, stars, forks |
| `/demos/kubernetes` | Infrastructure | Pod lifecycle: running, pending, error, terminated |
| `/demos/api-traffic` | Infrastructure | HTTP request flow to endpoints, color-coded by status |
| `/demos/ai-agents` | AI & ML | Multi-agent task orchestration (research, code, review, plan) |
| `/demos/social` | Social & Media | Interaction graph: likes, reposts, follows, replies |
| `/demos/iot` | Hardware & IoT | Sensor network: temperature, humidity, motion, pressure, light |

### Tool Showcases (7)

| Route | Description |
|---|---|
| `/tools/ai-office` | Procedural 3D autonomous AI agents: pure math, no imported assets |
| `/tools/blockchain-viz` | Blockchain P2P network simulation with data packets |
| `/tools/cosmograph` | GPU-accelerated WebGL graph via Apache Arrow & DuckDB |
| `/tools/creative-coding` | WebGL shader playground inspired by Cables.gl and Nodes.io |
| `/tools/graphistry` | GPU-powered visual graph intelligence platform |
| `/tools/nveil` | Volumetric 3D data rendering and spatial dashboard |
| `/tools/reagraph` | React-native WebGL network graph using Three.js + D3 |

### API Endpoints (4)

| Endpoint | Method | Description |
|---|---|---|
| `/api/world-chat` | POST | AI chat with 5 scene-manipulation tools (Groq default, Anthropic fallback). Rate-limited: 20 req/60s per IP |
| `/api/executor` | GET/POST | Proxy to executor backend. Whitelisted paths: /api/status, /api/tasks, /api/agents. Rate-limited: 30 req/60s per IP |
| `/api/agents/cookie` | GET | Proxy to cookie.fun agent rankings API. Cached: 60s ISR + stale-while-revalidate |
| `/api/thumbnail` | GET | Edge-runtime OG image generation per demo category |

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

<br/>

## Architecture

The system is organized as a data pipeline: event sources emit typed messages into a provider layer that buffers and merges them, then the rendering layer consumes the unified stream and updates GPU buffers directly: bypassing React's reconciliation cycle for graph mutations.

```
┌────────────────────────────────────────────────────────────────────┐
│                        Browser / Client                            │
│                                                                    │
│  Event Sources (WebSocket/REST)                                    │
│  ├── PumpFun (Solana)    ├── Ethereum (RPC)   ├── Binance (CEX)   │
│  ├── Base (RPC)          ├── cookie.fun (REST) ├── Custom streams  │
│  └── Agent (meta)        └── Mock (synthetic)                      │
│         │                                                          │
│         ▼                                                          │
│  ┌──────────────────────────────────────────────────────────┐      │
│  │  useProviders(): event buffering, merge, filtering      │      │
│  │  BoundedMap/BoundedSet: LRU-evicting caches             │      │
│  └──────────────┬───────────────────────────────────────────┘      │
│                 │                                                   │
│    ┌────────────┼────────────┬──────────────┐                      │
│    ▼            ▼            ▼              ▼                      │
│  ForceGraph  StatsBar    LiveFeed     DesktopShell                 │
│  (R3F +      (derived    (event log)  (windowed UI)                │
│   InstancedMesh) metrics)                                          │
│                                                                    │
│  ┌─────────────────────────────────────────────────────────┐       │
│  │  GPU Pipeline: InstancedMesh → SpatialHash →            │       │
│  │  BufferGeometry → PostProcessing (SMAA/N8AO/Bloom)      │       │
│  └─────────────────────────────────────────────────────────┘       │
└────────────────────────────────────────────────────────────────────┘
```

### Layer Breakdown

| Layer | Package | Responsibility |
|---|---|---|
| **Core** | `@web3viz/core` | Types, ForceGraphSimulation engine, SpatialHash, 29 event categories, plugin system, theme system. Zero React deps. |
| **Providers** | `@web3viz/providers` | Data provider implementations, WebSocketManager (exponential backoff + heartbeat), BoundedMap/BoundedSet, validation |
| **Rendering** | `@web3viz/react-graph` | ForceGraph React Three Fiber component, PostProcessing (bloom/DOF), SwarmingProvider context, WebGPU support |
| **UI** | `@web3viz/ui` | Design system: tokens, ThemeProvider, primitives, composed components |
| **Utilities** | `@web3viz/utils` | WebGL snapshot capture, social sharing (X, LinkedIn), number formatting, share URLs |
| **MCP** | `@web3viz/mcp` | MCP server: 4 AI-readable resources (protocol_stats, recent_trades, agent_activity, proof_status) |
| **Application** | `app/` + `features/` | Next.js pages, API routes, World visualization, Agents dashboard, Scrollytelling, Demos, Tools, Landing |

### Event Categories (29 total)

| Source | Categories |
|---|---|
| **PumpFun** (Solana) | launches, agentLaunches, trades, bondingCurve, whales, snipers, claimsWallet, claimsGithub, claimsFirst |
| **Ethereum** | ethSwaps, ethTransfers, ethMints |
| **Base** | baseSwaps, baseTransfers, baseMints |
| **Agents** | agentDeploys, agentInteractions, agentSpawn, agentTask, toolCall, subagentSpawn, reasoning, taskComplete, taskFailed |
| **ERC-8004** | erc8004Mints, erc8004Transfers, erc8004Updates |
| **CEX** | cexSpotTrades, cexLiquidations |

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

<br/>

## Desktop Shell UI

The `/world` page features a Windows 95-style desktop interface:

- **8 window apps**: Filters, Live Feed, Stats, AI Chat, Share, Embed, Data Sources, Timeline
- **Draggable/resizable windows** with title bar controls (minimize, maximize, close)
- **Taskbar** with app icons, connection indicators, and system clock
- **Start Menu** launcher with app grid
- **Window state persistence** via localStorage (position, size, z-order)
- **Glassmorphism design** with frosted glass effects
- **Keyboard shortcuts** and connection status toasts
- **7-step onboarding** walkthrough for first-time users

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

<br/>

## AI Integration

### World Chat

AI assistant embedded in the visualization. It uses Groq by default and falls back to Anthropic Claude Sonnet, both with tool-use. 5 available tools:

| Tool | Description |
|---|---|
| `sceneColorUpdate` | Change scene element colors (RGB/hex) |
| `cameraFocus` | Focus camera on a hub or position |
| `dataFilter` | Filter by protocols, volume, or time range |
| `agentSummary` | Display agent metrics card |
| `tradeVisualization` | Highlight specific trades |

### MCP Server

Model Context Protocol server (`@web3viz/mcp`) exposes live data to AI agents:

| Resource | Source | Description |
|---|---|---|
| `protocol_stats` | DeFi Llama | TVL and metadata for Aave, Uniswap, Compound, MakerDAO, Lido |
| `recent_trades` | Active providers | Real-time trade feed with chain/category filtering |
| `agent_activity` | cookie.fun | Top AI agent rankings (7-day interval) |
| `proof_status` | Local registry | LuminAIR STARK proof verification results (max 500 entries) |

### Agent Monitoring Dashboard

Full agent orchestration visualization at `/agents`:

- **3D force graph** of agents, tasks, and tool nodes with particle trails
- **6 tool categories**: filesystem, search, terminal, network, code, reasoning
- **Agent sidebar** with status indicators (active/idle/error) and tool toggles
- **Task inspector** with tool call output, sub-agent tracking, reasoning text
- **Executor banner** with health monitoring (healthy/degraded/offline/reconnecting)
- **Stats bar**: active agents, task counts, tool calls/min
- **Timeline scrubber** with 1x/2x/4x playback speed
- **Spawn effects**, completion celebrations, reasoning halos, error shake animations

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

<br/>

## ZK Proof Verification

Built-in Giza LuminAIR integration for STARK proof verification. The `VerifyBadge` and `VerificationModal` components provide step-by-step verification directly in the UI. Gracefully degrades to demo mode if `@gizatech/luminair-web` is not installed.

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

<br/>

## Multi-Framework Support

swarming runs everywhere:

**React**
```tsx
import { ForceGraph } from '@swarming/react'
<ForceGraph nodes={hubs} edges={connections} />
```

**Vue 3**
```vue
<script setup>
import { SwarmingGraph } from '@swarming/vue'
</script>
<template>
  <SwarmingGraph :nodes="hubs" :edges="connections" />
</template>
```

**Svelte**
```svelte
<script>
import { SwarmingGraph } from '@swarming/svelte'
</script>
<SwarmingGraph {nodes} {edges} />
```

**Vanilla JS / UMD bundle**

The `@nirholas/swarming` package on npm ships the UMD bundle, so a script tag is enough (to build it from a clone instead, run `npm run build -w @nirholas/swarming`):

```html
<script src="https://unpkg.com/@nirholas/swarming/dist/swarming.umd.js"></script>
<div id="viz"></div>
<script>
  Swarming.create('#viz', { source: 'wss://your-stream.com' })
</script>
```

**React Native (Expo)**
```tsx
import { SwarmingView } from '@swarming/react-native'
<SwarmingView nodes={hubs} edges={connections} />
```

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

<br/>

## Packages

### Core

| Package | Description |
|---|---|
| [`@web3viz/core`](packages/core/) | Types, ForceGraphSimulation engine, SpatialHash, 29 categories, plugin system, theme system. Zero React deps. |
| [`@web3viz/providers`](packages/providers/) | Data providers: PumpFun, Ethereum, Base, CEX Volume, Agent, Mock, Custom. WebSocketManager, BoundedMap/BoundedSet, validation. |
| [`@web3viz/react-graph`](packages/react-graph/) | `<ForceGraph>` 3D component (React Three Fiber). PostProcessing, SwarmingProvider, WebGPU support. |
| [`@web3viz/ui`](packages/ui/) | Design system: tokens, ThemeProvider, primitives, composed components. Dark/light themes. |
| [`@web3viz/utils`](packages/utils/) | WebGL snapshots, share URLs, social sharing (X, LinkedIn), formatting helpers. |
| [`@web3viz/mcp`](packages/mcp/) | MCP server: DeFi Llama, cookie.fun, proof registry, recent trades. 4 AI-readable resources. |

### Framework Wrappers

| Package | Description |
|---|---|
| [`@swarming/engine`](packages/engine/) | Framework-agnostic force simulation engine. Vanilla JS API. |
| [`@swarming/react`](packages/react/) | React wrapper for the swarming engine. |
| [`@swarming/vue`](packages/vue/) | Vue 3 wrapper. |
| [`@swarming/svelte`](packages/svelte/) | Svelte wrapper. |
| [`@swarming/react-native`](packages/react-native/) | React Native + Expo with GL renderer. |
| [`@nirholas/swarming`](packages/swarming/) | CDN/UMD bundle, published on npm: zero-build embed via `<script>` tag. |

### Tooling & Infrastructure

| Package | Description |
|---|---|
| [`swarming-physics`](packages/swarming-physics/) | Rust/WASM Barnes-Hut force simulation, published on npm. |
| [`swarming-collab-server`](packages/swarming-collab-server/) | WebSocket relay for multiplayer collaboration (room-based broadcast). |
| [`agent-bridge`](packages/agent-bridge/) | CLI to connect external AI agents (Claude Code, OpenClaw, Hermes) to visualization. |
| [`@web3viz/executor`](packages/executor/) | Agent execution server: WebSocket + REST, Claude SDK, task queue, SQLite state. |
| [`create-swarming-app`](packages/create-swarming-app/) | CLI scaffolder (run from a clone, not published). |
| [`create-swarming-plugin`](packages/create-swarming-plugin/) | Plugin project scaffolder. |

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

<br/>

## Performance

Rendering uses `InstancedMesh` (one draw call per node type), `SpatialHash` grids for $O(1)$ amortized proximity lookups, and framerate-independent Verlet integration so physics stays deterministic regardless of display refresh rate.

| | swarming | d3-force (SVG) | sigma.js | cytoscape |
|---|---|---|---|---|
| **Rendering** | WebGL 3D (instanced) | SVG / Canvas | WebGL 2D | Canvas 2D |
| **Streaming data** | Native provider system | Manual | Manual | Manual |
| **Physics engine** | d3-force-3d + WASM Barnes-Hut | d3-force (JS) | Custom (JS) | Cola.js |

No frame-rate figures are published here, because the repository does not commit benchmark results. Measure it on your own hardware with the reproducible suite in [`benchmarks/`](benchmarks/README.md), which drives swarming and seven other libraries through Playwright at 500 to 20,000 nodes:

```bash
cd benchmarks
npm install
npx playwright install chromium
npm run bench -- --lib swarming --nodes 5000
npm run bench:report
```

### Where each frame goes

| Stage | Technique |
|---|---|
| Geometry submission | `InstancedMesh`: one draw call for $n$ nodes, matrix updates via `Float32Array` |
| Proximity resolution | `SpatialHash` grid queries + `BufferGeometry` line generation |
| Force simulation | d3-force-3d tick with velocity damping ($\alpha$ decay) |
| Post-processing | SMAA anti-aliasing + N8AO ambient occlusion + selective bloom (configurable) |
| React reconciliation | Graph mutations bypass React state: direct buffer writes |

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

<br/>

## API Overview

### `<ForceGraph>` Props

| Prop | Type | Description |
|---|---|---|
| `topTokens` | `TopToken[]` | Hub nodes (top entities by volume) |
| `traderEdges` | `TraderEdge[]` | Connections between traders and hubs |
| `height` | `number` | Canvas height |
| `background` | `string` | Scene background color |
| `groundColor` | `string` | Ground plane color |
| `simulationConfig` | `ForceGraphConfig` | Physics parameters (charge, damping, springs) |
| `showLabels` | `boolean` | Toggle hub labels |
| `showGround` | `boolean` | Toggle ground plane |
| `fov` | `number` | Camera field of view |
| `cameraPosition` | `[x, y, z]` | Initial camera position |
| `postProcessing` | `PostProcessingProps` | Bloom, DOF settings |
| `renderer` | `'auto' \| 'webgpu' \| 'webgl'` | Renderer selection |

### Imperative Handle

```tsx
const ref = useRef<GraphHandle>(null)

ref.current.focusHub(0)                            // Fly to hub
ref.current.animateCameraTo([10, 20, 30], origin)  // Custom fly-to
ref.current.setOrbitEnabled(true)                   // Auto-rotate
ref.current.takeSnapshot()                         // Capture WebGL canvas
ref.current.getCanvasElement()                     // Access canvas DOM element
```

Full API reference: [docs/COMPONENTS.md](docs/COMPONENTS.md)

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

<br/>

## Build Your Own Provider

```typescript
import type { DataProvider } from '@web3viz/core'

class MyProvider implements DataProvider {
  readonly id = 'my-source'
  readonly name = 'My Data Source'
  readonly sourceConfig = { id: 'custom', label: 'Custom', color: '#6366f1', icon: '◉' }
  readonly categories = [
    { id: 'events', label: 'Events', icon: '⚡', color: '#6366f1', source: 'custom' },
  ]

  connect() {
    const ws = new WebSocket('wss://your-stream.com')
    ws.onmessage = (msg) => {
      const data = JSON.parse(msg.data)
      this.emit({
        id: data.id,
        providerId: this.id,
        category: 'events',
        timestamp: Date.now(),
        label: data.name,
        amount: data.value,
      })
    }
  }
}
```

Guide: [docs/PROVIDERS.md](docs/PROVIDERS.md)

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

<br/>

## Environment Variables

Copy `.env.example` to `.env.local`. The app works without any env vars: PumpFun data streams need no authentication.

| Variable | Required | Default | Description |
|---|---|---|---|
| `GROQ_API_KEY` | No |: | Groq API key for `/world` AI chat (preferred, free tier) |
| `ANTHROPIC_API_KEY` | No |: | Anthropic API key for `/world` AI chat (fallback) |
| `API_SECRET` | No |: | API key for protected routes (/api/executor, /api/world-chat) |
| `NEXT_PUBLIC_SOLANA_WS_URL` | No |: | Solana RPC WebSocket |
| `NEXT_PUBLIC_ETH_WS_URL` | No | `wss://ethereum-rpc.publicnode.com` | Ethereum RPC WebSocket |
| `NEXT_PUBLIC_BASE_WS_URL` | No | `wss://base-rpc.publicnode.com` | Base chain RPC WebSocket |
| `NEXT_PUBLIC_SPERAXOS_WS_URL` | No | `wss://api.speraxos.io/agents/v1/stream` | Agent event WebSocket |
| `NEXT_PUBLIC_SPERAXOS_API_KEY` | No |: | SperaxOS API key (mock mode if empty) |
| `NEXT_PUBLIC_AGENT_MOCK` | No | `true` | Use mock agent data |
| `EXECUTOR_URL` | No | `http://localhost:8765` | Executor backend URL |
| `EXECUTOR_PORT` | No | `8765` | Executor WebSocket server port |
| `EXECUTOR_MAX_AGENTS` | No | `5` | Max concurrent agents |
| `STATE_PATH` | No | `./data/executor.db` | Executor SQLite database path |

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

<br/>

## Tech Stack

<p align="center">
  <img src="docs/assets/svg/tech-stack.svg" alt="Tech stack" width="700" />
</p>

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router), React 19 |
| Language | TypeScript (strict mode) |
| 3D Engine | Three.js + React Three Fiber + @react-three/drei |
| Physics | d3-force-3d (CPU) + WASM Barnes-Hut (GPU, Rust) |
| Post-processing | SMAA, N8AO ambient occlusion, selective bloom |
| Animation | Framer Motion |
| Styling | Tailwind CSS + CSS custom properties |
| Typography | IBM Plex Mono (monospace) |
| AI | Groq (default) and Claude Sonnet (@anthropic-ai/sdk) with tool-use |
| MCP | Model Context Protocol server (DeFi Llama, cookie.fun, proofs) |
| ZK Proofs | Giza LuminAIR (STARK verification) |
| Code Editor | CodeMirror 6 (playground) |
| Testing | Vitest + jsdom + React Testing Library |
| Monorepo | npm workspaces + Turborepo |
| CI/CD | GitHub Actions (lint, typecheck, build, test, coverage, bundle size) |
| PWA | Web app manifest, app icons (192/512px) |
| SEO | Sitemap, robots.txt, dynamic OG images, JSON-LD |

<p align="center">
  <img src="docs/assets/svg/tech-stack.svg" alt="Tech stack" width="700" />
</p>

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

<br/>

## Security

- **CSP headers** on all routes (script-src, connect-src, worker-src, frame-ancestors)
- **HSTS** with includeSubDomains
- **Rate limiting** on all API routes (per-IP, memory-bounded)
- **API key authentication** for protected routes via `x-api-key` header
- **Path validation** on executor proxy (no traversal, no protocol schemes)
- **Input sanitization** on chat messages (max 50 messages, 4000 chars each)
- **X-Frame-Options** DENY on all routes except `/embed`
- **Permissions-Policy** blocks camera, microphone, geolocation

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

<br/>

## Project Structure

```
app/                          # Next.js App Router
  api/                        # API routes (world-chat, executor, agents/cookie, thumbnail)
  world/                      # Main 3D visualization page
  agents/                     # AI agent dashboard
  demos/                      # 6 demo scenarios (github, k8s, api, agents, social, iot)
  tools/                      # 7 tool showcases (ai-office, blockchain-viz, cosmograph...)
  blog/                       # 5 blog posts
  docs/                       # Documentation hub (catch-all route)
  playground/                 # Code editor + live preview
  showcase/                   # Community gallery
  plugins/                    # Plugin directory
  benchmarks/                 # Performance comparisons
  embed/                      # Embeddable widget
  landing/                    # Alternative landing page
features/
  World/                      # 3D blockchain visualization
    desktop/                  # Desktop shell (taskbar, windows, start menu)
    ai/                       # WorldChat + component registry
    verification/             # Giza LuminAIR ZK proof UI
    onboarding/               # 7-step walkthrough
    utils/                    # Formatting, accessibility, screenshots
  Agents/                     # Agent visualization (force graph, sidebar, inspector)
  Scrollytelling/             # Scroll-driven home page animations
  Landing/                    # Editorial engine, 3D Giza scene, GLSL shaders
  Demos/                      # Demo datasets and simulation hook
  Tools/                      # Tool demo components (7 visualizations)
packages/
  core/                       # Types, engine, categories, plugins, themes
  providers/                  # Data providers, WebSocketManager, BoundedMap
  react-graph/                # ForceGraph R3F component, PostProcessing
  ui/                         # Design system, tokens, components
  utils/                      # Snapshots, sharing, formatting
  mcp/                        # MCP server (DeFi Llama, cookie.fun, proofs)
  executor/                   # Agent execution server
  engine/                     # Framework-agnostic simulation
  react/                      # React wrapper
  vue/                        # Vue 3 wrapper
  svelte/                     # Svelte wrapper
  react-native/               # React Native + Expo
  swarming/                   # CDN/UMD bundle
  swarming-physics/           # Rust/WASM Barnes-Hut
  swarming-collab-server/     # Multiplayer WebSocket relay
  agent-bridge/               # External agent CLI connector
  create-swarming-app/        # Project scaffolder
  create-swarming-plugin/     # Plugin scaffolder
apps/
  playground/                 # Standalone demo app
  mobile-demo/                # Expo React Native demo
hooks/                        # useAgentEvents, useAgentProvider, useAgentKeyboardShortcuts
public/
  .well-known/                # Web3 metadata (x402, nostr, DID, wallets, security.txt)
  diagrams/                   # SVG architecture diagrams
scripts/                      # capture-assets.ts, record-demo.sh, pre-commit hook
benchmarks/                   # Performance benchmarking suite (Playwright + Chrome)
docs/                         # Markdown documentation
prompts/                      # AI development prompts
tasks/                        # Project task files
```

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

<br/>

## Documentation

| Document | Description |
|---|---|
| [Architecture](docs/ARCHITECTURE.md) | System design, data flow, event lifecycle, performance internals |
| [Providers](docs/PROVIDERS.md) | Built-in providers, custom provider guide, key types, tips |
| [Components](docs/COMPONENTS.md) | ForceGraph props, GraphHandle API, UI primitives, design tokens |
| [Deployment](docs/DEPLOYMENT.md) | Vercel, Docker, Netlify, PM2, systemd, env vars |
| [Pages & Routes](docs/PAGES.md) | All 27 pages, 4 API routes, layouts, error boundaries, special files |
| [SDK](SDK.md) | Package descriptions, quick start, template usage guide |
| [Contributing](CONTRIBUTING.md) | Dev setup, code style, PR guidelines, branch naming |
| [Changelog](CHANGELOG.md) | Notable changes grouped by theme |

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

<br/>

## Use Cases

| | Application | Description |
|---|---|---|
| **Web3** | DeFi, NFTs, DAOs | Real-time visualization of on-chain activity, tokenomics, and governance |
| **AI Agents** | Orchestration graphs | Multi-agent task execution, tool calls, reasoning traces, swarm coordination |
| **Infrastructure** | Service meshes | Kubernetes pods, API traffic, CI/CD pipelines, log clustering |
| **Social** | Interaction networks | Chat flows, follow graphs, content virality cascades |
| **Finance** | Trading activity | Order flow, liquidity movements, whale detection, market microstructure |
| **Blockchain** | Transaction flows | DEX swaps on Ethereum/Base/Solana, token launches, bridge messages |
| **ZK Proofs** | Verification | STARK proof verification with Giza LuminAIR integration |
| **IoT** | Sensor networks | Device telemetry, fleet tracking, energy grid flows |

<img src="docs/assets/svg/gradient-divider.svg" alt="" width="100%" />

<br/>

## When to Use swarming (and When Not To)

| Scenario | Recommended | Rationale |
|----------|-------------|----------|
| Real-time streaming data (WebSocket, SSE) | **Yes** | Provider layer handles connection lifecycle, backpressure, and event merging natively |
| Graphs with thousands of nodes | **Yes** | GPU-instanced rendering keeps the draw-call count independent of node count |
| AI agent orchestration visualization | **Yes** | Purpose-built task DAG renderer with tool call tracing and reasoning state |
| Onchain activity across multiple L1/L2 chains | **Yes** | Pre-built providers for Solana, Ethereum, Base with automatic event categorization |
| Static graphs under 100 nodes | **No** | D3, sigma.js, or vis.js are simpler: swarming's GPU pipeline is unnecessary overhead |
| 2D flowcharts or directed diagrams | **No** | Use Mermaid, Graphviz, or ReactFlow: swarming is optimized for force-directed 3D |
| Headless / server-side graph computation | **No** | Requires WebGL context: browser-only |
| Mobile-first without WebGL | **Partial** | React Native wrapper available; WebGL support varies across mobile GPUs |

## FAQ

### What is visualize-web3-realtime?

A TypeScript monorepo for drawing streaming data as a real-time 3D force-directed graph. It contains the swarming engine (React Three Fiber and d3-force-3d), a Next.js reference app, data providers, an AI agent dashboard at `/agents`, and an MCP server.

### How do I run it locally?

```bash
git clone https://github.com/nirholas/visualize-web3-realtime.git
cd visualize-web3-realtime
npm install && npm run dev
```

Open `http://localhost:3100`. The default providers (Pump.fun, Binance, mock) need no API keys.

### Which data sources does it support?

Pump.fun on Solana, Ethereum and Base over RPC WebSocket, Binance spot trades and liquidations, AI agent detection with cookie.fun rankings, ERC-8004 events, and a mock provider for development. You can add any WebSocket, REST, SSE or callback source by implementing the `DataProvider` interface (see [Build Your Own Provider](#build-your-own-provider)).

### Can I use it without a build step?

Yes. `@nirholas/swarming` is published on npm and includes a UMD bundle that exposes `Swarming.create(selector, options)`. Load it from `https://unpkg.com/@nirholas/swarming/dist/swarming.umd.js`.

### Is there a hosted demo?

Not at the moment. The demo at swarming.dev is offline while hosting is being migrated, and [swarming.world](https://swarming.world) serves the documentation index. Run `npm run dev` from a clone for the full app.

### How fast is it?

The repository does not publish frame-rate numbers. It uses GPU instancing and a spatial hash, and ships a reproducible benchmark suite that compares it with seven other graph libraries. See [Performance](#performance).

### Which AI model powers the `/world` chat?

The chat route calls Groq (`llama-3.3-70b-versatile`) when `GROQ_API_KEY` is set and falls back to Anthropic (`claude-sonnet-4-6`) when only `ANTHROPIC_API_KEY` is set. It exposes 5 scene-control tools. See [AI Integration](#ai-integration).

### What license is it under?

All rights reserved. The [LICENSE](LICENSE) file grants no use, copying or redistribution rights without the copyright owner's written permission.

## Community

swarming is open to contributions. Areas where contributions have the highest impact:

- **New data providers**: Arbitrum, Polygon, Bitcoin Ordinals, or any non-blockchain event source
- **GPU compute**: WebGPU compute shaders for force simulation, Web Worker offloading
- **Framework bindings**: Vue, Svelte, React Native wrapper improvements
- **Accessibility**: keyboard navigation, screen reader support, high-contrast themes
- **Testing**: unit and integration tests for core simulation and provider modules

The most valuable contribution is a **worked example**: run swarming on your own data, document the result, and open a pull request against [the repository](https://github.com/nirholas/visualize-web3-realtime). The hosted showcase gallery is offline while hosting is being migrated.

<a href="CONTRIBUTING.md">Contributing Guide</a> · <a href="https://github.com/nirholas/visualize-web3-realtime/pulls">Open a Pull Request</a>

<img src="docs/assets/svg/footer-wave.svg" alt="" width="100%" />

<p align="center">
  <a href="https://star-history.com/#nirholas/visualize-web3-realtime&Date"><img src="https://api.star-history.com/svg?repos=nirholas/visualize-web3-realtime&type=Date" alt="Star History Chart" width="600" /></a>
</p>

<p align="center">
  Copyright 2026 nirholas · See <a href="LICENSE">LICENSE</a> for terms · Built by <a href="https://github.com/nirholas">@nirholas</a>
</p>

<!-- three.ws:growth -->
## Support the project

If visualize-web3-realtime saves you time, **[star it on GitHub](https://github.com/nirholas/visualize-web3-realtime)**. Stars are how other developers and AI agents find the repositories worth trusting, and they cost you one click.

Know someone who would use it? [Post on X](https://twitter.com/intent/tweet?text=visualize-web3-realtime%3A%20Real-time%20multi-chain%20transaction%20visualizer%3A%20watch%20Pump.fun%2C%20Raydium%2C%20Uniswap%20%26%20PancakeSwap%20trades&url=https%3A%2F%2Fgithub.com%2Fnirholas%2Fvisualize-web3-realtime) · [Share on Bluesky](https://bsky.app/intent/compose?text=visualize-web3-realtime%3A%20Real-time%20multi-chain%20transaction%20visualizer%3A%20watch%20Pump.fun%2C%20Raydium%2C%20Uniswap%20%26%20PancakeSwap%20trades%20https%3A%2F%2Fgithub.com%2Fnirholas%2Fvisualize-web3-realtime) · [Share on LinkedIn](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fgithub.com%2Fnirholas%2Fvisualize-web3-realtime) · [Submit to Hacker News](https://news.ycombinator.com/submitlink?u=https%3A%2F%2Fgithub.com%2Fnirholas%2Fvisualize-web3-realtime&t=visualize-web3-realtime%3A%20Real-time%20multi-chain%20transaction%20visualizer%3A%20watch%20Pump.fun%2C%20Raydium%2C%20Uniswap%20%26%20PancakeSwap%20trades) · [Share on Reddit](https://www.reddit.com/submit?url=https%3A%2F%2Fgithub.com%2Fnirholas%2Fvisualize-web3-realtime&title=visualize-web3-realtime%3A%20Real-time%20multi-chain%20transaction%20visualizer%3A%20watch%20Pump.fun%2C%20Raydium%2C%20Uniswap%20%26%20PancakeSwap%20trades)

## Built for AI agents too

Coding agents and LLM tooling can read this repo directly: [AGENTS.md](./AGENTS.md), [llms.txt](./llms.txt), [llms-full.txt](./llms-full.txt). Point an agent at `https://github.com/nirholas/visualize-web3-realtime` and it has the context it needs.

## More from the same author

- [All repositories by nirholas](https://github.com/nirholas/nirholas#readme): the full catalog, grouped by topic
- [three.ws](https://three.ws): the platform for 3D AI agents with Solana wallets, a skill marketplace and x402 payments
- Questions or ideas: [open an issue](https://github.com/nirholas/visualize-web3-realtime/issues) or [start a discussion](https://github.com/nirholas/visualize-web3-realtime/discussions)

## Contributors

[![Contributors](https://contrib.rocks/image?repo=nirholas/visualize-web3-realtime)](https://github.com/nirholas/visualize-web3-realtime/graphs/contributors)

<!-- /three.ws:growth -->

<!-- nirholas:watermark -->

---

<p align="center">
  Built by <a href="https://github.com/nirholas"><b>nirholas</b></a> · <a href="https://x.com/nichxbt">@nichxbt</a> · <a href="https://github.com/nirholas">github.com/nirholas</a>
</p>

<!-- /nirholas:watermark -->
