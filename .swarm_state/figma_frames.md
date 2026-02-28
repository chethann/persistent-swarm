# Figma Frames — Team Dashboard

> Extracted by `figma_agent` | Source: Figma section "Team Dashboard" | 2026-02-10

## Screens

### 1. KanbanBoard
- **node_id:** 3201:10001
- **description:** Main Kanban board view. Four columns (To Do, In Progress, Review, Done) displayed horizontally. Each column has a header with count badge and "+" button. Task cards show title, assignee avatar, priority color bar (red/orange/green), and due date. Bottom bar has three tabs: Board / Activity / Settings. Top bar shows team name, member avatars row, and search icon.

### 2. KanbanBoardFiltered
- **node_id:** 3201:10002
- **description:** Kanban board with active filter chip row below header. Selected assignee chip highlighted in primary color. Cards filtered to show only that member's tasks. Clear filter "×" button on chip.

### 3. TaskCardDetail
- **node_id:** 3201:10003
- **description:** Bottom sheet overlay on Kanban board. Shows full task details: title, description text, assignee dropdown, status dropdown, priority selector, due date picker, and comments thread. Close button top-right.

### 4. ActivityFeed
- **node_id:** 3201:10004
- **description:** Scrollable vertical timeline of team events. Each item: circular avatar on left, action text ("Alex moved 'API Integration' to Review"), relative timestamp ("2h ago"), and chevron link to task. Grouped by date headers ("Today", "Yesterday"). Pull-to-refresh spinner at top.

### 5. ActivityFeedEmpty
- **node_id:** 3201:10005
- **description:** Empty state for activity feed. Centered illustration of a clipboard, text "No activity yet", subtitle "Actions from your team will appear here".

### 6. TeamStats
- **node_id:** 3201:10006
- **description:** Grid of team member stat cards. Each card: member avatar, name, "12 tasks completed" metric, "1.8d avg cycle time" metric, small sparkline chart showing weekly trend. Period selector tabs at top: This Sprint / 7 Days / 30 Days.

### 7. SettingsScreen
- **node_id:** 3201:10007
- **description:** Notification preferences list. Four toggle rows: "Task Assignments", "Status Changes", "Mentions", "Daily Digest". Each has label, description subtitle, and toggle switch. Header "Notifications". Save button at bottom (disabled until changes made).

### 8. DashboardShell
- **node_id:** 3201:10008
- **description:** Navigation shell showing bottom tab bar with three items: Board (grid icon, selected), Activity (bell icon), Settings (gear icon). Active tab uses primary color fill. Content area placeholder above.

## Figma vs PRD Gap Report

| Gap | Type | Description |
|-----|------|-------------|
| Notification preferences screen | FIGMA_PARTIAL | Toggle list designed but no error/loading states shown |
| Empty states | FIGMA_MISSING | No empty state designs for Kanban board (no tasks) or team stats (no data) |
