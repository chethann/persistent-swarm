# Task Plan — TASK-004

| Field | Value |
|-------|-------|
| **Task ID** | TASK-004 |
| **Title** | IBoardRepository + BoardRepository (Kanban board data) |
| **Status** | approved |
| **Depends On** | TASK-002, TASK-003 |
| **Complexity** | large |
| **Group** | 3 |

---

## Objective

Implement the board repository — combines REST API calls, WebSocket events, and local SQLite cache into a single reactive data source for the Kanban board.

## Context

This is the most complex data layer component. It must handle optimistic card moves, WebSocket-driven remote updates, offline queuing, and conflict resolution (last-write-wins).

## Scope

| In Scope | Out of Scope |
|----------|-------------|
| `IBoardRepository` interface in `core` | ViewModel logic |
| `BoardRepository` implementation in `data` | UI rendering |
| WebSocket client for board events | Notification preferences |
| Optimistic move + rollback logic | Activity feed data |

## What Needs to Happen

1. Define `IBoardRepository` in `dashboard-core`
2. Implement REST API service for board endpoints
3. Implement WebSocket client with reconnection
4. Wire local cache as single source of truth
5. Implement optimistic card move with server confirmation/rollback
6. Unit tests for repository logic with mocked API + DB

## Acceptance Criteria

- [ ] `getBoard()` returns Flow of board state from local cache
- [ ] `moveCard()` optimistically updates local, sends to server, rolls back on failure
- [ ] WebSocket events merge into local state
- [ ] Offline moves queued and synced on reconnect
- [ ] Unit tests cover happy path + failure + offline scenarios

## Dependencies & Inputs

- TASK-002 (models + DTOs + mappers)
- TASK-003 (local database + DAOs)
- `api_contract.md` (REST + WebSocket specs)

## Outputs

- `dashboard-core/repository/IBoardRepository.kt`
- `dashboard-data/repository/BoardRepository.kt`
- `dashboard-data/api/BoardApiService.kt`
- `dashboard-data/websocket/BoardWebSocketClient.kt`
- Unit test files
