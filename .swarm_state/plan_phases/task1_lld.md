# Low-Level Design — TASK-001

> **Task:** Scaffold dashboard feature modules + build config  
> **Task ID:** TASK-001  
> **Created:** 2026-02-28  
> **Status:** Draft

---

## 1. Overview

This LLD defines the exact directory structure, build configuration files, and marker classes needed to scaffold three feature modules for the Team Dashboard: `dashboard-core`, `dashboard-data`, and `dashboard-ui`.

**Module Dependency Graph:**
```
dashboard-ui  ──→  dashboard-data  ──→  dashboard-core
                                    ──→  design-system (shared)
```

**Key Principles:**
- **Clean Architecture:** Core contains domain logic with zero platform dependencies
- **Single Responsibility:** Each module has a clear boundary
- **Build Isolation:** Each module can be compiled independently
- **Interface Segregation:** Core defines contracts, data/UI provide implementations

---

## 2. Directory Structure

### 2.1 Complete File Tree

```
app/
├── features/
│   └── dashboard/
│       ├── dashboard-core/
│       │   ├── build.gradle.kts
│       │   ├── README.md
│       │   └── src/
│       │       ├── main/
│       │       │   └── kotlin/
│       │       │       └── com/
│       │       │           └── myapp/
│       │       │               └── dashboard/
│       │       │                   └── core/
│       │       │                       ├── domain/
│       │       │                       │   └── model/
│       │       │                       │       └── .gitkeep
│       │       │                       ├── repository/
│       │       │                       │   └── .gitkeep
│       │       │                       └── usecase/
│       │       │                           └── .gitkeep
│       │       └── test/
│       │           └── kotlin/
│       │               └── com/
│       │                   └── myapp/
│       │                       └── dashboard/
│       │                           └── core/
│       │                               └── .gitkeep
│       ├── dashboard-data/
│       │   ├── build.gradle.kts
│       │   ├── README.md
│       │   └── src/
│       │       ├── main/
│       │       │   └── kotlin/
│       │       │       └── com/
│       │       │           └── myapp/
│       │       │               └── dashboard/
│       │       │                   └── data/
│       │       │                       ├── repository/
│       │       │                       │   └── .gitkeep
│       │       │                       ├── network/
│       │       │                       │   ├── api/
│       │       │                       │   │   └── .gitkeep
│       │       │                       │   ├── dto/
│       │       │                       │   │   └── .gitkeep
│       │       │                       │   └── websocket/
│       │       │                       │       └── .gitkeep
│       │       │                       ├── local/
│       │       │                       │   ├── db/
│       │       │                       │   │   └── .gitkeep
│       │       │                       │   └── dao/
│       │       │                       │       └── .gitkeep
│       │       │                       └── di/
│       │       │                           └── .gitkeep
│       │       └── test/
│       │           └── kotlin/
│       │               └── com/
│       │                   └── myapp/
│       │                       └── dashboard/
│       │                           └── data/
│       │                               └── .gitkeep
│       └── dashboard-ui/
│           ├── build.gradle.kts
│           ├── README.md
│           └── src/
│               ├── main/
│               │   └── kotlin/
│               │       └── com/
│               │           └── myapp/
│               │               └── dashboard/
│               │                   └── ui/
│               │                       ├── viewmodel/
│               │                       │   └── .gitkeep
│               │                       ├── screen/
│               │                       │   └── .gitkeep
│               │                       ├── component/
│               │                       │   └── .gitkeep
│               │                       ├── navigation/
│               │                       │   └── .gitkeep
│               │                       └── di/
│               │                           └── .gitkeep
│               └── test/
│                   └── kotlin/
│                       └── com/
│                           └── myapp/
│                               └── dashboard/
│                                   └── ui/
│                                       └── .gitkeep
```

---

## 3. Build Configuration

### 3.1 dashboard-core/build.gradle.kts

```kotlin
plugins {
    id("com.myapp.kotlin.library")
}

kotlin {
    jvmToolchain(17)
}

dependencies {
    // Kotlin stdlib
    implementation(libs.kotlin.stdlib)
    
    // Coroutines (for Flow and suspend functions)
    implementation(libs.kotlinx.coroutines.core)
    
    // Date/Time
    implementation(libs.kotlinx.datetime)
    
    // Testing
    testImplementation(libs.junit)
    testImplementation(libs.kotlinx.coroutines.test)
    testImplementation(libs.mockk)
}
```

