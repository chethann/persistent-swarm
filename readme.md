# Beyond Vibe Coding: A Persistent Swarm Architecture for Multi-Developer AI Projects

> Agentic coding sessions are powerful — until your context disappears, your teammate starts a parallel session, or your feature spans three weeks. Here's an architecture that fixes all three.

---

## The Problem With Today's AI Coding Sessions

We've all experienced the magic. You open GitHub Copilot's agent mode (or Claude Code, Cursor, OpenCode — pick your tool), describe a feature, and watch code materialise. For a greenfield module or a one-sitting task, it's extraordinary.

But production software rarely fits in one sitting.

Consider a real scenario: a mobile team of four developers building a "Team Dashboard" feature — a management dashboard backed by multiple API endpoints, design tokens from Figma, and a conversational AI interface. The feature will take weeks, not hours. Requirements will revise mid-flight. Different developers will own different slices of the implementation.

Here is where the standard agentic session model breaks down in three fundamental ways:

**1. Context Amnesia.** Close the chat, reset the session, or switch machines — and the agent forgets everything. It doesn't know which tasks were completed, what architecture decisions were made, or where to resume. Every new session starts from zero.

**2. Single-Developer Ceiling.** Agentic sessions are inherently solo. Developer A's agent has no awareness of Developer B's agent. There is no shared context, no shared progress tracking, and no way to coordinate without manual hand-off documents that immediately go stale.

**3. No Lifecycle Awareness.** A feature isn't just "write some code." It flows through requirement analysis, architecture, implementation, testing, and review. Today's agents treat each interaction as an isolated question-answer exchange, with no notion of a feature lifecycle — no phases, no dependencies, no checkpoints.

These aren't edge cases. They're the default reality for any team working on non-trivial software. The "vibe coding" model — where you sit with an AI and riff until the code works — simply cannot scale to multi-week, multi-developer projects.

---

## The Architecture: A Swarm With Persistent, Shareable State

The core idea is straightforward: **give the agent swarm a memory that lives outside the chat session, in the repository itself.**

Instead of relying on ephemeral conversation context, the swarm writes its state — what's been done, what's in progress, what's blocked, what comes next — to structured files in the repository. These files become the swarm's brain. They survive session resets, move across machines via Git, and are human-readable for inspection and override.

This is built on three pillars:

### Pillar 1: A Hierarchical Swarm With a Leader

Rather than a single monolithic agent, the system uses a hierarchy of specialised sub-agents coordinated by a central **orchestrator** (the "leader"). Each sub-agent is an expert in one domain:

```
                    ┌────────────────┐
                    │   Orchestrator │
                    │    (Leader)    │
                    └───────┬────────┘
                            │
          ┌─────────────────┼────────────────┐
          │                 │                │
    ┌─────┴─────┐     ┌─────┴─────┐     ┌────┴─────┐
    │ Req Phase │     │Plan Phase │     │Exec Phase│
    │           │     │           │     │          │
    │• PRD      │     │• Architect│     │• Impl    │
    │  Analyst  │     │• LLD      │     │  Coord   │
    │• Audit    │     │• Impact   │     │• Tests   │
    │  Expert   │     │  Analyzer │     │• Review  │
    └───────────┘     └───────────┘     └──────────┘
```

The orchestrator **never implements code** itself. It plans, delegates, and tracks. Each sub-agent receives a focused prompt containing only the context relevant to its scope — not the entire project state. This separation is critical: it keeps agent context windows clean and avoids overwhelming a sub-agent with irrelevant information.

The dispatch protocol is simple:
1. The orchestrator reads the current state to determine the next task.
2. It identifies which sub-agent owns that task.
3. It constructs a scoped prompt with the task plan, relevant state fields, and expected deliverables.
4. The sub-agent executes, returns a summary.
5. The orchestrator updates the persistent state with the result.

### Pillar 2: File-System as Persistent Memory

This is the key architectural choice. The swarm's entire memory lives in a dedicated directory within the repository (let's call it the **state directory**). It contains:

| Artifact | Format | Purpose |
|----------|--------|---------|
| **State manifest** | JSON | Machine-readable brain — feature name, lifecycle state, all task statuses, resume pointer, revision history |
| **Master plan** | Markdown | Human-readable roadmap — the full task checklist with IDs, dependencies, and progress |
| **Phase plans** | Markdown | Detailed plan for each task — architecture decisions, file placements, function signatures |
| **Execution log** | JSON | Append-only audit trail of every agent action |
| **Requirement docs** | Markdown | Structured requirements extracted from PRDs, Figma, and API contracts |

The **state manifest** is the most important file. It encodes:

