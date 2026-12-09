# GIRAS Frontend (Assessment Suite Indonesia)

> **Catatan terakhir diperbarui**: 2026-12-09 (`main`)

Frontend React 19 + TypeScript + Vite 8 untuk platform tryout & asesmen digital **GIRAS** (CPNS SKD/SKB, UTBK-SNBT, Sekolah Kedinasan, dan SD/SMP/SMA). Terintegrasi penuh dengan `giras-backend` (Django 6.1 + DRF + JWT RBAC).

## Tech Stack

- **Core**: React 19, TypeScript, Vite 8 (Rolldown), React Router v7 (`React.lazy` route code-splitting)
- **UI**: Material UI (MUI v9) + Emotion + KaTeX (`MathText` untuk rumus matematika)
- **State & Data**: TanStack React Query v5 (server state), Zustand v5 (auth & CBT local state), Axios (JWT auto-refresh interceptor)
- **Production Runtime**: Multi-stage Docker + Nginx reverse proxy (`nginx/default.conf`)

## Fitur Utama yang Sudah Terimplementasi

### 1. Autentikasi Publik, RBAC & Kepatuhan UU PDP
- Registrasi publik (`/register`), login username/email (`/login`), verifikasi email (`/verify-email`), lupa/reset password (`/forgot-password`, `/reset-password`), pengaturan profil & ubah password (`/profile`), anonimisasi akun sesuai **UU No. 27 Tahun 2022 (UU PDP)**, dan halaman Kebijakan Privasi (`/privacy`).
- Proteksi rute berbasis role (`Participant`, `Author`, `Reviewer`, `Admin`) di `src/core/auth/AuthGuard.tsx`.

### 2. Ruang Ujian CBT Tahan Gangguan Jaringan & Anti-Curang
- **Simulasi CAT (`/attempts/:attemptId`)**: timer real-time, navigator soal, tandai ragu-ragu, pengatur ukuran font, wacana stimulus bersama, gambar WebP, pilihan ganda/kompleks, TKP bobot 1–5, isian singkat, numerik, dan esai.
- **KaTeX Math Renderer**: komponen `src/components/ui/MathText.tsx` merender rumus inline (`$...$`, `\(...\)`) dan blok (`$$...$$`, `\[...\]`).
- **Offline Auto-Save Retry Queue**: jawaban dicadangkan otomatis di `localStorage` (`offlineResponseQueue.ts`), auto-sync saat koneksi kembali, tombol sinkron manual, dan proteksi submit/tutup tab.
- **Integritas & Proctoring Ringan**: hook `useExamProctoring.ts` memantau perpindahan tab, keluar fullscreen, blokir copy-paste/klik kanan, deteksi sesi ganda, indikator pelanggaran real-time, dan auto-submit bila mencapai batas.
- **Rapor Hasil & Cetak PDF (`/attempts/:attemptId/result`)**: skor total, rapor per subtest + passing grade, pembahasan KaTeX, peringkat nasional, dan tombol **Cetak Rapor / PDF** (`@media print`).

### 3. Katalog Paket, Voucher/Kode Sekolah & Pembayaran Fleksibel
- **Katalog Paket Live (`/packages`)**: filter kategori & harga, klaim paket gratis instan, **Klaim Kode Akses Sekolah/Bimbel**, dan checkout dengan preview voucher diskon + instruksi transfer bank/QRIS manual & konfirmasi WhatsApp (atau redirect Midtrans Snap saat diaktifkan).
- **Pesanan Saya (`/orders`)**: pantau invoice, kirim referensi transfer manual, batalkan pesanan, atau langsung buka daftar ujian.

### 4. Workspace Internal Staff & Admin
- **AI Question Generator (`/staff/ai-generation`)** — generate draf soal via Gemini API.
- **Bank Soal, Review, Bulk Import & Upload WebP (`/staff/questions`)** — authoring manual + upload gambar otomatis WebP, **Import Massal CSV/Excel (`.xlsx`)** + download template & dry run, review rubrik, publish/retire.
- **Manajemen Exam, CTT, Export CSV & Proctoring Audit (`/staff/exams`)** — buat exam (+ kebijakan anti-curang), freeze snapshot revision, analisis psikometri CTT, **Export Rekap Nilai CSV**, dan tabel **Audit Integritas/Proctoring**.
- **Verifikasi Pembayaran Admin (`/staff/orders`)** — approve/batalkan transfer manual (otomatis membuka akses ujian peserta).
- **Operasional Bisnis, Paket, Batch Voucher & Analytics (`/staff/billing`)** — Executive Analytics, CRUD paket tryout, dan generator batch 1–500 kode akses sekolah + export CSV.

### 5. SEO Publik & PWA Installable (Android / Mobile Indonesia)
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
│   ├── assessment/ Exam list/detail, CBT attempt + offline queue + proctoring, staff workspace
│   └── billing/    Katalog API, OrdersPage, AdminOrdersPage, AdminBillingOpsPage
├── layouts/        AppLayout, AppSidebar, AppHeader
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
npm test         # Unit test Vitest (16 tests: AuthGuard, apiError, AI presets, offline queue, attempt store, billing)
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