**Key Points:**
- Pure Kotlin module (no Android dependencies)
- Coroutines for async repository contracts
- DateTime for domain timestamp handling
- No network, DB, or UI libraries

### 3.2 dashboard-data/build.gradle.kts

```kotlin
plugins {
    id("com.myapp.kotlin.library")
    id("kotlinx-serialization")
    id("com.google.devtools.ksp")
}

kotlin {
    jvmToolchain(17)
}

dependencies {
    // Dashboard core (domain contracts)
    implementation(project(":features:dashboard:dashboard-core"))
    
    // Kotlin
    implementation(libs.kotlin.stdlib)
    implementation(libs.kotlinx.coroutines.core)
    implementation(libs.kotlinx.datetime)
    implementation(libs.kotlinx.serialization.json)
    
    // Network
    implementation(libs.ktor.client.core)
    implementation(libs.ktor.client.cio)
    implementation(libs.ktor.client.websockets)
    implementation(libs.ktor.client.contentnegotiation)
    implementation(libs.ktor.serialization.json)
    
    // Local storage
    implementation(libs.sqldelight.runtime)
    implementation(libs.sqldelight.coroutines)
    ksp(libs.sqldelight.driver.jvm)
    
    // Dependency injection
    implementation(libs.koin.core)
    
    // Testing
    testImplementation(libs.junit)
    testImplementation(libs.kotlinx.coroutines.test)
    testImplementation(libs.mockk)
    testImplementation(libs.ktor.client.mock)
    testImplementation(libs.sqldelight.driver.test)
}
```

**Key Points:**
- Depends on `dashboard-core`
- Ktor for REST + WebSocket
- SQLDelight for local database
- Kotlinx Serialization for JSON parsing
- Koin for DI wiring

### 3.3 dashboard-ui/build.gradle.kts

```kotlin
plugins {
    id("com.myapp.android.library")
    id("com.myapp.compose")
}

android {
    namespace = "com.myapp.dashboard.ui"
    compileSdk = 34
    
    defaultConfig {
        minSdk = 24
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }
    
    buildFeatures {
        compose = true
    }
    
    composeOptions {
        kotlinCompilerExtensionVersion = libs.versions.compose.compiler.get()
    }
}

dependencies {
    // Dashboard modules
    implementation(project(":features:dashboard:dashboard-core"))
    implementation(project(":features:dashboard:dashboard-data"))
    
    // Shared design system
    implementation(project(":shared:design-system"))
    
    // Android
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    
    // Compose
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.compose.runtime)
    
    // Navigation
    implementation(libs.androidx.navigation.compose)
    
    // Dependency injection
    implementation(libs.koin.android)
    implementation(libs.koin.androidx.compose)
    
    // Testing
    testImplementation(libs.junit)
    testImplementation(libs.kotlinx.coroutines.test)
    testImplementation(libs.mockk)
    androidTestImplementation(libs.androidx.compose.ui.test.junit4)
    debugImplementation(libs.androidx.compose.ui.tooling)
    debugImplementation(libs.androidx.compose.ui.test.manifest)
}
```

**Key Points:**
- Android library with Compose
- Depends on both `dashboard-core` and `dashboard-data`
- Uses shared design system
- ViewModel for state management
- Navigation component for routing

---

## 4. Marker Files & Initial Classes

### 4.1 dashboard-core/src/main/kotlin/.../core/DashboardModule.kt

```kotlin
package com.myapp.dashboard.core

/**
 * Marker object for the Dashboard feature module (Core).
 * 
 * This empty object establishes the module identity and serves
 * as a build validation target. It will be removed once domain
 * models are added in TASK-002.
 */
object DashboardCoreModule {
    const val MODULE_NAME = "dashboard-core"
    const val VERSION = "1.0.0"
}
```

### 4.2 dashboard-data/src/main/kotlin/.../data/DashboardDataModule.kt

