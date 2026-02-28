# Task Plan — TASK-010

| Field | Value |
|-------|-------|
| **Task ID** | TASK-010 |
| **Title** | DashboardShellScreen + navigation graph + deep links |
| **Status** | pending |
| **Depends On** | TASK-007, TASK-008, TASK-009 |
| **Complexity** | medium |
| **Group** | 4 |

---

## Objective

Build the dashboard shell with tab bar navigation, wire the navigation graph connecting all screens, and register deep link handlers.

## Context

Final assembly task. All individual screens must be complete. Shell provides the tab bar (Board, Activity, Settings) and hosts the nav controller.

## Scope

| In Scope | Out of Scope |
|----------|-------------|
| DashboardShellScreen (Figma: DashboardShell) | Individual screen logic |
| Tab bar with 3 tabs | Data layer changes |
| Navigation graph | New screens |
| Deep link registration | Backend changes |

## What Needs to Happen

1. Create `DashboardShellScreen` with bottom tab bar
2. Define navigation graph with all screen destinations
3. Wire tab selection to navigation
4. Register deep link handlers for 3 routes
5. Integration test: navigate between all tabs
6. Integration test: deep links resolve correctly

## Acceptance Criteria

- [ ] Shell renders with 3 tabs (Board, Activity, Settings)
- [ ] Tab selection navigates to correct screen
- [ ] Back navigation works correctly within tab stacks
- [ ] Deep link `myapp://dashboard/board` opens Board tab
- [ ] Deep link `myapp://dashboard/activity` opens Activity tab
- [ ] Deep link `myapp://dashboard/settings` opens Settings tab
- [ ] Integration tests pass

## Dependencies & Inputs

- TASK-007 (KanbanBoardScreen)
- TASK-008 (ActivityFeedScreen)
- TASK-009 (SettingsScreen)
- Figma: DashboardShell frame

## Outputs

- `dashboard-ui/shell/DashboardShellScreen.kt`
- `dashboard-ui/navigation/DashboardNavGraph.kt`
- `dashboard-ui/navigation/DeepLinkHandler.kt`
- Integration test files
