# GIRAS Frontend Architecture

> **Last updated**: 2026-12-12 (`main` — Phase 1, Phase 2, Phase 3 & Phase 4 100% complete)

## Purpose

GIRAS Frontend is a modular, domain-oriented React 19 + TypeScript SPA serving a unified B2C & B2B digital assessment & CBT platform across **Education (SD/SMP/SMA/SMK, TKA, Ujian Sekolah, UTBK-SNBT)**, **Government Selection (CPNS/PPPK/Kedinasan)**, **Institutional Schools & Bimbel**, **Corporate Recruitment (HRD)**, **Training/Course Institutions**, and **Specialized Assessment** (listening audio, non-diagnostic multi-dimensional profiling, Non-CBT readiness trackers & organization API/webhook integrations) — all powered by dynamic backend taxonomy and strict Bagian 14 compliance.

## Dependency Direction

```text
app (App.tsx, router, providers, public pages)
  └── layouts (AppLayout, AppSidebar, AppHeader, OrgSwitcher)
        └── domains (assessment/*, billing/*, organization/*, corporate/*, training/*, readiness/*)
              ├── components/ui (ErrorBoundary, ServerTablePagination, MathText, PageHeader, ...)
              └── core (api/axios, api/apiError, api/pagination, auth/*, hooks/*)
```

- `core/` and `components/ui/` contain reusable infrastructure and UI primitives with **zero domain imports**.
- Each domain (`domains/assessment`, `domains/billing`, `domains/organization`, `domains/corporate`, `domains/training`, `domains/readiness`) owns its own API client, TypeScript types, hooks, stores, components, and pages.
- Route-level pages are lazy-loaded via `React.lazy` in `src/app/router/routes.tsx`.

## Current Architecture Implementation

- **Application Shell & Resilience (`src/app/App.tsx`)**:
  - Composes `ThemeProvider` (MUI v9 light theme) → global `ErrorBoundary` → `QueryProvider` (TanStack Query v5) → `AppRouter`.
- **Transport, Error Handling & Pagination (`src/core/api/`)**:
  - `axios.ts`: canonical Axios client (`timeout: 20_000`, JWT Bearer interceptor, single-flight 401 refresh interceptor).
  - `apiError.ts`: normalized Indonesian error messages for DRF, offline, timeout (`ECONNABORTED`), and `X-Request-ID` tracing on 5xx responses.
  - `pagination.ts` + `components/ui/ServerTablePagination.tsx` + `core/hooks/useDebouncedValue.ts`: standard server-side pagination (`page`, `page_size`, `search`, `keepPreviousData`) across all table views.
- **Authentication, RBAC & UU PDP (`src/core/auth/`)**:
  - `authStore.ts`: Zustand token & profile persistence (`localStorage` / `sessionStorage`).
  - `AuthGuard.tsx`: `ProtectedRoute` (React 19 StrictMode-safe single-flight hydration via `/api/auth/me/`) and `RoleRoute` (`Participant`, `Author`, `Reviewer`, `Admin`).
  - `authApi.ts`: login, lifelong registration (default `GENERAL`), email verification, forgot/reset password, profile management, UU PDP personal data JSON portability export (`GET /api/auth/me/export-data/`), UU PDP account anonymization, and server-side JWT logout revocation (`POST /api/auth/logout/`).
- **Assessment & CBT Domain (`src/domains/assessment/`)**:
  - `catalog/`: dynamic taxonomy API client (`GET /api/catalog/taxonomy/`) eliminating hard-coded categories/levels.
  - `exam/`: exam catalog, detail, access-token start/resume dialog (`StartExamDialog`), and leaderboard.
  - `attempt/`: resilient CBT runner (`ExamAttemptPage` with instructions modal, `LINEAR_LOCKED_SECTION` stepper & server timer, keyboard shortcuts, `AttemptQuestionCard` supporting single/multi/TKP/text/numerical/essay/MATCHING, `ListeningAudioPlayer` with server-enforced `max_plays`, `ExamQuestionNavigator`, `offlineResponseQueue.ts`, `useExamProctoring.ts`, proctor heartbeat), live participant dashboard summary (`/api/attempts/dashboard-summary/`), paginated attempt history, and printable PDF result report with `ScaledScore`, `DimensionProfileCard` (non-diagnostic profiling + Bagian 14 disclaimer), topic/competency diagnostics & KaTeX (`MathText`).
  - `staff/`: AI Question Generator v2 with DB-driven prompt profiles, Question Bank & Review Queue (`QuestionReviewPage` including `MATCHING` editor & `QuestionAssetsPanel` multi-media upload, `QuestionIssueQueuePanel`, `QuestionBulkImportDialog`, WebP upload), Exam Management (`ExamSessionPanel`, `ScoreDistributionCard`, revision publish, blueprints, CTT analysis, CSV score export, proctoring audit), and `AdminAuditLogPage`.
- **Billing & Operations Domain (`src/domains/billing/`)**:
  - Live package catalog (`/packages` + `CatalogDialogs`), participant orders & B2C periodic subscriptions (`/orders` + `B2CSubscriptionSection`), admin payment approval & refund (`/staff/orders`), and admin business operations (`/staff/billing`).
- **Institutional B2B Domain (`src/domains/organization/`)**:
  - Multi-tenant context (`orgContextStore`, `OrgSwitcher`), tenant, subscription & API/Webhook integration management (`/org/:orgId/manage` + `OrgIntegrationsTab`, `/org/:orgId/subscription`, `/staff/organizations`), org question bank (`OrgQuestionBankPage` with `MATCHING` & global read-only toggle), org exams & sessions (`/org/:orgId/exams`, `/org/:orgId/my-sessions`), Live Proctor Console (`/org/:orgId/sessions/:sessionId/monitor`), essay grading queue (`/org/:orgId/grading`), and institutional academic reports (`/org/:orgId/reports`).
- **Corporate Recruitment Domain (`src/domains/corporate/`)**:
  - HR Recruitment portal (`/org/:orgId/recruitment`: requisitions, CBT/Non-CBT stages, candidate CSV bulk import, time-limited private invitations, competency framework & HR comparison report + CSV export) and public candidate runner (`/invite/:token` with anti-takeover guard).
- **Training & Internal Certificate Domain (`src/domains/training/`)**:
  - Trainer portal (`/org/:orgId/training`: programs, modules, individual/class enrollment, Pre/Post-Test Learning Gain analytics + CSV export, Bagian 14 non-official internal certificates with print preview & revoke), learner portal (`/org/:orgId/my-trainings`), and public PII-free verification (`/verify-certificate/:code`).
- **Non-CBT Readiness Domain (`src/domains/readiness/`)**:
  - Participant Non-CBT readiness tracker (`/readiness`: physical fitness/kesamaptaan, document/interview checklists & SNBP portfolio mapping with O(1) progress delta/target summaries and Bagian 14 disclaimer).
- **SEO & PWA (`index.html`, `public/`)**:
  - Indonesian SEO/OpenGraph metadata, `usePageMeta`, `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, and service worker (`sw.js`) caching static assets only (never `/api/`).

## Verification Checklist

```bash
npm test         # Vitest unit tests (21 files, 59 tests across core, assessment, billing, organization, corporate, training, readiness)
npm run lint     # ESLint (React 19 + TypeScript)
npm run build    # Type-check (tsc -b) + Vite production build
```
