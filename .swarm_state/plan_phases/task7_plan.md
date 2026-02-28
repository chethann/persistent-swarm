# Task Plan — TASK-007

| Field | Value |
|-------|-------|
| **Task ID** | TASK-007 |
| **Title** | KanbanBoardViewModel + KanbanBoardScreen + drag-drop |
| **Status** | pending |
| **Depends On** | TASK-004, TASK-006 |
| **Complexity** | large |
| **Group** | 4 |

---

## Objective

Build the Kanban board UI — columns with draggable cards, filter bar, and card detail bottom sheet. ViewModel handles board state, card moves, and filter logic.

## Context

Most complex UI screen. Drag-and-drop must work smoothly across columns. Optimistic UI means the card moves immediately — if server rejects, it snaps back.

## Scope

| In Scope | Out of Scope |
|----------|-------------|
| KanbanBoardScreen (Figma: KanbanBoard) | Activity feed screen |
| KanbanBoardFiltered state | Settings screen |
| TaskCardDetail bottom sheet | Navigation shell |
| KanbanBoardViewModel | Data layer changes |

## What Needs to Happen

1. Create `KanbanBoardViewModel` with board state + filter + move actions
2. Implement `KanbanBoardScreen` matching Figma frame
3. Implement drag-and-drop between columns
4. Implement filter bar with status/assignee toggles
5. Implement `TaskCardDetail` bottom sheet
6. Wire to `IBoardRepository` via DI
7. Unit tests for ViewModel state transitions

## Acceptance Criteria

- [ ] Board renders columns and cards from repository
- [ ] Drag-and-drop moves card between columns with animation
- [ ] Filter bar shows/hides cards by status and assignee
- [ ] Card tap opens detail bottom sheet
- [ ] Optimistic move shows immediately, rolls back on error
- [ ] Loading and error states handled
- [ ] ViewModel unit tests pass

## Dependencies & Inputs

- TASK-004 (`IBoardRepository`)
- TASK-006 (DI wiring)
- Figma: KanbanBoard, KanbanBoardFiltered, TaskCardDetail frames

## Outputs

- `dashboard-ui/board/KanbanBoardViewModel.kt`
- `dashboard-ui/board/KanbanBoardScreen.kt`
- `dashboard-ui/board/TaskCardDetailSheet.kt`
- `dashboard-ui/board/components/*.kt`
- Unit test files
