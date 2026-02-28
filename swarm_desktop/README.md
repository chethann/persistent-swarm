# Swarm Desktop

Desktop control plane for Swarm orchestration state — built with **Electron 34**, **React 18**, **TypeScript**, and **Tailwind CSS**.

Visualizes the `.swarm_state/` orchestration files as an interactive task dependency graph, execution timeline, and provides an integrated **GitHub Copilot SDK** chat interface.

---

## Quick Start

```bash
cd swarm_desktop

# Install dependencies
npm install

# Run in dev mode (Vite HMR + Electron)
./run-dev.sh

# Or manually:
npm run build:electron
npx concurrently -k \
  "npx vite --port 1420" \
  "npx wait-on http://localhost:1420 && VITE_DEV_SERVER_URL=http://localhost:1420 npx electron dist-electron/main.cjs"
```

### Prerequisites

| Requirement | Version | Purpose |
|-------------|---------|---------|
| Node.js     | 18+     | Build & Electron runtime |
| Node.js     | 22.5+   | Copilot SDK worker (uses `node:sqlite`) |
| npm         | 9+      | Package management |

> **Node 22 for Copilot**: The Copilot SDK requires `node:sqlite` (Node 22.5+). Install via `nvm install 22` — the app auto-discovers it from `~/.nvm/versions/`.

---

## Features

- **Live State Viewer** — Reads `state.json`, renders feature lifecycle state, tasks, and progress with auto-refresh via chokidar file watcher
- **Task Dependency Graph** — Interactive ReactFlow DAG with color-coded status nodes, animated edges for active tasks, and click-to-inspect
- **Execution Log Timeline** — Vertical timeline of all agent actions with status indicators and timestamps
- **Task Plan Viewer** — Slide-over panel rendering task plan markdown files with a built-in renderer
- **State File Browser** — Directory-tree explorer for `.swarm_state/` including revision snapshots, with file viewer and guarded edit mode (active files only; revision snapshots are read-only)
- **Create New Revision** — One-click button that opens VS Code Copilot Chat with a generic orchestrator prompt to snapshot the current state into a new numbered revision
- **Task Workflow Actions** — Per-task status transition buttons (`pending → in_progress → in_review → approved`), with "Start Implementing" launcher offering three options:
  - **Task Coordinator** — orchestrates via `tc-implement` handoff
  - **tc-implement (direct)** — implements code changes directly
  - **Custom agent + prompt** — free-form agent name and prompt for full flexibility
- **Copilot SDK Chat** — In-app chat interface with streaming support, powered by `@github/copilot-sdk` running in a Node 22 child process
- **VS Code Copilot Launcher** — Send prompts directly to VS Code Copilot Chat via the `code chat` CLI

---

## Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          Electron App                                   │
│                                                                         │
│  ┌──────────────┐   contextBridge    ┌──────────────┐                   │
│  │  Renderer     │ ←── window. ────→ │  Preload      │                  │
│  │  (React 18)   │  electronAPI.*    │  (bridge)     │                  │
│  │  Vite + HMR   │                   └──────┬───────┘                   │
│  └──────────────┘                           │ ipcRenderer               │
│                                              │                          │
│                                     ┌────────▼────────┐                 │
│                                     │  Main Process    │                │
│                                     │  - IPC handlers  │                │
│                                     │  - chokidar      │                │
│                                     │  - Copilot mgr   │                │
│                                     └───────┬──┬──────┘                 │
│                                             │  │                        │
│                            ┌────────────────┘  └──────────────┐         │
│                            ▼                                  ▼         │
│                   ┌──────────────┐                  ┌──────────────┐    │
│                   │ File System   │                  │ copilot-     │    │
│                   │ .github/      │                  │ worker.mjs   │    │
│                   │ states/       │                  │ (Node 22+)   │    │
│                   └──────────────┘                  └──────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
```

### Process Model

| Process | Runtime | Role |
|---------|---------|------|
| **Main** | Electron (Node ~20) | Window management, IPC handlers, file watcher, child process manager |
| **Renderer** | Chromium | React UI — graph, timeline, Copilot chat |
| **Copilot Worker** | Node 22+ (system) | Runs `@github/copilot-sdk` via stdin/stdout JSON protocol |

### Why a Child Process for Copilot?

`@github/copilot-sdk` depends on `node:sqlite`, which requires **Node 22.5+**. Electron 34 bundles an older Node runtime, so the SDK runs in a **separate child process** using the system Node 22+ binary.

**Node 22 discovery order:**
1. `$COPILOT_NODE_PATH` environment variable
2. `~/.nvm/versions/node/v22.*|v23.*|v24.*` (newest first)
3. Fallback: `node` on `$PATH`

---

## Directory Structure

```
swarm_desktop/
├── electron/                    # Electron main process code
│   ├── main.ts                  # Window creation, IPC handlers, file watcher
│   ├── preload.ts               # Context bridge (exposes window.electronAPI)
│   ├── copilot.ts               # Copilot child process manager + VS Code launcher
│   └── copilot-worker.mjs       # Standalone SDK process (runs under Node 22+)
│
├── src/                         # React renderer code
│   ├── main.tsx                 # Entry point + ErrorBoundary
│   ├── App.tsx                  # Root component with tab routing
│   ├── api/
│   │   └── electron.ts          # Typed wrappers for window.electronAPI
│   ├── components/
│   │   ├── Header.tsx           # Top bar: branding, tabs (Graph/Log/Files/Copilot), refresh
│   │   ├── StatePanel.tsx       # Left sidebar: progress, lifecycle, task list
│   │   ├── GraphView.tsx        # ReactFlow DAG of tasks
│   │   ├── TaskNode.tsx         # Custom ReactFlow node with status coloring
│   │   ├── TaskDetailPanel.tsx  # Slide-over panel with task plan markdown + actions
│   │   ├── TaskActions.tsx      # Per-task status transitions + Start Implementing launcher
│   │   ├── FileBrowser.tsx      # Directory-tree file browser with viewer/editor
│   │   ├── ExecutionLog.tsx     # Vertical timeline of agent actions
│   │   ├── CopilotTestPage.tsx  # Copilot SDK chat + VS Code launcher
│   │   ├── StatusBadge.tsx      # Status pill badge
│   │   ├── LoadingScreen.tsx    # Splash screen
│   │   └── ErrorScreen.tsx      # Error + retry screen
│   ├── hooks/
│   │   ├── useFeatureState.ts   # Loads state + subscribes to file changes
│   │   └── useTaskPlan.ts       # On-demand markdown file loader
│   ├── styles/
│   │   └── index.css            # Tailwind + custom scrollbar + ReactFlow overrides
│   └── types/
│       └── index.ts             # FeatureState, TaskDetail, ExecutionLogEntry types
│
├── run-dev.sh                   # One-shot dev launcher script
├── package.json
├── vite.config.ts               # Vite config (port 1420, @/ alias)
├── tailwind.config.js           # Custom dark theme tokens
├── tsconfig.json                # Renderer TypeScript config
├── tsconfig.electron.json       # Electron TypeScript config
└── tsconfig.node.json           # Node/Vite TypeScript config
```

---

## IPC Communication

All renderer ↔ main communication goes through Electron's context-isolated IPC.

### State Channels

| Channel | Direction | Purpose |
|---------|-----------|---------|
| `read-feature-state` | renderer → main | Read & parse `state.json` |
| `read-master-plan` | renderer → main | Read `master_plan.md` raw text |
| `read-task-plan` | renderer → main | Read `plan_phases/<file>` raw text |
| `read-execution-log` | renderer → main | Read & parse `execution_log.json` |
| `get-states-path` | renderer → main | Get resolved `.swarm_state/` path |
| `list-directory-tree` | renderer → main | List directory entries under states (tree browser) |
| `read-state-file` | renderer → main | Read any file under states dir by relative path |
| `write-state-file` | renderer → main | Write active state file (blocked for revisions/) |
| `update-task-status` | renderer → main | Update task status in `state.json` |
| `state-changed` | main → renderer | Chokidar file watcher event `{ file, relativePath, kind }` |

### Copilot SDK Channels

| Channel | Direction | Purpose |
|---------|-----------|---------|
| `copilot:ping` | renderer → main → worker | Health check |
| `copilot:create-session` | renderer → main → worker | Create agent session |
| `copilot:send-message` | renderer → main → worker | Send (fire-and-forget) |
| `copilot:send-and-wait` | renderer → main → worker | Send + await response |
| `copilot:destroy-session` | renderer → main → worker | Destroy session |
| `copilot:stop` | renderer → main → worker | Stop client + all sessions |
| `copilot:event` | worker → main → renderer | Streaming deltas, tool calls, idle |
| `copilot:launch-vscode` | renderer → main | Spawn `code chat` CLI detached |

---

## Copilot Worker Protocol

The worker communicates via **newline-delimited JSON** over stdin/stdout.

### Request → Response

```jsonc
// Request (main → worker via stdin)
{ "id": 1, "method": "create-session", "params": { "model": "gpt-4o" } }

// Response (worker → main via stdout)
{ "id": 1, "result": { "ok": true, "sessionId": "abc-123" } }

// Error response
{ "id": 1, "error": "Session not found: xyz" }
```

### Events (worker → main, unsolicited)

```jsonc
// Streaming delta
{ "event": "copilot:event", "data": { "sessionId": "abc-123", "type": "assistant.message_delta", "content": "Hello" } }

// Tool activity
{ "event": "copilot:event", "data": { "sessionId": "abc-123", "type": "tool.called", "toolName": "bash", "arguments": {} } }

