import { Box, Button, Card, CardContent, Chip, Divider, Stack, Typography } from '@mui/material';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import { Link as RouterLink } from 'react-router-dom';

import { usePageMeta } from '@/components/ui/usePageMeta';
import { useAuthStore } from '@/core/auth/authStore';
import { PUBLIC_CONTAINER_SX } from '@/layouts/publicNav';

const POLICY_SECTIONS = [
  {
    title: '1. Landasan Hukum & Ruang Lingkup',
    body: 'Kebijakan Privasi ini disusun mengacu pada Undang-Undang Republik Indonesia Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP). Kebijakan ini berlaku bagi seluruh peserta tryout (CPNS, UTBK-SNBT, Kedinasan, SD, SMP, SMA, maupun umum), pengajar, dan pengelola yang menggunakan layanan GIRAS Assessment Suite.',
  },
  {
    title: '2. Data Pribadi yang Dikumpulkan',
    body: 'Kami hanya mengumpulkan data yang relevan untuk penyelenggaraan asesmen digital secara transparan, meliputi: (a) data identitas akun seperti nama lengkap, username, dan alamat email; (b) data kontak opsional seperti nomor WhatsApp; (c) data profil pendidikan/target ujian seperti jenjang atau target asesmen, asal provinsi/kota, dan nama instansi/sekolah; serta (d) data aktivitas ujian seperti riwayat attempt, jawaban, skor subtes, dan waktu pengerjaan.',
  },
  {
    title: '3. Tujuan Pemrosesan Data',
    body: 'Data Anda diproses semata-mata untuk: (a) autentikasi dan keamanan akun; (b) penyelenggaraan simulasi CAT/CBT, penyimpanan jawaban otomatis, dan penilaian skor (termasuk pembobotan TKP/PG/isian); (c) penyajian analitik perkembangan belajar dan peringkat (leaderboard) secara terukur; serta (d) pengiriman verifikasi email, reset password, dan informasi resmi layanan.',
  },
  {
    title: '4. Penyimpanan, Keamanan & Retensi Data',
    body: 'Password disimpan dalam bentuk hash kriptografis satu arah (tidak pernah dalam teks biasa). Akses data dilindungi kontrol berbasis peran (RBAC) dan sesi JWT bertanggal kedaluwarsa. Data profil dan hasil ujian disimpan selama akun aktif atau sesuai kebutuhan audit akademik/institusi.',
  },
  {
    title: '5. Hak Subjek Data Berdasarkan UU PDP',
    body: 'Sesuai UU PDP, Anda berhak untuk: (a) mengakses dan melihat data pribadi Anda melalui halaman Pengaturan Profil; (b) memperbarui atau memperbaiki data profil kapan saja; (c) menarik persetujuan serta meminta penonaktifan dan anonimisasi akun secara mandiri melalui menu Pengaturan Profil > Zona Berbahaya (Nonaktifkan & Anonimkan Akun). Saat akun dinonaktifkan, identitas pribadi (nama, email, nomor telepon, domisili, dan instansi) dianonimkan sementara integritas statistik agregat ujian tetap terjaga.',
  },
  {
    title: '6. Ketentuan Penggunaan Layanan',
    body: 'Pengguna wajib memberikan informasi pendaftaran yang benar, menjaga kerahasiaan kredensial akun, serta tidak melakukan penyalinan, distribusi ilegal bank soal, atau manipulasi sistem ujian. Pelanggaran dapat mengakibatkan pembatasan atau penangguhan akses layanan.',
  },
];

export default function PrivacyPolicyPage() {
  usePageMeta({
    title: 'Kebijakan Privasi (UU PDP)',
    description: 'Kebijakan Privasi & Ketentuan Penggunaan GIRAS sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.',
  });
  const isAuthenticated = Boolean(useAuthStore((state) => state.accessToken));

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8fafc', py: { xs: 4, md: 6 } }}>
      <Box sx={PUBLIC_CONTAINER_SX}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 3 }}
        >
          <Button
            component={RouterLink}
            to={isAuthenticated ? '/app' : '/register'}
            startIcon={<ArrowBackOutlinedIcon />}
            variant="text"
            sx={{ fontWeight: 700 }}
          >
            {isAuthenticated ? 'Kembali ke Dashboard' : 'Kembali ke Pendaftaran'}
          </Button>
          <Chip
            icon={<ShieldOutlinedIcon />}
            label="Kepatuhan UU No. 27 Tahun 2022 (UU PDP) • Versi 1.0"
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 700 }}
          />
        </Stack>

        <Card sx={{ borderRadius: 4, border: '1px solid #e2e8f0' }} elevation={0}>
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Typography
              variant="overline"
              sx={{ color: '#2563eb', fontWeight: 800, letterSpacing: '.1em' }}
            >
              GIRAS ASSESSMENT SUITE
            </Typography>
            <Typography
              component="h1"
              variant="h4"
              sx={{ fontWeight: 900, letterSpacing: '-.02em', mt: 0.5, color: '#0f172a' }}
            >
              Kebijakan Privasi &amp; Ketentuan Penggunaan
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Berlaku efektif untuk seluruh pengguna platform GIRAS di wilayah Republik Indonesia.
            </Typography>

            <Divider sx={{ my: 3 }} />

            <Stack sx={{ gap: 3 }}>
              {POLICY_SECTIONS.map((section) => (
                <Box key={section.title}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0f172a', mb: 0.75 }}>
                    {section.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#334155', lineHeight: 1.8 }}>
                    {section.body}
                  </Typography>
                </Box>
              ))}
            </Stack>

            <Divider sx={{ my: 4 }} />

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              sx={{ justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' }, gap: 2 }}
            >
              <Typography variant="caption" color="text.secondary">
                Pertanyaan terkait pelindungan data pribadi dapat disampaikan melalui tim pengelola GIRAS.
              </Typography>
              <Stack direction="row" sx={{ gap: 1.5 }}>
                {!isAuthenticated && (
                  <Button component={RouterLink} to="/register" variant="contained">
                    Lanjut Daftar
                  </Button>
                )}
                <Button component={RouterLink} to={isAuthenticated ? '/profile' : '/login'} variant="outlined">
                  {isAuthenticated ? 'Kelola Data di Profil' : 'Masuk'}
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
