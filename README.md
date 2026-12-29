# GIRAS Frontend (Assessment Suite Indonesia)

> **Catatan terakhir diperbarui**: 2026-12-29 (`main` — Multi-Page Publik, Unified `TopNavbar`, dan Billing Package Catalog selesai)

Frontend React 19 + TypeScript + Vite 8 untuk platform asesmen & CBT digital **GIRAS** (B2C & B2B: Pendidikan SD/SMP/SMA, TKA, Ujian Sekolah, UTBK-SNBT, CPNS/PPPK/Kedinasan, Portal Sekolah & Bimbel, Rekrutmen Corporate/HRD, Lembaga Kursus/Pelatihan, serta Specialized Assessment — audio listening, profil multi-dimensi non-diagnostik & tracker Non-CBT). Terintegrasi penuh dengan `giras-backend` (Django 6.1 + DRF + JWT RBAC multi-tenant).

## Tech Stack

- **Core**: React 19, TypeScript, Vite 8 (Rolldown), React Router v7 (`React.lazy` route code-splitting)
- **UI**: Material UI (MUI v9) + Emotion + `@fontsource/poppins` (self-hosted font utama) + lazy-loaded KaTeX (`MathText` untuk rumus matematika)
- **State & Data**: TanStack React Query v5 (server state), Zustand v5 (auth & CBT local state), Axios (JWT auto-refresh interceptor)
- **Production Runtime**: Multi-stage Docker + Nginx reverse proxy (`nginx/default.conf`)

## Fitur Utama yang Sudah Terimplementasi

### 1. Autentikasi Publik, RBAC & Kepatuhan UU PDP
- Registrasi publik (`/register`), login username/email (`/login`, auto-redirect ke `/app` bila sudah login), verifikasi email (`/verify-email`), lupa/reset password (`/forgot-password`, `/reset-password`), pengaturan profil full-width + **upload/hapus foto profil (avatar WebP)** + ubah password (`/profile`), **unduh data pribadi JSON (Hak Portabilitas Data UU PDP)**, anonimisasi akun sesuai **UU No. 27 Tahun 2022 (UU PDP)**, dan halaman Kebijakan Privasi (`/privacy`).
- **Arsitektur Multi-Page Publik & Unified Fixed `TopNavbar`**: Halaman publik terpisah (`/`, `/packages`, `/fitur`, `/kategori`, `/solusi`) dengan satu header identik (`TopNavbar`, fixed `72px`) yang dipakai bersama di `PublicLayout` maupun `AppLayout` (lengkap dengan menu publik, kolom pencarian global, dan kontrol akun/avatar).
- Proteksi rute berbasis role (`Participant`, `Author`, `Reviewer`, `Admin`) di `src/core/auth/AuthGuard.tsx`.

### 2. Ruang Ujian CBT Tahan Gangguan Jaringan, Audio Listening & Anti-Curang
- **Simulasi CAT (`/attempts/:attemptId`)**: timer real-time & **per-section timer / kunci seksi linear (`LINEAR_LOCKED_SECTION`)**, modal instruksi sebelum mulai, **navigasi keyboard (`←`/`→`, `A–E`/`1–5`, `R`)**, navigator soal, tandai ragu-ragu persisten, pengatur ukuran font, wacana stimulus bersama, **pemutar audio listening (`ListeningAudioPlayer`) dengan batas putar `max_plays` terverifikasi server**, gambar WebP & lampiran PDF, pilihan ganda/kompleks, TKP bobot 1–5, **menjodohkan (`MATCHING`)**, isian singkat, numerik, esai, penalti `PENALTY`, dan heartbeat pengawas.
- **KaTeX Math Renderer**: komponen `src/components/ui/MathText.tsx` merender rumus inline (`$...$`, `\(...\)`) dan blok (`$$...$$`, `\[...\]`).
- **Offline Auto-Save Retry Queue**: jawaban dicadangkan otomatis di `localStorage` (`offlineResponseQueue.ts`), auto-sync saat koneksi kembali, tombol sinkron manual, dan proteksi submit/tutup tab.
- **Integritas & Proctoring Ringan**: hook `useExamProctoring.ts` memantau perpindahan tab, keluar fullscreen, blokir copy-paste/klik kanan, deteksi sesi ganda, indikator pelanggaran real-time, dan auto-submit bila mencapai batas.
- **Rapor Hasil, `ScaledScore`, Profil Non-Diagnostik & Cetak PDF (`/attempts/:attemptId/result`)**: skor total & **`scaled_score`**, rapor per subtest + passing grade, **kartu profil multi-dimensi non-diagnostik (`DimensionProfileCard` + disclaimer Bagian 14)**, pembahasan KaTeX, peringkat nasional, dan tombol **Cetak Rapor / PDF** (`@media print`).