// Session idle (response complete)
{ "event": "copilot:event", "data": { "sessionId": "abc-123", "type": "session.idle" } }
```

### Session Configuration

| Option | Value | Description |
|--------|-------|-------------|
| `model` | `gpt-4o` (default) | LLM model |
| `workingDirectory` | Repo root | Base directory for file/shell tools |
| `onPermissionRequest` | `approveAll` | Auto-approves all file read/write/shell/MCP operations |
| `streaming` | `true` | Enables delta streaming |
| `infiniteSessions` | `{ enabled: false }` | Finite sessions |

---

## State Visualization

The app watches and visualizes files from `.swarm_state/`:

| File | Content |
|------|---------|
| `state.json` | Root state: feature name, lifecycle state, task graph with dependencies/statuses, resume pointer |
| `master_plan.md` | High-level plan markdown |
| `plan_phases/*.md` | Per-task detailed plan files |
| `execution_log.json` | Array of execution entries (agent, task, action, status, timestamps) |

### Lifecycle States (ordered)

```
ingestion → analysis → strategy_planning → execution → governance_qa
```

### Task Statuses

| Status | Color | Description |
|--------|-------|-------------|
| `approved` | Green | Completed and approved |
| `in_progress` | Blue (pulsing) | Currently being worked on |
| `pending` | Gray | Not yet started |
| `blocked` | Red | Blocked by issues |
| `in_review` | Yellow (pulsing) | Submitted for review |

---

## UI Pages

### Graph Tab
Interactive **ReactFlow** DAG showing the task dependency graph. Nodes are color-coded by status with animated edges for active tasks. Click a node to open the task detail slide-over panel with the plan markdown and **task actions**.

### Task Detail Panel (slide-over)
Opens on task node click. Shows:
- **Task Actions** — Status workflow transition buttons (`pending → in_progress → in_review → approved`) with back-transitions (in_review → in_progress, blocked → pending)
- **Start Implementing** — For pending/in_progress tasks, with 3 launch options:
  1. **Task Coordinator** — sends `@Task-Coordinator` prompt to VS Code Chat
  2. **tc-implement (direct)** — sends `@tc-implement` prompt directly
  3. **Custom** — free-form agent name + prompt text fields
  - Note in UI: *"Use the appropriate agent for your task"*
- **Task Plan Markdown** — rendered from `plan_phases/*.md`

### Files Tab
Directory-tree file browser mirroring the `.swarm_state/` structure:
- Left pane: expandable tree showing all state files and `revisions/` snapshots
- Right pane: file content viewer
- **Edit Mode** toggle (only for active working files — `revisions/` are read-only)
- **Create New Revision** button — launches VS Code Copilot Chat with orchestrator prompt

### Execution Log Tab
Vertical timeline of all agent execution entries with status indicators, task IDs, agent IDs, timestamps, and action summaries.

### Copilot Tab
Two sections:
1. **VS Code Copilot Launcher** — Textarea + mode selector (`agent` / `ask` / `edit`) → launches `code chat -m <mode> "<prompt>"` via CLI
2. **In-app SDK Chat** — Connect/Disconnect → creates a Copilot session with full tool access → send messages with real-time streaming display

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Vite dev server only (no Electron) |
| `npm run build` | TypeScript check + Vite production build |
| `npm run build:electron` | esbuild bundles main.ts + preload.ts → CJS, copies worker |
| `npm run electron:dev` | Full dev mode (Vite + Electron concurrently) |
| `npm run electron:build` | Production build + electron-builder packaging |
| `./run-dev.sh` | One-shot dev launcher (cleans stale processes, builds, launches) |

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Desktop shell | Electron | 34 |
| UI framework | React | 18.3 |
| Language | TypeScript | 5.7 |
| Styling | Tailwind CSS | 3.4 |
| Bundler (renderer) | Vite | 6.0 |
| Bundler (electron) | esbuild | — |
| Graph visualization | @xyflow/react (ReactFlow) | 12.4 |
| Icons | lucide-react | 0.468 |
| File watching | chokidar | 4.0 |
| AI integration | @github/copilot-sdk | 0.1.26 |
| Packaging | electron-builder | 25.1 |

---

## Dark Theme

Custom tokens defined in `tailwind.config.js`:

| Token | Hex | Usage |
|-------|-----|-------|
| `surface` | `#0f1117` | Background |
| `surface-raised` | `#161922` | Cards, panels |
| `surface-overlay` | `#1c2030` | Modals, overlays |
| `accent` | `#3b82f6` | Primary blue |
| `accent-green` | `#22c55e` | Success / done |
| `accent-red` | `#ef4444` | Error / blocked |
| `accent-yellow` | `#eab308` | Warning |
| `accent-purple` | `#8b5cf6` | Special indicators |
| `border` | `#2a2f3e` | Default borders |

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_DEV_SERVER_URL` | — | Set by dev script, tells Electron to load the Vite dev server |
| `COPILOT_NODE_PATH` | Auto-detected | Path to Node 22+ binary for the Copilot worker |
