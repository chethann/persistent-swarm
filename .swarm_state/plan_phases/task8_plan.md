# Task Plan — TASK-008

| Field | Value |
|-------|-------|
| **Task ID** | TASK-008 |
| **Title** | ActivityFeedViewModel + ActivityFeedScreen + TeamStats |
| **Status** | pending |
| **Depends On** | TASK-005, TASK-006 |
| **Complexity** | medium |
| **Group** | 4 |

---

## Objective

Build the activity feed screen with infinite scroll and the team stats section with period selector and sparkline charts.

## Context

Feed uses cursor-based pagination. Stats section is accessible from the feed tab header. Both share the same ViewModel.

## Scope

| In Scope | Out of Scope |
|----------|-------------|
| ActivityFeedScreen (Figma: ActivityFeed, ActivityFeedEmpty) | Kanban board |
| TeamStats section (Figma: TeamStats) | Settings |
| ActivityFeedViewModel | Navigation shell |
| Infinite scroll pagination | Data layer changes |

## What Needs to Happen

1. Create `ActivityFeedViewModel` with feed + stats state
2. Implement `ActivityFeedScreen` with lazy list and pagination
3. Implement empty state matching Figma
4. Implement `TeamStatsSection` with period selector + sparkline
5. Wire to `IActivityRepository` via DI
6. Unit tests for pagination and stats loading

## Acceptance Criteria

- [ ] Feed renders paginated activity items
- [ ] Infinite scroll loads next page automatically
- [ ] Pull-to-refresh resets to first page
- [ ] Empty state shown when no items
- [ ] Stats section shows metrics with sparkline
- [ ] Period selector changes re-fetch stats
- [ ] ViewModel unit tests pass

## Dependencies & Inputs

- TASK-005 (`IActivityRepository`)
- TASK-006 (DI wiring)
- Figma: ActivityFeed, ActivityFeedEmpty, TeamStats frames

## Outputs

- `dashboard-ui/activity/ActivityFeedViewModel.kt`
- `dashboard-ui/activity/ActivityFeedScreen.kt`
- `dashboard-ui/activity/TeamStatsSection.kt`
- `dashboard-ui/activity/components/*.kt`
- Unit test files
