# Task Plan — TASK-001

| Field | Value |
|-------|-------|
| **Task ID** | TASK-001 |
| **Title** | Scaffold dashboard feature modules + build config |
| **Status** | approved |
| **Depends On** | — |
| **Complexity** | small |
| **Group** | 1 |

---

## Objective

Create the multi-module directory structure for `dashboard-core`, `dashboard-data`, and `dashboard-ui`. Wire build config so all three modules compile and link.

## Context

This is the foundation task — every subsequent task depends on these modules existing. Keep module boundaries clean: `core` has no platform dependencies, `data` depends on `core`, `ui` depends on `core` and `data`.

## Scope

| In Scope | Out of Scope |
|----------|-------------|
| Module directories + build files | Business logic |
| Empty marker interfaces in `core` | Actual repository implementations |
| Build dependency graph | UI screens |

## What Needs to Happen

1. Create `dashboard-core` module with build config
2. Create `dashboard-data` module depending on `core`
3. Create `dashboard-ui` module depending on `core` and `data`
4. Add placeholder `README.md` in each module
5. Ensure clean build across all modules

## Acceptance Criteria

- [ ] Three modules exist and compile
- [ ] Dependency graph: `ui → data → core`
- [ ] No circular dependencies
- [ ] CI build passes

## Dependencies & Inputs

- Project root build configuration
- Existing design system module (for UI module dependency)

## Outputs

- `dashboard-core/` with build config
- `dashboard-data/` with build config
- `dashboard-ui/` with build config
