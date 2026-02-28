---
description: "Reviewer — Audits implementation for logic correctness, lint compliance, convention adherence, and test coverage gaps."
argument-hint: 'What to review — e.g. "data layer for dashboard" or "all changes in the current feature branch"'
tools: ['search', 'search/usages', 'read/problems', 'search/changes']
model:
  - Claude Sonnet 4.5 (copilot)
  - GPT-4.1 (copilot)
  - GPT-4o (copilot)
handoffs:
  - label: "Fix Issues — Data Layer"
    agent: domain
    prompt: "Review complete. Please address the data layer issues flagged in the review."
    send: true
  - label: "Fix Issues — UI Layer"
    agent: ui
    prompt: "Review complete. Please address the UI layer issues flagged in the review."
    send: true
  - label: "Raise PR"
    agent: devops
    prompt: "Review passed. Please create the pull request."
    send: true
---

<!-- Logic Auditor, Lint Agent -->

## State Update

After completing the review, update `.swarm_state/state.json`:
1. Set `current_phase` to `review_complete`
2. Record the review verdict (`passed` or `changes_requested`) in `review_status`
3. If passed: set `pending_approval` to `code_review` for the final gate
4. If changes requested: list the flagged issues in `review_findings` so the dispatched fix agents have context
