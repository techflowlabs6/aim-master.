# 🏛️ PRODUCTION APPLICATION ENGINEERING STANDARD (PAES)
> **Authoritative Architecture, Reliability, Security & Quality Standard for Production Software Applications**  
> *Applicable across Web Applications, SaaS Platforms, Cloud Services, Dashboards, APIs, Mobile-Responsive Systems, and Full-Stack Architectures.*

---

## 📑 TABLE OF CONTENTS

1. [Foundational Engineering Principles](#1-foundational-engineering-principles)
2. [Project Foundation & Repository Architecture](#2-project-foundation--repository-architecture)
3. [Technology Compatibility & Dependency Lifecycle](#3-technology-compatibility--dependency-lifecycle)
4. [Universal Device Support Matrix](#4-universal-device-support-matrix)
5. [Responsive Design & Viewport Architecture](#5-responsive-design--viewport-architecture)
6. [Layout Safety & Component Constraints](#6-layout-safety--component-constraints)
7. [UI Stability, Async States & Race Condition Prevention](#7-ui-stability-async-states--race-condition-prevention)
8. [Accessibility (a11y) Baseline](#8-accessibility-a11y-baseline)
9. [Input & Interaction Safety](#9-input--interaction-safety)
10. [Application State Management](#10-application-state-management)
11. [Error Handling & Graceful Degradation](#11-error-handling--graceful-degradation)
12. [Performance Engineering & Optimization](#12-performance-engineering--optimization)
13. [Measurable Performance Budgets](#13-measurable-performance-budgets)
14. [Network Resilience & Offline Fallbacks](#14-network-resilience--offline-fallbacks)
15. [Baseline Production Security](#15-baseline-production-security)
16. [Client-Side Security Model](#16-client-side-security-model)
17. [Server-Side Security Model](#17-server-side-security-model)
18. [Database Security & Access Control](#18-database-security--access-control)
19. [Dependency Management & Supply-Chain Security](#19-dependency-management--supply-chain-security)
20. [Layered Testing Strategy](#20-layered-testing-strategy)
21. [Negative Testing & Chaos Scenarios](#21-negative-testing--chaos-scenarios)
22. [Cross-Browser Compatibility Testing](#22-cross-browser-compatibility-testing)
23. [Release Management Lifecycle](#23-release-management-lifecycle)
24. [Deployment Strategy & Hosting Models](#24-deployment-strategy--hosting-models)
25. [CI/CD Pipeline Architecture](#25-cicd-pipeline-architecture)
26. [Zero-Downtime Database Migrations](#26-zero-downtime-database-migrations)
27. [Observability & Telemetry](#27-observability--telemetry)
28. [Structured Logging Architecture](#28-structured-logging-architecture)
29. [Health Checks (Liveness & Readiness)](#29-health-checks-liveness--readiness)
30. [Monitoring, Alerting & On-Call Readiness](#30-monitoring-alerting--on-call-readiness)
31. [Backup & Recovery (RPO / RTO)](#31-backup--recovery-rpo--rto)
32. [Disaster Recovery Runbooks](#32-disaster-recovery-runbooks)
33. [Production Rollback Strategies](#33-production-rollback-strategies)
34. [Feature Flags & Progressive Rollouts](#34-feature-flags--progressive-rollouts)
35. [Configuration & Secret Separation](#35-configuration--secret-separation)
36. [Third-Party Service Resilience](#36-third-party-service-resilience)
37. [Cloud Infrastructure Cost Control](#37-cloud-infrastructure-cost-control)
38. [Production Support & Diagnostics Model](#38-production-support--diagnostics-model)
39. [Incident Management (P0–P3 Classification)](#39-incident-management-p0p3-classification)
40. [Change Management & Risk Assessment](#40-change-management--risk-assessment)
41. [Technical Documentation Standards](#41-technical-documentation-standards)
42. [Definition of Done (DoD)](#42-definition-of-done-dod)
43. [Production Readiness Review (PRR) Checklist](#43-production-readiness-review-prr-checklist)
44. [Post-Deployment Verification (PDV)](#44-post-deployment-verification-pdv)
45. [Long-Term Maintenance & Health Routines](#45-long-term-maintenance--health-routines)
46. [Architectural Decision Records (ADR)](#46-architectural-decision-records-adr)
47. [Final AI Engineering Gate](#47-final-ai-engineering-gate)

---

## 1. FOUNDATIONAL ENGINEERING PRINCIPLES

```
CORE MOTTO:
"Do not optimize for writing the most code.
 Optimize for reliability, maintainability, performance, security, and exceptional user experience."
```

### Universal Tenets
- `[MANDATORY]` **Production-First Mindset**: Never write code as a disposable prototype unless explicitly scoped. Every line must consider failure cases, latency, concurrent execution, and resource disposal.
- `[MANDATORY]` **Single Responsibility & Loose Coupling**: Components, modules, and microservices must have clear domain boundaries and zero circular dependencies.
- `[MANDATORY]` **Predictable State Transitions**: Complex logic must be orchestrated via explicit finite state machines or immutable state stores rather than scattered ad-hoc boolean flags.
- `[MANDATORY]` **Defensive Programming**: Validate every boundary (client inputs, API payloads, third-party responses, database queries, and environment configs).
- `[MANDATORY]` **Operational Simplicity**: Choose the least complex architecture that reliably meets system requirements. Avoid premature microservices or distributed systems when a clean modular monolith suffices.

---

## 2. PROJECT FOUNDATION & REPOSITORY ARCHITECTURE

### Directory Structure Standard
```
project-root/
├── .github/
│   └── workflows/              # Automated CI/CD pipelines
├── docs/
│   ├── adr/                    # Architecture Decision Records
│   ├── runbooks/               # Operations & recovery playbooks
│   └── api/                    # API specifications & schemas
├── src/
│   ├── config/                 # Central validated configuration
│   ├── core/                   # Domain logic & state machines
│   ├── api/                    # Network clients, REST/GraphQL handlers
│   ├── ui/                     # Presentation components & layout shells
│   ├── services/               # External adapters & third-party integrations
│   ├── storage/                # Persistence abstractions (Local/DB/Cache)
│   ├── telemetry/              # Logging, metrics, error reporters
│   └── utils/                  # Pure utility functions
├── tests/
│   ├── unit/                   # Isolated business logic tests
│   ├── integration/            # Multi-component & API tests
│   └── e2e/                    # End-to-end user workflow tests
├── public/                     # Static assets & security headers
├── .env.example                # Sanitized template of all environment variables
├── .gitignore                  # Comprehensive exclusion list
└── README.md                   # Setup, build, test, and operational instructions
```

### Environment Isolation Matrix
| Environment | Purpose | Access & Secrets | Data Source |
| :--- | :--- | :--- | :--- |
| **Development** | Local iteration | Mock/local credentials | Ephemeral or local fixtures |
| **Staging/Preview** | Verification & QA | Staging cloud credentials | Sanitized staging database |
| **Production** | Live end-user traffic | Sealed KMS/Vault secrets | Isolated production database |

- `[MANDATORY]` Never hardcode environment-specific URLs, API keys, or configurations into source code.
- `[MANDATORY]` Commit an explicit dependency lockfile (`package-lock.json`, `pnpm-lock.yaml`, `Cargo.lock`, `poetry.lock`).
- `[MANDATORY]` Prevent committing sensitive files via strict `.gitignore` (`.env`, `*.pem`, `*.key`, `*.tsbuildinfo`, `dist/`).

---

## 3. TECHNOLOGY COMPATIBILITY & DEPENDENCY LIFECYCLE

```
RULE: "STABLE + SUPPORTED + SECURITY-MAINTAINED > LATEST FOR THE SAKE OF LATEST"
```

### Dependency Evaluation Criteria
- `[MANDATORY]` Check active maintenance: Has the library had a release within the last 6 months? Does it have responsive maintainers?
- `[MANDATORY]` Check bundle weight and tree-shaking support: Avoid importing massive libraries when a native Web API or a 2KB micro-library suffices.
- `[MANDATORY]` Minimum Supported Versions:
  - **Browsers**: Evergreen browsers (Chrome, Edge, Firefox, Safari) within the last 2 major versions.
  - **Node.js / Runtimes**: Active LTS releases only (e.g., Node 20 LTS, Node 22 LTS).
  - **Mobile OS**: iOS (latest - 1) and Android (API Level 28+).

---

## 4. UNIVERSAL DEVICE SUPPORT MATRIX

```
+-------------------------------------------------------------------------------+
| Small Mobile (320-380px)  | Phones (390-440px) | Tablets (768-1024px)         |
| Laptops (1280-1440px)     | Desktop (1920px)   | Ultrawide (2560-3440px+)     |
+-------------------------------------------------------------------------------+
```

### Viewport Targets
- `[MANDATORY]` **Micro-Screen Mobile** (`320px × 568px` to `360px × 640px`): No UI overlap, readable text (>=12px), touch targets >=44px.
- `[MANDATORY]` **Standard Mobile** (`390px × 844px` to `430px × 932px`): Safe area notch and home indicator support.
- `[MANDATORY]` **Tablets** (`768px × 1024px` to `1024px × 1366px`): Fluid transition between single-column and split-column layouts.
- `[MANDATORY]` **Desktop & Ultrawide** (`1280px × 720px` to `3440px × 1440px`): Max-width content clamping to preserve ergonomic scan lines.
- `[MANDATORY]` Support dynamic orientation switching (Portrait ↔ Landscape) without requiring a page refresh.

---

## 5. RESPONSIVE DESIGN & VIEWPORT ARCHITECTURE

### 📏 The 100dvh & Zero-Scrollbar Rules
```css
/* Zero Global Scrollbar Foundation */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html, body {
  width: 100%;
  height: 100%;
  overflow-x: hidden;
  position: relative;
}

/* For Full-Screen Web Applications & Dashboards */
#app-viewport {
  position: relative;
  width: 100vw;
  height: 100vh;
  height: 100dvh; /* Accounts for dynamic address bars in Safari/Chrome Mobile */
  overflow: hidden;
}

/* Safe Area Inset Custom Properties */
:root {
  --safe-top: env(safe-area-inset-top, 0px);
  --safe-bottom: env(safe-area-inset-bottom, 0px);
  --safe-left: env(safe-area-inset-left, 0px);
  --safe-right: env(safe-area-inset-right, 0px);
}
```

- `[MANDATORY]` Never solve responsive layout overflow by adding accidental horizontal scrollbars.
- `[MANDATORY]` Use fluid typography (`clamp(min, preferred, max)`) and container-relative padding.

---

## 6. LAYOUT SAFETY & COMPONENT CONSTRAINTS

### Defensive Component Sizing Table
| Component | Minimum Size | Maximum Size | Overflow Strategy | Failure Prevention |
| :--- | :--- | :--- | :--- | :--- |
| **Buttons / Actions** | `44px × 44px` (Touch) | None | `text-overflow: ellipsis; white-space: nowrap;` | Avoid text wrapping breaking button heights |
| **Cards / Containers** | `280px` | `1200px` | `overflow: hidden;` or flex wrap | Avoid fixed width blowing out viewport |
| **Tables / Data Grids** | Auto | Container 100% | `overflow-x: auto;` with sticky header/first col | Prevent grid pushing page width |
| **Modals / Dialogs** | `300px` | `min(90vw, 640px)` | `max-height: 85dvh; overflow-y: auto;` | Fix modal header/footer, scroll body only |
| **Navigation Drawers**| `240px` | `380px` | Overlay with backdrop blur on mobile | Collapsible hamburger on screens < 768px |

---

## 7. UI STABILITY, ASYNC STATES & RACE CONDITION PREVENTION

```
EVERY ASYNC OPERATION MUST MANAGE 5 STATES:
[ IDLE ] ──> [ LOADING ] ──> [ SUCCESS ]
                │
                └───> [ ERROR ] ──> [ RETRY ]
```

- `[MANDATORY]` **Zero Layout Shift**: Reserve space for async images, avatars, and ads using `aspect-ratio` or skeleton placeholders.
- `[MANDATORY]` **Double-Action Prevention**: Disable submit buttons and display inline spinners immediately upon click to prevent double-charging or duplicate API records.
- `[MANDATORY]` **Request Deduplication & AbortControllers**: Cancel stale asynchronous requests when users rapidly filter or navigate between screens.

---

## 8. ACCESSIBILITY (A11Y) BASELINE

- `[MANDATORY]` **Semantic HTML**: Use native `<button>`, `<a>`, `<nav>`, `<main>`, `<dialog>`, `<header>`, `<footer>` instead of unsemantic `<div>` click handlers.
- `[MANDATORY]` **Color & Audio Non-Exclusivity**:
  - Never convey state solely through color (e.g., provide icons `✓`/`✕` alongside green/red).
  - Never convey critical alerts solely through sound (provide visual toast notifications).
- `[MANDATORY]` **Focus Management**:
  - Visible focus rings (`:focus-visible`).
  - Trap focus inside active modal dialogs; restore focus to the triggering element upon closing.
- `[MANDATORY]` **Color Contrast Ratio**: Minimum `4.5:1` for normal text and `3:1` for large text/icons (WCAG 2.1 AA).
- `[MANDATORY]` **Reduced Motion**: Respect `prefers-reduced-motion: reduce` by dampening or eliminating non-essential animations.

---

## 9. INPUT & INTERACTION SAFETY

### 🛡️ Synthetic Touch-Click Bleed-Through Guard
When opening a modal or full-screen overlay via touch, mobile browsers can fire a synthetic `click` ~50ms later at the same coordinates, hitting newly rendered buttons beneath the finger.

```typescript
// Modal Opening Shield
export class ModalSafetyShield {
  private static cooldownUntil: number = 0;

  public static activate(cooldownMs: number = 450): void {
    this.cooldownUntil = performance.now() + cooldownMs;
  }

  public static isShieldActive(): boolean {
    return performance.now() < this.cooldownUntil;
  }
}
```

- `[MANDATORY]` Filter canvas/drag gestures so touch events on buttons and interactive UI are never swallowed by background gestures.
- `[MANDATORY]` Implement rapid-tap debouncing on high-frequency controls (cooldown >= 30ms).

---

## 10. APPLICATION STATE MANAGEMENT

```
               ┌───────────────┐
               │  APPLICATION  │
               │ INITIAL STATE │
               └───────┬───────┘
                       │ (Bootstrap)
                       ▼
               ┌───────────────┐
       ┌───────┤  ACTIVE STATE ├───────┐
       │       └───────┬───────┘       │
(Auth Loss)        (Action)        (Network Loss)
       ▼               ▼               ▼
┌──────────────┐┌──────────────┐┌──────────────┐
│ UNAUTH STATE ││ RESULT STATE ││ OFFLINE STATE│
└──────────────┘└──────────────┘└──────────────┘
```

- `[MANDATORY]` Explicit state machines for core workflows (Onboarding, Checkout, File Processing, Game Rounds).
- `[MANDATORY]` Handle expired authentication tokens and permission revocations gracefully without unhandled exceptions or blank white screens.

---

## 11. ERROR HANDLING & GRACEFUL DEGRADATION

### Error Handling Rules
1. **User-Facing Layer**: Display clean, empathetic, actionable error messages (e.g., *"Unable to save changes. Please check your connection and try again."*).
2. **Never Expose Internals**: Never render database stack traces, SQL syntax errors, internal hostnames, or secret keys to the end-user.
3. **Developer/SRE Layer**: Record detailed stack traces, timestamp, user context (sanitized), and request metadata to structured telemetry.
4. **Global Error Boundaries**: Catch unhandled UI exceptions, display a fallback UI, and offer a *"Reload Application"* or *"Report Issue"* action.

---

## 12. PERFORMANCE ENGINEERING & OPTIMIZATION

- `[MANDATORY]` **Code Splitting & Lazy Loading**: Split routes and heavy dialogs using dynamic imports (`import()`).
- `[MANDATORY]` **Asset Optimization**:
  - Images: Serve modern formats (`WebP`, `AVIF`) with explicit `width`, `height`, and `loading="lazy"`.
  - Vectors: Use optimized inline SVGs or clean SVGO assets.
- `[MANDATORY]` **Memory Leak Prevention**:
  - Always clean up `setInterval`, `setTimeout`, event listeners, WebGL geometries/materials, and WebSocket connections when components unmount.
- `[MANDATORY]` **Zero-Allocation Hot Paths**: Avoid creating temporary objects or arrays inside animation loops or high-frequency render functions.

---

## 13. MEASURABLE PERFORMANCE BUDGETS

| Metric | Target Budget | Tool / Measurement |
| :--- | :--- | :--- |
| **Largest Contentful Paint (LCP)** | `< 2.0 seconds` | Core Web Vitals / Lighthouse |
| **Interaction to Next Paint (INP)** | `< 200 milliseconds` | Core Web Vitals |
| **Cumulative Layout Shift (CLS)** | `< 0.1` | Core Web Vitals |
| **Initial JavaScript Bundle Size** | `< 250 KB (gzipped)` | Webpack / Vite Bundle Analyzer |
| **Total Initial Page Weight** | `< 1.5 MB (uncompressed)`| Network Waterfall |
| **API Response Latency (p95)** | `< 350 milliseconds` | APM / Cloud Monitoring |
| **Database Query Latency (p99)** | `< 50 milliseconds` | Query Profiler |

---

## 14. NETWORK RESILIENCE & OFFLINE FALLBACKS

- `[MANDATORY]` **Exponential Backoff**: When retrying failed network calls, use exponential backoff with jitter (`delay = base * 2^attempt + jitter`).
- `[MANDATORY]` **Timeout Caps**: Every external HTTP/API request must have an explicit timeout (recommended: `8000ms` for standard APIs).
- `[MANDATORY]` **Offline Detection**: Listen to `navigator.onLine` and `window.addEventListener('offline')` to inform users without blocking local interactions.

---

## 15. BASELINE PRODUCTION SECURITY

```
=============================================================================
SECURITY PRINCIPLE: NEVER TRUST THE CLIENT.
EVERY CLIENT-SIDE CHECK IS MERELY A UX ENHANCEMENT.
EVERY SERVER-SIDE CHECK IS AN AUTHORITATIVE SECURITY BOUNDARY.
=============================================================================
```

- `[MANDATORY]` **HTTPS Only**: Enforce TLS 1.3/1.2 across all production endpoints with HSTS (`Strict-Transport-Security: max-age=31536000; includeSubDomains`).
- `[MANDATORY]` **Strict Security Headers**:
  - `Content-Security-Policy (CSP)`
  - `X-Frame-Options: SAMEORIGIN` (or `DENY`)
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: geolocation=(), camera=(), microphone=()`

---

## 16. CLIENT-SIDE SECURITY MODEL

- `[MANDATORY]` **Zero Secrets on Client**: Never embed private API keys, database connection strings, JWT signing keys, or admin credentials in client code.
- `[MANDATORY]` **XSS Prevention**:
  - Never use `innerHTML` or `dangerouslySetInnerHTML` with unsanitized user inputs.
  - Rely on framework-native text escaping or explicit DOMPurify sanitization.
- `[MANDATORY]` **Cookie Security**: Store sensitive session tokens in `HttpOnly; Secure; SameSite=Lax` (or `Strict`) cookies, not in raw `localStorage`.

---

## 17. SERVER-SIDE SECURITY MODEL

- `[MANDATORY]` **Authorization on Every Request**: Validate user identity and resource-level permissions (RBAC / ABAC) on every API handler.
- `[MANDATORY]` **Rate Limiting & Abuse Prevention**: Implement rate limiting on sensitive routes (Login: 5 req/min, APIs: 100 req/min).
- `[MANDATORY]` **Input Validation & Sanitization**: Validate all incoming payloads against strict schemas (e.g., Zod, Joi, JSON Schema). Reject unexpected fields.

---

## 18. DATABASE SECURITY & ACCESS CONTROL

- `[MANDATORY]` **Parameterized Queries Only**: Always use ORM / parameterized queries to guarantee zero SQL injection vulnerabilities.
- `[MANDATORY]` **Least Privilege Connection Roles**: Application instances must connect with roles restricted to CRUD operations (no `DROP TABLE`, `CREATE DATABASE` permissions in runtime connection strings).
- `[MANDATORY]` **Data Encryption**:
  - Encryption in Transit: TLS database connections.
  - Encryption at Rest: AES-256 storage volume encryption.

---

## 19. DEPENDENCY MANAGEMENT & SUPPLY-CHAIN SECURITY

- `[MANDATORY]` **Automated Security Auditing**: Run `npm audit`, `pip-audit`, or Dependabot in every CI pipeline.
- `[MANDATORY]` **Strict Version Pinning**: Pin dependencies in lockfiles to ensure deterministic and reproducible production builds.
- `[MANDATORY]` **Pruning Unused Libraries**: Regularly inspect bundle outputs and remove orphaned packages.

---

## 20. LAYERED TESTING STRATEGY

```
               / \
              /   \
             / E2E \             <- Critical user journeys & smoke flows (5%)
            /-------\
           /  Integ  \           <- API, database, state contracts (25%)
          /-----------\
         /    Unit     \         <- Pure logic, calculations, utils (70%)
        /---------------\
```

### Test Suite Execution Matrix
- `[MANDATORY]` **Unit Tests**: Test domain functions, validation logic, formatters, and state machines in isolation.
- `[MANDATORY]` **Integration Tests**: Test API controllers, database queries, and storage adapters against real or containerized test databases.
- `[MANDATORY]` **End-to-End (E2E) Tests**: Verify primary user paths (Sign Up, Core Action, Checkout/Export) in headless browsers.
- `[MANDATORY]` **Regression Tests**: Every critical production bug must be accompanied by a failing test that passes once the bug is fixed.

---

## 21. NEGATIVE TESTING & CHAOS SCENARIOS

Before declaring any feature ready, test these scenarios:
- `[ ]` **Input Stress**: Submitting empty forms, 10,000-character strings, SQL injection strings, emojis, and special characters.
- `[ ]` **Double Submission**: Rapidly clicking submit buttons 10 times in 1 second.
- `[ ]` **Network Disruption**: Cutting network mid-request, throttling to 2G, simulating 504 Gateway Timeouts.
- `[ ]` **Storage Exhaustion**: Handling `localStorage` quota exceeded or private browsing restrictions.
- `[ ]` **Window Lifecycle**: Resizing viewport rapidly, rotating device, switching tabs, putting app in background.

---

## 22. CROSS-BROWSER COMPATIBILITY TESTING

| Browser Engine | Representative Browsers | Critical Focus Areas |
| :--- | :--- | :--- |
| **Blink / V8** | Google Chrome, Microsoft Edge, Brave | Standard baseline, CSS Container queries |
| **WebKit / JSC** | Apple Safari (macOS & iOS) | `100dvh`, Safe areas, Audio autoplay policies, Date parsing |
| **Gecko / SpiderMonkey** | Mozilla Firefox | Scrollbar styles, Flexbox sub-pixel calculations |

---

## 23. RELEASE MANAGEMENT LIFECYCLE

```
[ DEVELOPMENT ] ──> [ UNIT/LINT TEST ] ──> [ STAGING DEPLOY ] ──> [ SMOKE TEST ] ──> [ PRODUCTION ]
```

- `[MANDATORY]` **Semantic Versioning (SemVer)**: `MAJOR.MINOR.PATCH` (e.g., `v1.2.0`).
- `[MANDATORY]` **Changelog Maintenance**: Document added, changed, deprecated, and fixed items for every release.
- `[MANDATORY]` **Release Tagging**: Tag release commits in Git (`git tag -a v1.0.0 -m "Release v1.0.0"`).

---

## 24. DEPLOYMENT STRATEGY & HOSTING MODELS

- `[MANDATORY]` **Atomic Deployments**: Deployments must swap symlinks or container targets instantly without intermediate broken states.
- `[MANDATORY]` **Cache Invalidation**: Static assets must use content hashing (`app.[hash].js`) so CDNs serve new versions immediately.
- `[RECOMMENDED]` **Blue/Green or Canary Deployments**: Route 10% of traffic to a new build before 100% rollout on high-traffic services.

---

## 25. CI/CD PIPELINE ARCHITECTURE

```
+-----------------------------------------------------------------------------------+
| COMMIT -> INSTALL -> LINT -> TYPECHECK -> UNIT TEST -> BUILD -> AUDIT -> DEPLOY    |
+-----------------------------------------------------------------------------------+
```

- `[MANDATORY]` **Build Blocking**: If linting, type-checking, unit tests, or security audits fail, the CI pipeline MUST immediately abort deployment.
- `[MANDATORY]` **Deterministic Build Environments**: Use explicit Node/Python/Go version matrices in GitHub Actions or CI runners.

---

## 26. ZERO-DOWNTIME DATABASE MIGRATIONS

```
PHASE 1: Expand Schema (Add new nullable/default column)
PHASE 2: Deploy Code (Writes to both old and new columns)
PHASE 3: Backfill Data (Migrate historical records)
PHASE 4: Contract Schema (Remove old unused column)
```

- `[MANDATORY]` Never rename or delete active columns in a single deployment. Use the Expand-Contract pattern.
- `[MANDATORY]` Take automated snapshots before running migrations in production.

---

## 27. OBSERVABILITY & TELEMETRY

- `[MANDATORY]` **Error Tracking**: Centralized exception capture (e.g., Sentry, Cloud Logging) with source maps.
- `[MANDATORY]` **Key Business Telemetry**: Track critical lifecycle events (e.g., `app_loaded`, `onboarding_completed`, `export_failed`).
- `[MANDATORY]` **Privacy Compliance**: Sanitize telemetry to exclude PII, passwords, credit card numbers, and secret tokens.

---

## 28. STRUCTURED LOGGING ARCHITECTURE

```json
{
  "timestamp": "2026-08-24T16:40:00Z",
  "level": "INFO",
  "service": "billing-service",
  "traceId": "c4b8-8892-a1",
  "message": "Payment invoice generated",
  "invoiceId": "inv_98213",
  "durationMs": 42
}
```

- `[MANDATORY]` Use structured JSON formatting in server and cloud environments.
- `[MANDATORY]` Standard Log Levels: `DEBUG`, `INFO`, `WARN`, `ERROR`, `FATAL`.

---

## 29. HEALTH CHECKS (LIVENESS & READINESS)

- `[MANDATORY]` **`/healthz` (Liveness)**: Returns `200 OK` if the web process is running.
- `[MANDATORY]` **`/readyz` (Readiness)**: Returns `200 OK` ONLY if database connections, caches, and essential downstream services are healthy.

---

## 30. MONITORING, ALERTING & ON-CALL READINESS

- `[MANDATORY]` **Actionable Alerts Only**: Alerts must represent genuine operational problems requiring human intervention (e.g., Error rate > 2% for 5 mins).
- `[MANDATORY]` Every alert must link directly to a specific operational **Runbook** detailing remediation steps.

---

## 31. BACKUP & RECOVERY (RPO / RTO)

- `[MANDATORY]` **Recovery Point Objective (RPO)**: Maximum acceptable data loss duration (Target: `< 1 hour` for databases).
- `[MANDATORY]` **Recovery Time Objective (RTO)**: Maximum acceptable recovery duration (Target: `< 30 minutes` to restore service).
- `[MANDATORY]` **Quarterly Restore Drills**: Test restoring database backups to staging environments to verify backup integrity.

---

## 32. DISASTER RECOVERY RUNBOOKS

Every production system must have documented procedures for:
1. **Primary Database Failure**: Promoting read-replicas or restoring from point-in-time snapshots.
2. **Cloud Region Outage**: Redirecting traffic via DNS/CDN to secondary regions.
3. **Expired SSL/TLS Certificate**: Emergency renewal command and fallback certificate provisioning.

---

## 33. PRODUCTION ROLLBACK STRATEGIES

- `[MANDATORY]` Every release plan must contain an explicit rollback command:
  ```bash
  # Deployment rollback procedure
  git checkout <previous-stable-tag>
  npm ci && npm run build
  # Or CDN/Cloud container image rollback to previous SHA
  ```
- `[MANDATORY]` Rollback procedures must execute in `< 5 minutes`.

---

## 34. FEATURE FLAGS & PROGRESSIVE ROLLOUTS

- `[RECOMMENDED]` Wrap high-risk features in feature toggles.
- `[MANDATORY]` Implement a **Kill Switch** for third-party integrations so failing external vendors can be deactivated without redeploying code.

---

## 35. CONFIGURATION & SECRET SEPARATION

```
┌─────────────────────────────────────────────────────────────┐
│ 1. CODE: Git repository (Universal, static)                 │
│ 2. CONFIG: Environment variables (Port, Log level, Regions) │
│ 3. SECRETS: KMS / Vault / Encrypted env (Private keys)      │
│ 4. DATA: Persistent storage & databases                     │
└─────────────────────────────────────────────────────────────┘
```

---

## 36. THIRD-PARTY SERVICE RESILIENCE

- `[MANDATORY]` **Circuit Breakers**: If an external API fails repeatedly, trip a circuit breaker to immediately return fallback data without stalling client threads.
- `[MANDATORY]` **Graceful Degradation**: If an optional analytics or recommendation service fails, the core application workflow must remain 100% operational.

---

## 37. CLOUD INFRASTRUCTURE COST CONTROL

- `[MANDATORY]` Set billing alerts and anomaly detection budgets in cloud provider consoles.
- `[MANDATORY]` Clean up unused build artifacts, container images, and temporary test databases.
- `[MANDATORY]` Use auto-scaling and serverless scale-to-zero configurations for non-production environments.

---

## 38. PRODUCTION SUPPORT & DIAGNOSTICS MODEL

### In-App Diagnostic Report Pattern
Provide users with an easy way to export sanitized system diagnostics when reporting bugs:
- Application Version
- Timestamp & Timezone
- Viewport Dimensions & DPR
- Operating System & Browser UserAgent
- Recent Sanitized Telemetry Log
- WebGL / LocalStorage Availability Status

---

## 39. INCIDENT MANAGEMENT (P0–P3 CLASSIFICATION)

| Severity | Definition | SLA / Response | Action Plan |
| :--- | :--- | :--- | :--- |
| **P0 — Critical** | Total system outage, data loss, active security breach | `< 15 minutes` | Immediate war room, page on-call, rollback or hotfix |
| **P1 — Major** | Core feature broken for large segment of users | `< 1 hour` | High priority fix, status page update |
| **P2 — Normal** | Non-critical feature broken, workaround available | `< 24 hours` | Schedule in next patch/sprint |
| **P3 — Minor** | Cosmetic issue, minor typo, edge-case UI glitch | Next Sprint | Standard backlog prioritization |

---

## 40. CHANGE MANAGEMENT & RISK ASSESSMENT

Before pushing changes to production, evaluate:
1. Does this touch database schemas?
2. Does this touch authentication or authorization logic?
3. Does this change dependencies or add new third-party vendors?
4. What is the verified rollback strategy?

---

## 41. TECHNICAL DOCUMENTATION STANDARDS

Every production repository must maintain:
- `[MANDATORY]` **README.md**: Prerequisites, local setup, test execution, production build commands.
- `[MANDATORY]` **ARCHITECTURE.md**: System architecture diagram, directory layout, core abstractions.
- `[MANDATORY]` **SECURITY.md**: Vulnerability disclosure policy and security contact information.

---

## 42. DEFINITION OF DONE (DOD)

A feature is complete ONLY when all checkboxes are verified:
- `[ ]` Implemented matching functional specifications.
- `[ ]` Code reviewed and approved.
- `[ ]` Responsive layout verified across small phone, tablet, and desktop viewports.
- `[ ]` Cross-browser verified (Chrome, Safari, Firefox, Edge).
- `[ ]` Unit and integration tests written and passing in CI.
- `[ ]` Error states, loading states, and edge cases handled.
- `[ ]` Security reviewed (No exposed secrets, inputs sanitized, auth verified).
- `[ ]` Accessibility reviewed (Keyboard navigation, contrast, labels).
- `[ ]` Performance budgets respected.
- `[ ]` Documentation updated.

---

## 43. PRODUCTION READINESS REVIEW (PRR) CHECKLIST

```
[ ] 1. Build succeeds with zero compiler/linter warnings.
[ ] 2. All automated tests pass (100% green CI pipeline).
[ ] 3. Security audit clean (0 high/critical vulnerabilities).
[ ] 4. HTTPS and security headers configured.
[ ] 5. Environment secrets injected via secure vault/KMS.
[ ] 6. Database backup verified and migration tested on staging.
[ ] 7. Error tracking and logging active.
[ ] 8. Health checks (/healthz, /readyz) functional.
[ ] 9. Rollback runbook documented and tested.
[ ] 10. Smoke test executed on staging environment.
```

---

## 44. POST-DEPLOYMENT VERIFICATION (PDV)

Immediately following a production deployment:
1. `[ ]` Verify homepage and critical login/signup flows load.
2. `[ ]` Execute one end-to-end transaction or primary workflow.
3. `[ ]` Check error monitoring dashboard for spikes in runtime exceptions.
4. `[ ]` Check API latency and database connection metrics.
5. `[ ]` Confirm CDN cache invalidation succeeded.

---

## 45. LONG-TERM MAINTENANCE & HEALTH ROUTINES

- `[ ]` **Weekly**: Triage error reports and dependency vulnerability alerts.
- `[ ]` **Monthly**: Review cloud spending, prune dead database records, and update dependencies.
- `[ ]` **Quarterly**: Run disaster recovery restore drill and review access permissions/API keys.
- `[ ]` **Annually**: Security penetration testing and comprehensive architecture review.

---

## 46. ARCHITECTURAL DECISION RECORDS (ADR)

Document major decisions in `docs/adr/YYYY-MM-DD-title.md`:
```markdown
# ADR-001: Selection of State Management Architecture

## Status
Accepted

## Context
Need a predictable, zero-leak state management system for multi-step workflows.

## Decision
Adopt explicit Finite State Machine pattern with immutable event logging.

## Consequences
- Positive: Predictable state transitions, eliminates impossible states.
- Trade-off: Requires defining state interfaces upfront.
```

---

## 47. FINAL AI ENGINEERING GATE

Before delivering any software project, answer:

```
[ ] 1. ARCHITECTURE: Is the architecture modular, maintainable, and loosely coupled?
[ ] 2. RESPONSIVENESS: Does it adapt gracefully from 320px micro-screens to 3440px ultrawide displays?
[ ] 3. RESILIENCE: Does it handle network loss, API timeouts, and storage errors gracefully?
[ ] 4. SECURITY: Are all secrets protected and is authorization enforced server-side?
[ ] 5. PERFORMANCE: Does it meet the defined performance budgets (LCP, INP, Bundle size)?
[ ] 6. ACCESSIBILITY: Is it operable via keyboard with clear contrast and focus indicators?
[ ] 7. OPERABILITY: Can engineers diagnose production issues using structured logs and error tracking?
[ ] 8. RECOVERABILITY: Can the deployment be rolled back in under 5 minutes if issues arise?
```

---

*Standard established and verified for universal production software engineering.*