```
Feature lifecycle:  ingestion → analysis → planning → execution → governance
Current state:      planning
Resume pointer:     TASK-007 (the next task to pick up)
Task graph:         TASK-001: done, TASK-002: done, ..., TASK-007: pending
Revision tracking:  Current revision 2, baseline revision 1
```

#### The Session Init Protocol

Every time a new session begins — whether it's a fresh VS Code window, a different machine, or a different developer — the orchestrator's **first mandatory action** is:

1. Read the state manifest.
2. Parse the lifecycle state, the resume pointer, and all task statuses.
3. Present a status line: *"Restored state: Team Dashboard | State: planning | Resume: TASK-007 | Tasks: 6 done, 1 in-progress, 8 pending"*
4. Then respond to whatever the user actually asked.

No state manifest? The orchestrator knows this is a fresh workspace and offers to initialise one. This protocol means **the agent never operates on stale or missing context**, regardless of how many times the session has been reset.

#### Why Files? Why Not a Database?

Three reasons:

1. **Git-native.** Files in the repo are versioned, diffable, and mergeable. You can review agent state changes in a PR just like code changes.
2. **Human-readable.** A developer can open the state manifest or master plan and immediately understand where the feature stands — no tooling required.
3. **Zero infrastructure.** No servers, no databases, no SaaS subscriptions. Just files in a directory.

### Pillar 3: Feature Lifecycle as a State Machine

Features don't just "get coded." They progress through explicit phases:

```
ingestion → analysis → planning → execution → governance
```

Each phase has defined entry/exit criteria and specific sub-agents responsible for it:

| Phase | What Happens | Key Agents |
|-------|-------------|------------|
| **Ingestion** | Parse PRD, extract structured requirements, identify gaps against design and API contracts | PRD Analyst, Audit Expert |
| **Analysis** | Cross-validate requirements against Figma designs and API schemas, produce a consolidated technical requirement | Audit Expert |
| **Planning** | Generate high-level design, break it into tasks with dependencies, produce low-level designs for each task | Architect, LLD, Impact Analyzer |
| **Execution** | Implement tasks in dependency order — domain logic, then UI, then platform integrations | Implementation Coordinator → Domain, UI, Platform sub-agents |
| **Governance** | Run tests, lint, review code, create PR | Test Writers, Reviewer, DevOps |

The orchestrator advances the lifecycle state **only** when all tasks for the current phase are complete. Tasks have explicit dependencies — a task cannot start until everything in its `depends_on` list is done. If a task is blocked, it's marked as such with a description of the blocker, and the orchestrator surfaces it immediately.

This structure means the swarm doesn't just write code — it manages the full software delivery pipeline for a feature, from initial requirements through to a governed pull request.

---

> ## ⚠️ Implementation Notes
>
> **This is a sample, not a production system.** The agent definitions, state structures, and desktop app demonstrate the persistent swarm architecture pattern and are provided as a reference for teams exploring multi-agent coordination. Expect rough edges — in some cases, agent implementations have been stripped down from their original form and some context may have been lost in the process. Take the idea; treat the implementation as a starting point, not a finished product.
>
> ---
>
> **LLD is a mandatory gate before any implementation.** The `impl_orchestrator` enforces this explicitly: for every task, it invokes the `lld` agent to produce a Low-Level Design and requires explicit user approval before dispatching any coding agent. The `domain`, `ui`, and `platform_expert` agents all receive the approved LLD as their primary input — without it, agents make architectural decisions in isolation and the contract handoff chain breaks. When adapting this pattern, treat LLD generation as non-negotiable, not optional boilerplate.
>
> ---
>
> **Agent file placement.** In this repo the agent files are organised into numbered subdirectories (`.github/agents/1_requirements_analysis/`, `2_planning/`, `3_implementation/`, etc.) purely for readability. GitHub Copilot's agent mode discovers agents from `.github/agents/` — when using this in a real project, place your agent files according to your tooling's discovery rules and folder conventions.


## Handling Requirement Changes: Delta-Only Revisions

Requirements change. This is non-negotiable in real projects. The architecture handles it with a **delta-only revision protocol**:

1. **Snapshot.** The current state — manifest, master plan, all phase plans — is archived under a revision ID.
2. **Impact analysis.** The orchestrator compares the revision summary against existing tasks and classifies each one:
   - **Unchanged** completed tasks stay `done` — no rework.
   - **Impacted** tasks are `reopened` with a documented reason.
   - **Obsolete** tasks are marked `superseded`.
3. **Delta planning.** Only impacted tasks get new or updated plans. Unaffected work is preserved entirely.
4. **Resume.** The resume pointer is set to the first impacted task, and the lifecycle returns to `analysis`.