```kotlin
package com.myapp.dashboard.data

import com.myapp.dashboard.core.DashboardCoreModule

/**
 * Marker object for the Dashboard feature module (Data layer).
 * 
 * Validates that dashboard-core dependency is correctly wired.
 */
object DashboardDataModule {
    const val MODULE_NAME = "dashboard-data"
    const val VERSION = "1.0.0"
    
    init {
        // Verify core dependency is accessible
        require(DashboardCoreModule.MODULE_NAME.isNotEmpty()) {
            "dashboard-core module not accessible"
        }
    }
}
```

### 4.3 dashboard-ui/src/main/kotlin/.../ui/DashboardUiModule.kt

```kotlin
package com.myapp.dashboard.ui

import com.myapp.dashboard.core.DashboardCoreModule
import com.myapp.dashboard.data.DashboardDataModule

/**
 * Marker object for the Dashboard feature module (UI layer).
 * 
 * Validates that both dashboard-core and dashboard-data dependencies
 * are correctly wired.
 */
object DashboardUiModule {
    const val MODULE_NAME = "dashboard-ui"
    const val VERSION = "1.0.0"
    
    init {
        // Verify dependencies are accessible
        require(DashboardCoreModule.MODULE_NAME.isNotEmpty()) {
            "dashboard-core module not accessible"
        }
        require(DashboardDataModule.MODULE_NAME.isNotEmpty()) {
            "dashboard-data module not accessible"
        }
    }
}
```

---

## 5. README Files

### 5.1 dashboard-core/README.md

```markdown
# dashboard-core

**Type:** Pure Kotlin library  
**Purpose:** Domain models, repository interfaces, and use cases for Team Dashboard feature

## Responsibilities

- Domain entities (BoardColumn, TaskCard, ActivityEvent, etc.)
- Repository contracts (IBoardRepository, IActivityRepository)
- Use cases (business logic, cross-cutting concerns)

## Rules

- **No platform dependencies** (no Android, no network, no database)
- Only Kotlin stdlib + coroutines + kotlinx-datetime
- Repository interfaces use `Flow` and `suspend` for async contracts
- All domain logic is testable with pure unit tests

## Dependencies

None (this is the innermost layer)

## Next Steps

- TASK-002: Define domain models
- TASK-004, TASK-005: Define repository interfaces
```

### 5.2 dashboard-data/README.md

```markdown
# dashboard-data

**Type:** Pure Kotlin library  
**Purpose:** Repository implementations, API clients, local database, and WebSocket handling

## Responsibilities

- REST API client (Ktor)
- WebSocket client for live board updates
- SQLite database (SQLDelight) for offline caching
- Network DTOs and domain mappers
- Repository implementations
- Data layer dependency injection module

## Rules

- **No Android dependencies** (uses JVM-compatible libraries)
- Implements contracts from `dashboard-core`
- DTOs are separate from domain models
- Local cache always syncs with server state

## Dependencies

- `dashboard-core` (repository interfaces, domain models)
- Ktor (network)
- SQLDelight (database)
- Kotlinx Serialization (JSON)
- Koin (DI)

## Next Steps

- TASK-002: Network DTOs + domain mappers
- TASK-003: SQLite schema + DAOs
- TASK-004, TASK-005: Repository implementations
```

### 5.3 dashboard-ui/README.md

```markdown
# dashboard-ui

**Type:** Android library with Jetpack Compose  
**Purpose:** ViewModels, screens, and navigation for Team Dashboard feature

## Responsibilities

- ViewModels (state management, business logic orchestration)
- Compose screens (KanbanBoard, ActivityFeed, TeamStats, Settings)
- Navigation graph
- UI-specific dependency injection module
- Deep link handlers

## Rules

- ViewModels depend on `dashboard-core` repositories (via interfaces)
- No direct network or database access (use repositories)
- State hoisting: ViewModels own state, screens are stateless
- Reuse design system components

## Dependencies

- `dashboard-core` (repository interfaces, domain models)
- `dashboard-data` (DI wiring at runtime)
- `design-system` (shared UI components)
- Jetpack Compose
- Navigation Compose
- Koin (DI)

## Next Steps

- TASK-006: DI module to wire repositories into ViewModels
- TASK-007, TASK-008, TASK-009: Screen implementations
- TASK-010: Navigation graph + shell screen
```

