# API Contract — Team Dashboard

> Version 1.0 | Base URL: `https://api.company.com/v1`

## Endpoints

### 1. GET /boards/{boardId}/columns

Returns all columns and their task cards for a board.

**Response:**
```json
{
  "boardId": "board-123",
  "columns": [
    {
      "id": "col-1",
      "name": "To Do",
      "order": 0,
      "cards": [
        {
          "id": "card-501",
          "title": "Implement login flow",
          "assignee": { "id": "user-1", "name": "Alex", "avatarUrl": "/avatars/alex.png" },
          "priority": "high",
          "dueDate": "2026-03-01",
          "createdAt": "2026-02-15T09:00:00Z"
        }
      ]
    }
  ]
}
```

### 2. PATCH /boards/{boardId}/cards/{cardId}/move

Moves a card to a different column and position.

**Request:**
```json
{
  "targetColumnId": "col-2",
  "position": 0
}
```

**Response:** `200 OK` with updated card object.

### 3. GET /teams/{teamId}/activity

Returns paginated activity feed for a team.

**Query params:** `page` (int), `pageSize` (int, default 20)

**Response:**
```json
{
  "items": [
    {
      "id": "evt-1001",
      "actor": { "id": "user-1", "name": "Alex", "avatarUrl": "/avatars/alex.png" },
      "action": "moved",
      "target": { "type": "card", "id": "card-501", "title": "Implement login flow" },
      "fromColumn": "To Do",
      "toColumn": "In Progress",
      "timestamp": "2026-02-25T14:30:00Z"
    }
  ],
  "page": 1,
  "totalPages": 5
}
```

### 4. GET /teams/{teamId}/stats

Returns per-member performance stats.

**Query params:** `period` (enum: `sprint`, `7d`, `30d`)

**Response:**
```json
{
  "period": "sprint",
  "members": [
    {
      "id": "user-1",
      "name": "Alex",
      "tasksCompleted": 12,
      "avgCycleTimeDays": 1.8,
      "currentWorkload": 4,
      "trend": [2, 3, 1, 4, 2]
    }
  ]
}
```

### 5. PUT /users/{userId}/notification-preferences

Updates notification preferences for the authenticated user.

**Request:**
```json
{
  "taskAssignments": true,
  "statusChanges": true,
  "mentions": true,
  "dailyDigest": false
}
```

**Response:** `200 OK` with updated preferences object.

## WebSocket

### `wss://api.company.com/v1/boards/{boardId}/live`

Pushes real-time board events. Message types:
- `card_moved` — card changed column/position
- `card_created` — new card added
- `card_updated` — card fields modified
- `card_deleted` — card removed

Each message includes the full card object and the actor who made the change.