This means a PRD revision on Day 12 of a three-week feature doesn't blow up two weeks of completed work. The orchestrator preserves everything unaffected and surgically replans only what changed. The full revision history is retained, so you can always trace what changed and why.

---

## Multi-Developer Collaboration: State as Code

This is where the file-based approach pays its biggest dividend.

Because the swarm state lives in the repository, **it flows through Git just like source code.** The workflow for a multi-developer team looks like this:

### The Workflow

1. **The team initialises a feature.** The orchestrator creates the state directory with the manifest, master plan, and phase plans. This is committed to a feature branch.

2. **Developer A starts an agentic session.** Their orchestrator reads the state manifest, picks up at the resume pointer, delegates to a sub-agent, and completes a task. The state manifest and execution log are updated. Developer A commits the state changes alongside their code changes.

3. **Developer B, working on a different task in the same feature**, pulls the latest state, starts their own session. Their orchestrator reads the updated manifest, sees Developer A's completed tasks, and picks up their own assigned work.

4. **State changes are reviewed like code.** When Developer A opens a PR, the diff includes both source code changes and state manifest updates. Reviewers can see exactly what the agent did, what it completed, and what decisions it made.

5. **Merges are handled by Git.** If two developers update different tasks in the state manifest, Git merges them cleanly. If there's a conflict (two agents modified the same task), it's resolved like any merge conflict — manually, with full visibility.

```
Developer A                    Developer B
    │                              │
    ├─ pull latest state           ├─ pull latest state
    ├─ start session               ├─ start session
    ├─ orchestrator reads state    ├─ orchestrator reads state
    ├─ works on TASK-007           ├─ works on TASK-009
    ├─ updates state manifest      ├─ updates state manifest
    ├─ commits code + state        ├─ commits code + state
    ├─ pushes                      ├─ pushes
    │                              │
    └──────── merge via Git ───────┘
```

This is remarkably simple. There's no real-time sync protocol, no message queues, and no shared server. It uses the tool every developer already has — Git — as the coordination layer.

---

## Breaking the Command Hierarchy

In most swarm architectures, all instructions flow top-down: the leader dispatches work, sub-agents execute, results flow back up. But real development isn't that rigid.

Sometimes a developer needs to intervene directly. Maybe the architect agent produced a design that won't work with an existing library constraint the agent doesn't know about. Maybe a sub-agent's test plan needs a manual correction. The developer needs to act on a sub-agent's domain directly, bypassing the orchestrator entirely.

This architecture explicitly supports **hierarchy-breaking interventions**:

1. A developer directly invokes a sub-agent (e.g., the LLD agent) with a corrective instruction.
2. The sub-agent executes the instruction and **updates the shared state manifest** — modifying its task status, writing a result log, appending to the execution log.
3. The next time the orchestrator reads the state (at its next session init or on a manual `/refresh`), it sees the update and incorporates it.

The key insight: **cohesion is maintained not by enforcing a strict command chain, but by requiring all agents to write to the shared state.** It doesn't matter who told the sub-agent to act — the orchestrator, or a developer directly. As long as the state manifest is updated, the swarm stays coherent.

This makes the system pragmatic. Developers aren't locked out of the process. They can step in, correct course, and step back — and the swarm adapts without losing track.

---

## Visualising the Swarm State

The file-based state is human-readable by design — you can always open the JSON or Markdown and understand what's happening. But as feature complexity grows, reading raw state files becomes impractical. When the orchestrator generates a plan with 20+ tasks across multiple phases, each with dependency chains, blockers, and parallel execution paths, a flat task list in JSON stops being useful. You need to *see* the structure.

To assist with this, a lightweight desktop companion app (built with Electron + React) reads the state directory and renders it visually:

**Task dependency graph** — An interactive DAG where each node is a task, colour-coded by status. Edges represent `depends_on` relationships. This makes it immediately obvious which tasks can run in parallel, where the critical path is, and what's blocking progress.

![Task flow visualization showing dependency graph derived from the state](images/a_flow_visualization_from_ui_analysis.png)

**Plan detail viewer** — Click any task node to inspect its full plan — architecture decisions, file placements, function signatures — rendered from the Markdown phase plan files.

![A planned phase expanded with implementation details](images/a_planned_phase_with_impl_details.png)

**State file browser** — A directory-tree explorer for the full state directory, including revision snapshots. Active files are editable; revision snapshots are read-only.

![Browsing state files within the desktop app](images/state_files_browser.png)

**Overview dashboard** — Feature lifecycle state, task progress summary, and execution timeline at a glance.

![Overview of the swarm state dashboard](images/overview.png)

The app also integrates with VS Code — you can launch Copilot Chat with a task-scoped prompt directly from a task node, or trigger status transitions (pending → in-progress → in-review → approved) without touching the JSON by hand.

