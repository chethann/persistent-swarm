# Team Dashboard — PRD

## Overview

Build a real-time team dashboard feature that gives project managers and team leads a unified view of their team's work. The dashboard includes a Kanban board with drag-and-drop task management, an activity feed showing recent team actions, team member performance stats, and configurable notification preferences.

## Target Users

- Project managers overseeing 5-20 person teams
- Team leads tracking sprint progress
- Individual contributors checking their assigned tasks

## Flows

### Flow 1: Kanban Board
The primary view. Displays task cards organized in columns (To Do, In Progress, Review, Done). Users can drag cards between columns, filter by assignee, and search tasks. Board updates in real-time via WebSocket when other team members move cards.

### Flow 2: Activity Feed
A chronological feed of team actions: task status changes, comments, assignments, and completions. Supports infinite scroll pagination. Each entry shows the actor's avatar, action description, timestamp, and a link to the relevant task.

### Flow 3: Team Stats
Aggregated performance metrics per team member: tasks completed this sprint, average cycle time, current workload (assigned cards count), and a completion trend sparkline. Period selector (this sprint / last 7 days / last 30 days).

### Flow 4: Notification Settings
User-configurable notification preferences: toggle notifications for task assignments, status changes, mentions, and daily digest. Preferences sync to server and apply across all devices.

## Non-Functional Requirements

- Board must handle 500+ cards without scroll jank
- WebSocket reconnection with exponential backoff
- Offline mode: cache last-known board state, queue card moves for sync
- Activity feed loads in under 200ms for first page
