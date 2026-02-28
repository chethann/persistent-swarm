# Task Plan — TASK-005

| Field | Value |
|-------|-------|
| **Task ID** | TASK-005 |
| **Title** | IActivityRepository + ActivityRepository (feed + stats) |
| **Status** | in_progress |
| **Depends On** | TASK-002 |
| **Complexity** | medium |
| **Group** | 3 |

---

## Objective

Implement the activity repository — provides paginated activity feed and team stats from REST API.

## Context

Simpler than board repo — no WebSocket, no offline cache. Cursor-based pagination for feed, period-based query for stats.

## Scope

| In Scope | Out of Scope |
|----------|-------------|
| `IActivityRepository` interface in `core` | Offline caching |
| `ActivityRepository` implementation in `data` | WebSocket events |
| Paginated feed fetch | Board data |
| Stats fetch with period param | Notification preferences |

## What Needs to Happen

1. Define `IActivityRepository` in `dashboard-core`
2. Implement activity API service
3. Implement repository with pagination state management
4. Unit tests for pagination edge cases

## Acceptance Criteria

- [ ] `getActivityFeed(page)` returns paginated results
- [ ] `getTeamStats(period)` returns stats for given period
- [ ] Pagination handles empty pages gracefully
- [ ] Unit tests cover pagination + error handling

## Dependencies & Inputs

- TASK-002 (models + DTOs)
- `api_contract.md` (activity + stats endpoints)

## Outputs

- `dashboard-core/repository/IActivityRepository.kt`
- `dashboard-data/repository/ActivityRepository.kt`
- `dashboard-data/api/ActivityApiService.kt`
- Unit test files