---

## 6. Root settings.gradle.kts Update

**Add to `settings.gradle.kts` in project root:**

```kotlin
// Dashboard feature modules
include(":features:dashboard:dashboard-core")
include(":features:dashboard:dashboard-data")
include(":features:dashboard:dashboard-ui")
```

---

## 7. Acceptance Tests

### 7.1 Build Validation

**Test:** All three modules compile independently

```bash
./gradlew :features:dashboard:dashboard-core:build
./gradlew :features:dashboard:dashboard-data:build
./gradlew :features:dashboard:dashboard-ui:build
```

**Expected:** Clean builds with no errors

### 7.2 Dependency Graph Validation

**Test:** Verify module dependencies are correct

```bash
./gradlew :features:dashboard:dashboard-ui:dependencies
```

**Expected output (excerpt):**
```
compileClasspath
+--- project :features:dashboard:dashboard-core
+--- project :features:dashboard:dashboard-data
|    \--- project :features:dashboard:dashboard-core
\--- project :shared:design-system
```

### 7.3 Marker Class Validation

**Test:** Instantiate marker objects to verify cross-module visibility

```kotlin
// In dashboard-ui module test
@Test
fun `verify all module dependencies are accessible`() {
    assertEquals("dashboard-core", DashboardCoreModule.MODULE_NAME)
    assertEquals("dashboard-data", DashboardDataModule.MODULE_NAME)
    assertEquals("dashboard-ui", DashboardUiModule.MODULE_NAME)
}
```

**Expected:** Test passes, proving all dependencies resolve correctly

### 7.4 CI Build Integration

**Test:** CI pipeline includes all three modules

```yaml
# In .github/workflows/ci.yml (excerpt)
- name: Build Dashboard Modules
  run: |
    ./gradlew :features:dashboard:dashboard-core:check
    ./gradlew :features:dashboard:dashboard-data:check
    ./gradlew :features:dashboard:dashboard-ui:check
```

**Expected:** CI passes on PR to main branch

---

## 8. Implementation Sequence

### Step 1: Create Directory Structure (5 min)
- Use IDE or script to create all directories from §2.1
- Add `.gitkeep` files to empty directories

### Step 2: Add Build Files (10 min)
- Copy build.gradle.kts templates from §3 into each module
- Update `settings.gradle.kts` per §6

### Step 3: Add Marker Classes (5 min)
- Copy marker class code from §4 into each module
- Verify imports resolve correctly

### Step 4: Add README Files (5 min)
- Copy README content from §5 into each module

### Step 5: Validate Build (10 min)
- Run all tests from §7
- Fix any path or dependency issues
- Commit scaffold

**Total Estimated Time:** 35 minutes

---

## 9. Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Circular dependencies introduced later | Enforce in CI: `dashboard-core` must have zero feature dependencies |
| Wrong library plugin applied | `dashboard-ui` is the ONLY module using `com.myapp.android.library`; others use `com.myapp.kotlin.library` |
| Missing transitive dependencies | Each module explicitly declares all direct dependencies (no reliance on transitive deps) |
| Build config drift | All three modules reference shared `libs.versions.toml` catalog |

---

## 10. Deliverables Checklist

- [ ] Three module directories exist with correct structure
- [ ] All build.gradle.kts files present and syntactically correct
- [ ] Root settings.gradle.kts includes all three modules
- [ ] Marker classes compile and verify dependency wiring
- [ ] README files present in each module
- [ ] All modules build cleanly via `./gradlew build`
- [ ] Dependency graph passes validation (§7.2)
- [ ] CI pipeline updated to include new modules (§7.4)

---

## 11. Handoff Notes for Next Task (TASK-002)

Once this scaffold is approved and merged:

1. **TASK-002** can immediately start defining domain models in `dashboard-core/src/main/kotlin/.../core/domain/model/`
2. Network DTOs will go into `dashboard-data/src/main/kotlin/.../data/network/dto/`
3. Mappers will go into `dashboard-data/src/main/kotlin/.../data/repository/` (next to repo implementations)

All packages and modules are now ready for parallel development in Group 2.