### 3. Katalog Paket, Langganan Berkala B2C, Voucher & Pembayaran Fleksibel
- **Katalog Paket Live (`/packages`)**: filter kategori & harga, klaim paket gratis instan, **Klaim Kode Akses Sekolah/Bimbel**, dan checkout dengan preview voucher diskon + instruksi transfer bank/QRIS manual & konfirmasi WhatsApp (atau redirect Midtrans Snap saat diaktifkan).
- **Pesanan & Langganan B2C (`/orders`)**: pantau invoice, kirim referensi transfer manual, batalkan pesanan, serta **kelola Langganan Berkala B2C (`B2CSubscriptionSection`)** untuk akses paket `PUBLIC` periodik.

### 4. Workspace Internal Staff & Admin
- **AI Question Generator (`/staff/ai-generation`)** — generate draf soal via Gemini API.
- **Bank Soal, Multi-Asset, Review, Bulk Import & Upload WebP (`/staff/questions`)** — authoring manual (termasuk editor 2 kolom `MATCHING`, **`QuestionAssetsPanel` multi-media audio/PDF/gambar** & master data dinamis) + upload gambar otomatis WebP, **Import Massal CSV/Excel (`.xlsx`)** + download template & dry run, review rubrik, antrean laporan soal bermasalah, publish/retire.
- **Manajemen Exam, Distribusi Skor, CTT, Export CSV & Proctoring Audit (`/staff/exams`)** — buat exam (+ kebijakan anti-curang, instruksi, `navigation_mode` & `scaling_config`), freeze snapshot revision, **kartu distribusi nilai & kuartil (`ScoreDistributionCard`)**, analisis psikometri CTT, **Export Rekap Nilai CSV**, dan tabel **Audit Integritas/Proctoring**.
- **Verifikasi Pembayaran Admin (`/staff/orders`)** — approve/batalkan transfer manual (otomatis membuka akses ujian peserta).
- **Operasional Bisnis, Paket, Batch Voucher, Audit Log & Organisasi B2B (`/staff/billing`, `/staff/audit-logs`, `/staff/organizations`)** — Executive Analytics, CRUD paket tryout, generator batch 1–500 kode akses + export CSV, audit log diff viewer, dan manajemen tenant/langganan B2B.

