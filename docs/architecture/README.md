# GIRAS Frontend Architecture

> **Last updated**: 2026-12-09 (`main`)

## Purpose

GIRAS Frontend is a modular, domain-oriented React 19 + TypeScript SPA serving a unified national assessment & CBT platform across **CPNS (SKD TWK/TIU/TKP)**, **UTBK-SNBT**, **Sekolah Kedinasan**, and **Sekolah (SD, SMP, SMA/SMK)** — all under one lifelong participant account.

## Dependency Direction

```text
app (App.tsx, router, providers, public pages)
  └── layouts (AppLayout, AppSidebar, AppHeader)
        └── domains (assessment/*, billing/*)
              ├── components/ui (ErrorBoundary, ServerTablePagination, MathText, PageHeader, ...)
              └── core (api/axios, api/apiError, api/pagination, auth/*, hooks/*)
```

- `core/` and `components/ui/` contain reusable infrastructure and UI primitives with **zero domain imports**.
- Each domain (`domains/assessment`, `domains/billing`) owns its own API client, TypeScript types, hooks, stores, components, and pages.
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
  - `authApi.ts`: login, lifelong registration (default `GENERAL`), email verification, forgot/reset password, profile management, UU PDP account anonymization, and server-side JWT logout revocation (`POST /api/auth/logout/`).
- **Assessment & CBT Domain (`src/domains/assessment/`)**:
  - `exam/`: exam catalog, detail, and leaderboard.
  - `attempt/`: resilient CBT runner (`ExamAttemptPage`, `AttemptQuestionCard`, `ExamQuestionNavigator`, `offlineResponseQueue.ts`, `useExamProctoring.ts`), live participant dashboard summary (`/api/attempts/dashboard-summary/`), paginated attempt history, and printable PDF result report with KaTeX (`MathText`).
  - `staff/`: AI Question Generator v2 with 9 Indonesian exam presets (`aiPresets.ts`, 4/5 options, TKP 1–5, KaTeX preview), Question Bank & Review Queue (`QuestionBulkImportDialog`, WebP upload), and Exam Management (revision publish, CTT analysis, CSV score export, proctoring audit).
- **Billing & Operations Domain (`src/domains/billing/`)**:
  - Live package catalog (`/packages` + `CatalogDialogs`), participant orders (`/orders`), admin payment approval (`/staff/orders`), and admin business operations (`/staff/billing` — executive analytics, package CRUD, batch 1–500 school code generator + CSV export).
- **SEO & PWA (`index.html`, `public/`)**:
  - Indonesian SEO/OpenGraph metadata, `usePageMeta`, `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, and service worker (`sw.js`) caching static assets only (never `/api/`).

## Verification Checklist

```bash
npm test         # Vitest unit tests (AuthGuard, apiError, AI presets, offline queue, attemptStore, billing)
npm run lint     # ESLint (React 19 + TypeScript)
npm run build    # Type-check (tsc -b) + Vite production build
```
