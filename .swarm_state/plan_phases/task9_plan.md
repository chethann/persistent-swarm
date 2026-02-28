# Task Plan — TASK-009

| Field | Value |
|-------|-------|
| **Task ID** | TASK-009 |
| **Title** | NotificationSettingsViewModel + SettingsScreen |
| **Status** | pending |
| **Depends On** | TASK-006 |
| **Complexity** | small |
| **Group** | 4 |

---

## Objective

Build the notification settings screen with toggle switches for each preference category and a save button.

## Context

Simple form screen. Preferences loaded from user profile, saved via PUT endpoint. Offline: queue save, sync later.

## Scope

| In Scope | Out of Scope |
|----------|-------------|
| SettingsScreen (Figma: SettingsScreen) | Board or feed UI |
| NotificationSettingsViewModel | Navigation shell |
| Toggle preference UI | Backend changes |
| Save with offline queue | Profile editing |

## What Needs to Happen

1. Create `NotificationSettingsViewModel` with preference state
2. Implement `SettingsScreen` matching Figma frame
3. Implement toggle switches for each category
4. Implement save button with loading state
5. Handle offline save queueing
6. Unit tests for ViewModel

## Acceptance Criteria

- [ ] Preferences loaded from user profile on screen open
- [ ] Toggle switches reflect current state
- [ ] Save button sends PUT request
- [ ] Success/error feedback shown
- [ ] Offline: save queued, synced on reconnect
- [ ] ViewModel unit tests pass

## Dependencies & Inputs

- TASK-006 (DI wiring)
- `api_contract.md` (PUT notification preferences)
- Figma: SettingsScreen frame

## Outputs

- `dashboard-ui/settings/NotificationSettingsViewModel.kt`
- `dashboard-ui/settings/SettingsScreen.kt`
- Unit test files
