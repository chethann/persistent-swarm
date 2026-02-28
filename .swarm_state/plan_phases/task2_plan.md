# Task Plan — TASK-002

| Field | Value |
|-------|-------|
| **Task ID** | TASK-002 |
| **Title** | Define domain models + network DTOs for all flows |
| **Status** | approved |
| **Depends On** | TASK-001 |
| **Complexity** | medium |
| **Group** | 2 |

---

## Objective

Define all domain models in `dashboard-core` and network DTOs in `dashboard-data` for Kanban, Activity, Stats, and Notification flows.

## Context

Models are shared across all repositories and ViewModels. DTOs map 1:1 with API contract. Domain models are decoupled from network shape.

## Scope

| In Scope | Out of Scope |
|----------|-------------|
| Domain: BoardColumn, TaskCard, ActivityItem, TeamStat, NotificationPreference | Use case logic |
| DTOs: matching API response shapes | Repository implementations |
| Mapper functions DTO ↔ Domain | UI state classes |

## What Needs to Happen

1. Create domain models in `dashboard-core/models/`
2. Create network DTOs in `dashboard-data/dto/`
3. Create mapper extensions/functions
4. Unit tests for mapper round-trip correctness

## Acceptance Criteria

- [ ] All 5 domain model classes defined
- [ ] All DTO classes matching api_contract.md response shapes
- [ ] Mappers cover all fields with no data loss
- [ ] Unit tests pass for all mappers

## Dependencies & Inputs

- TASK-001 (modules exist)
- `api_contract.md` (response schemas)
- `prd.md` (domain definitions)

## Outputs

- `dashboard-core/models/*.kt`
- `dashboard-data/dto/*.kt`
- `dashboard-data/mappers/*.kt`
- Unit test files