![Launching a task in VS Code directly from the visualization](images/launch_in_vscode.png)

This isn't a required component of the architecture. The swarm operates entirely through files and agent definitions — the visualization is an assistive layer that makes complex plans easier to review, parallel execution paths easier to spot, and the overall feature state easier to communicate across a team. It's especially valuable during planning reviews, where a visual dependency graph is far more legible than a 400-line JSON file.

Taken further, a tool like this could evolve into a full **feature management interface** — not just visualising state, but driving it: assigning tasks to developers, triggering agent runs, managing revisions, and tracking progress across multiple features. The state layer already supports this; it's a matter of building the UI on top.

---

## Limitations and What Comes Next

This architecture is intentionally simple. It works with zero additional infrastructure — just files, Git, and agent definitions. But that simplicity introduces tradeoffs.

### State Leakage

In the current design, sub-agents can access the full state directory. While the orchestrator is instructed to pass only scoped context, a sub-agent running in a chat session might still read files beyond its scope. This means a sub-agent working on a UI task could inadvertently be influenced by backend architecture decisions it shouldn't need to know about. There's no hard isolation boundary — it's enforced by convention, not by infrastructure.

### No Real-Time Coordination

Because state is synced via Git commits and pulls, there's an inherent delay. Developer A completes a task and commits, but Developer B won't see the update until they pull. For tightly coupled tasks, this can lead to stale-state conflicts.

### The Server-Based Alternative

A natural evolution is to replace the file-based state directory with a **central state server**:

- The state manifest lives on a server, not in the repo.
- Sub-agents read and write state via API calls instead of file operations.
- Updates are visible in real time across all developer sessions and terminals.
- Hard isolation boundaries can be enforced — a sub-agent's API token only grants access to its scoped slice of the state.

This is a more robust architecture. It eliminates state leakage, enables real-time coordination, and supports much larger swarms. But it also introduces infrastructure complexity — a server to host, an API to build, authentication to manage. It's not for every team or every use case.

**The file-based approach described in this post is the pragmatic starting point.** It works today, with tools that already exist, and it solves the three core problems — session amnesia, single-developer ceilings, and missing lifecycle awareness — without requiring any new infrastructure. When the team outgrows it, the server-based evolution is a natural next step.

---

## Putting It All Together

Here's the architecture summarised:

```
┌─────────────────────────────────────────────────────┐
│                   Repository                        │
│                                                     │
│  ┌──────────────┐    ┌──────────────────────────┐   │
│  │  Source Code │    │   State Directory        │   │
│  │              │    │                          │   │
│  │  src/        │    │  state.json   (brain)    │   │
│  │  tests/      │    │  master_plan  (roadmap)  │   │
│  │  ...         │    │  phase_plans/ (details)  │   │
│  │              │    │  exec_log    (audit)     │   │
│  └──────────────┘    └──────────────────────────┘   │
│                                                     │
│  ┌──────────────────────────────────────────────┐   │
│  │           Agent Definitions                  │   │
│  │                                              │   │
│  │  orchestrator   ──→  prd_analyst             │   │
│  │  (leader)       ──→  architect               │   │
│  │                 ──→  impl_coordinator        │   │
│  │                 ──→  test_writers            │   │
│  │                 ──→  reviewer                │   │
│  │                 ──→  devops                  │   │
│  └──────────────────────────────────────────────┘   │
│                                                     │
│         Versioned, diffable, mergeable              │
│         via standard Git workflows                  │
└─────────────────────────────────────────────────────┘
```

**Session reset?** The orchestrator reads the state manifest and resumes exactly where it left off.

**New developer?** They pull the repo, start a session, and the orchestrator immediately knows the full feature status.

**Requirements changed?** The revision protocol snapshots the current state, computes a delta, and surgically replans only what's impacted.

**Developer needs to override an agent?** They invoke the sub-agent directly, it updates the shared state, and the orchestrator picks it up on the next refresh.

This is not a theoretical architecture. The agent definitions and state structures referenced throughout this post are in active use as a working sample. The implementation is specific to GitHub Copilot's agent mode (using `.github/agents/` definitions and the tools it exposes), but the pattern — a leader-subordinate swarm writing to a persistent, versionable state layer — is portable to any agentic coding platform that supports tool use and sub-agent dispatch.

The agentic coding session doesn't have to be an ephemeral, single-player experience. With a persistent state layer and a structured swarm, it becomes a durable, multi-developer workflow that scales with your team and your feature's complexity.

---

*The implementation described here uses GitHub Copilot's agent mode, but the architecture applies equally to Claude Code, Cursor, OpenCode, or any platform that supports multi-agent orchestration with tool access. The core requirement is simple: agents that can read and write files.*