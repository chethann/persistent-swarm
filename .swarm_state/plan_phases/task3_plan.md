# Task Plan — TASK-003

| Field | Value |
|-------|-------|
| **Task ID** | TASK-003 |
| **Title** | SQLite database + local cache for offline board state |
| **Status** | approved |
| **Depends On** | TASK-001 |
| **Complexity** | medium |
| **Group** | 2 |

---

## Objective

Implement local SQLite database with tables for board columns, cards, and queued moves. Provide DAO interfaces for CRUD and a sync-queue table for offline card moves.

## Context

Offline support is a PRD requirement. When the user drags a card while offline, the move is queued locally and synced when connectivity returns.

## Scope

| In Scope | Out of Scope |
|----------|-------------|
| SQLite schema (columns, cards, queued_moves) | Activity feed caching |
| DAO interfaces and implementations | Repository interfaces (TASK-004) |
| Migration strategy v1 | Sync engine logic |

## What Needs to Happen

1. Define database schema with 3 tables
2. Implement DAOs with insert, update, delete, query methods
3. Create migration from version 0 → 1
4. Write integration tests against in-memory DB

## Acceptance Criteria

- [ ] 3 tables created: `board_columns`, `task_cards`, `queued_moves`
- [ ] DAO methods cover all required operations
- [ ] Migration runs cleanly on fresh install
- [ ] Integration tests pass

## Dependencies & Inputs

- TASK-001 (modules exist)
- Domain model shapes from PRD

## Outputs

- `dashboard-data/local/DashboardDatabase.kt`
- `dashboard-data/local/dao/*.kt`
- Integration test files