### 5. Portal Multi-Tenant B2B (Sekolah, Bimbel, Corporate, Training) & Readiness Non-CBT
- **Organisasi & Sekolah/Bimbel (`/org/:orgId/...`)**: context switcher multi-organisasi, manajemen cabang/anggota/import CSV/kelas & **Tab Integrasi & Webhook (`OrgIntegrationsTab` — API Keys SHA-256 & Signed Webhooks `HMAC-SHA256` + test ping + log pengiriman)** (`/manage`), kuota langganan (`/subscription`), bank soal institusi + akses read-only bank global (`/questions`), ujian `ORG_ONLY` & sesi reguler/susulan/remedial (`/exams`, `/my-sessions`), **Live Proctor Console** (`/sessions/:sessionId/monitor` + tambah waktu & paksa selesai), antrean koreksi uraian (`/grading`), serta laporan akademik & ranking internal (`/reports`).
- **Rekrutmen Corporate & HRD (`/org/:orgId/recruitment`, `/invite/:token`)**: manajemen lowongan (`JobRequisition`), tahapan seleksi CBT & Non-CBT, daftar kandidat + bulk CSV import, undangan privat berbatas waktu dengan anti-takeover guard & auto-provision JWT, *Competency Framework*, serta laporan HR & *Competency Fit Score* + export CSV (patuh disclaimer Bagian 11/14).
- **Lembaga Kursus & Training (`/org/:orgId/training`, `/org/:orgId/my-trainings`, `/verify-certificate/:code`)**: program & modul pelatihan CBT/Non-CBT, enrollment individu & batch kelas, analitik *Learning Gain* (`Pre-Test` vs `Post-Test` + Hake's normalized gain + CSV export), penerbitan/pencabutan & cetak **Sertifikat Internal Non-Resmi** (patuh Bagian 14), dan verifikasi publik tanpa PII sensitif.
- **Readiness & Tracker Non-CBT (`/readiness`)**: pencatatan progres mandiri Non-CBT (latihan kesamaptaan/kebugaran, checklist berkas/wawancara, dan pemetaan portofolio SNBP) lengkap dengan ringkasan delta/target dan disclaimer Bagian 14 (`is_cbt_replacement=False`).

### 6. SEO Publik & PWA Installable (Android / Mobile Indonesia)
- Metadata bahasa Indonesia (`lang="id"`), OpenGraph & Twitter Card di `index.html`, hook `usePageMeta` per rute publik, `public/robots.txt`, dan `public/sitemap.xml`.
- **PWA (`public/manifest.webmanifest`, ikon 192/512 PNG, `public/sw.js`)**: dapat di-install langsung ke layar utama HP Android dari Chrome, dengan caching aset statis Vite (tanpa pernah men-cache `/api/`).

## Struktur Direktori

```text
src/
├── app/            Router (React.lazy), konfigurasi env, halaman publik, Dashboard & Profile
├── assets/         Aset gambar terkompresi WebP
├── components/ui/  Komponen UI generik (ErrorBoundary, ServerTablePagination, LoadingState, ErrorState, PageHeader, MathText)
├── core/           Axios JWT interceptor (+ timeout 20s & X-Request-ID), pagination types, useDebouncedValue, authStore, AuthGuard, authApi
├── domains/
│   ├── assessment/   Katalog taxonomy dinamis, Exam list/detail, CBT attempt (MATCHING, audio listening, linear section, shortcuts) + profil non-diagnostik + staff workspace + distribusi nilai
│   ├── billing/      Katalog API, OrdersPage (+ B2CSubscriptionSection), AdminOrdersPage, AdminBillingOpsPage
│   ├── organization/ Multi-tenant switcher, cabang/anggota/kelas, integrasi API Keys & Signed Webhooks, bank soal & ujian institusi, Live Proctor, grading uraian, laporan & langganan B2B
│   ├── corporate/    Portal Rekrutmen HRD (lowongan, tahapan, kandidat, undangan, competency fit & laporan HR) + PublicInvitationPage (/invite/:token)
│   ├── training/     Portal Training & Kursus (program, modul, enrollment, Learning Gain, sertifikat internal non-resmi) + PublicCertificateVerifyPage
│   └── readiness/    Portal Non-CBT Readiness Tracker (/readiness — kesamaptaan, checklist berkas/wawancara & pemetaan SNBP)
├── layouts/        TopNavbar (unified fixed header), PublicLayout, PublicNavLinks, PublicFooter, BrandLogo, BackOfficeTopBar, AppLayout, AppSidebar
└── theme/          Tema MUI
```

## Konfigurasi Environment

Salin `.env.example` menjadi `.env.development` (lokal) atau set build arg saat Docker build:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

## Perintah Pengembangan & Build

```bash
npm install
npm run dev      # Jalankan dev server Vite (http://localhost:5173)
npm run lint     # ESLint (React 19 + TypeScript)
npm test         # Unit test Vitest (25 file, 69 tests: AuthGuard, ProfileAvatar, apiError, taxonomy, AI presets, offline queue, attemptStore + MATCHING, audio listening, score distribution, billing, organization + integrations, corporate, training, readiness)
npm run build    # Type-check (tsc -b) + Vite production build
npm run preview  # Preview hasil build lokal
```

## Pembaruan Robustness & UX
- **Live Participant Dashboard (`/app`)**: Terhubung penuh ke `GET /api/attempts/dashboard-summary/` (tanpa data dummy), menampilkan tombol lanjut ujian aktif, KPI real, tren skor SVG, diagnostik subtes, paket aktif, dan papan peringkat terbaru.
- **Anti-Crash & Ketahanan Jaringan**: Global React `ErrorBoundary`, Axios timeout (`20s`), penanganan ramah saat offline/timeout, serta pelampiran `X-Request-ID` pada pesan error 5xx.
- **Server-Side Table Pagination**: Seluruh tabel data & bank soal memakai `ServerTablePagination` + pencarian server-side ter-debounce (`keepPreviousData`).
- **AI Question Generator Standar Nasional**: 9 preset 1-klik (CPNS TWK/TIU/TKP 1–5, UTBK, Kedinasan, SD/SMP/SMA), pemilih kategori/bank soal, dan pratinjau KaTeX + skor bobot.
- **Logout Revocation & UX**: Logout memanggil `POST /api/auth/logout/` untuk blacklist refresh token, form registrasi bebas jenjang seumur hidup, dan header kontras tinggi.

Untuk deployment produksi bersama `giras-backend` via Docker Compose & Nginx, lihat [Dockerfile](Dockerfile), [nginx/default.conf](nginx/default.conf), dan `giras-backend/docs/DEPLOYMENT.md`.
