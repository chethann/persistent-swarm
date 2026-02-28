# Task Plan — TASK-006

| Field | Value |
|-------|-------|
| **Task ID** | TASK-006 |
| **Title** | Dependency injection module wiring |
| **Status** | pending |
| **Depends On** | TASK-004, TASK-005 |
| **Complexity** | small |
| **Group** | 3 |

---

## Objective

Wire all repositories, API services, database, and WebSocket client into the DI graph so UI layer can inject them.

## Context

Final data-layer task before UI work begins. All concrete implementations from TASK-003/004/005 need to be bound to their interfaces.

## Scope

| In Scope | Out of Scope |
|----------|-------------|
| DI module definition | ViewModel bindings (done in UI tasks) |
| Singleton scoping for DB + WebSocket | New implementations |
| Factory scoping for repositories | Tests (each task has its own) |

## What Needs to Happen

1. Create `DashboardModule` DI definition
2. Bind `IBoardRepository` → `BoardRepository`
3. Bind `IActivityRepository` → `ActivityRepository`
4. Provide singleton `DashboardDatabase`, `BoardWebSocketClient`
5. Verify DI graph resolves without runtime errors

## Acceptance Criteria

- [ ] All interfaces bound to implementations
- [ ] Singleton vs factory scoping correct
- [ ] DI graph resolves cleanly in integration test
- [ ] No missing dependency errors at runtime

## Dependencies & Inputs

- TASK-004 (`BoardRepository` + `IBoardRepository`)
- TASK-005 (`ActivityRepository` + `IActivityRepository`)

## Outputs

- `dashboard-data/di/DashboardModule.kt`
- Integration test for DI resolution
