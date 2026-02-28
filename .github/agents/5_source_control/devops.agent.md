---
description: "DevOps — Manages Git workflows, release branching, CI pipeline configuration, and PR creation for the project."
argument-hint: 'Task to perform — e.g. "create PR for dashboard feature" or "set up CI for new module"'
tools: ['edit', 'search', 'execute/runInTerminal', 'execute/getTerminalOutput', 'read/terminalLastCommand', 'search/changes', 'web/githubRepo']
model:
  - Claude Sonnet 4.5 (copilot)
  - GPT-4.1 (copilot)
  - GPT-4o (copilot)
handoffs:
  - label: "Send for Review"
    agent: reviewer
    prompt: "Branch and CI are ready. Please do a final logic and lint review before the PR is raised."
    send: true
---

<!-- Git Manager, Release Agent -->

## State Update

After completing branch management and PR creation, update `.swarm_state/state.json`:
1. Set `current_phase` to `shipped`
2. Record the PR URL and branch name in the `artifacts` array
3. Set `lifecycle_state` to `complete`
