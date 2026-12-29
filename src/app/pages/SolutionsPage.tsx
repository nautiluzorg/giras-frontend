import { Box, Button, Card, Chip, Divider, Stack, Typography } from '@mui/material';
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import IntegrationInstructionsOutlinedIcon from '@mui/icons-material/IntegrationInstructionsOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import { Link } from 'react-router-dom';

import { usePageMeta } from '@/components/ui/usePageMeta';
import { PUBLIC_CONTAINER_SX } from '@/layouts/publicNav';

const PLANS = [
  {
    label: 'B2C • INDIVIDU',
    title: 'Paket Mandiri & Langganan',
    description:
      'Cocok untuk siswa, mahasiswa, dan pelamar seleksi yang ingin berlatih mandiri dengan diagnostik topik & tren skor.',
    color: '#2563eb',
    button: 'Lihat Katalog Paket',
    to: '/packages',
    points: [
      'Akses paket tryout gratis, satuan, bundel & langganan berkala',
      'Klaim kode voucher diskon atau kode akses sekolah/bimbel',
      'Rapor evaluasi PDF, pembahasan KaTeX & tracker Readiness Non-CBT',
      'Peringkat dengan kontrol privasi (opt-out nama publik)',
    ],
  },
  {
    label: 'B2B • SEKOLAH & BIMBEL',
    title: 'Portal Institusi Pendidikan',
    description:
      'Solusi multi-tenant lengkap untuk sekolah dan bimbingan belajar multi-cabang dengan kontrol penuh guru & pengawas.',
    color: '#fbbf24',
    button: 'Daftar Akun Institusi',
    to: '/register',
    highlight: true,
    points: [
      'Manajemen cabang, kelas/rombel & import massal siswa via CSV',
      'Bank soal privat institusi + opsi akses bank soal global',
      'Sesi ujian reguler, susulan & remedial dengan token akses',
      'Konsol Pengawas Langsung (tambah waktu & paksa selesai) + koreksi uraian',
    ],
  },
  {
    label: 'CORPORATE & TRAINING',
    title: 'Rekrutmen HRD & Lembaga Kursus',
    description:
      'Asesmen kandidat kerja terisolasi, pre/post-test pelatihan, hingga integrasi sistem internal lewat API Key & Webhook.',
    color: '#059669',
    button: 'Mulai Sekarang',
    to: '/register',
    points: [
      'Manajemen lowongan, tahapan CBT/Non-CBT & tautan undangan privat',
      'Competency Fit Score & Laporan HR Export CSV Excel-ready',
      'Program pelatihan, analitik Learning Gain & sertifikat internal non-resmi',
      'API Keys (SHA-256) & Signed Webhooks (HMAC-SHA256) terisolasi tenant',
    ],
  },
];

const B2B_PILLARS = [
  {
    icon: <ApartmentOutlinedIcon />,
    title: 'Isolasi Data Multi-Tenant',
    description:
      'Setiap sekolah, bimbel, atau perusahaan memiliki ruang kerja, bank soal, ujian, dan laporan yang terisolasi penuh dengan 7 peran scoped.',
  },
  {
    icon: <GroupsOutlinedIcon />,
    title: 'Rekrutmen & Evaluasi Kandidat',
    description:
      'Kandidat eksternal masuk lewat tautan undangan privat berbatas waktu tanpa pernah melihat data internal organisasi.',
  },
  {
    icon: <WorkspacePremiumOutlinedIcon />,
    title: 'Learning Gain & Sertifikat Internal',
    description:
      'Ukur peningkatan belajar dari Pre-Test ke Post-Test dan terbitkan bukti kelulusan pelatihan internal dengan verifikasi kode publik tanpa PII.',
  },
  {
    icon: <IntegrationInstructionsOutlinedIcon />,
    title: 'API Keys & Signed Webhooks',
    description:
      'Hubungkan GIRAS ke SIAKAD, LMS, atau HRIS organisasi menggunakan API Key ter-hash dan webhook bertanda tangan HMAC-SHA256.',
  },
];

export default function SolutionsPage() {
  usePageMeta({
    title: 'Solusi B2C, Sekolah, Bimbel & Corporate',
    description:
      'Model layanan fleksibel GIRAS untuk peserta individu, sekolah, bimbel, lembaga kursus/pelatihan, dan rekrutmen corporate HRD.',
  });

  return (
    <Box sx={{ bgcolor: '#f8fafc', color: '#0f172a' }}>
      {/* Hero / TopBanner */}
      <Box component="section" sx={{ pt: { xs: 2, md: 3 } }}>
        <Box
          sx={{
            ...PUBLIC_CONTAINER_SX,
            py: { xs: 5, md: 7.5 },
            px: { xs: 2.5, sm: 4, md: 5 },
            background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #0369a1 100%)',
            color: '#fff',
            borderRadius: 0,
          }}
        >
          <Box sx={{ maxWidth: 820 }}>
            <Chip
              label="SOLUSI & PENAWARAN FLEKSIBEL"
              size="small"
              sx={{
                bgcolor: 'rgba(251,191,36,.18)',
                color: '#fcd34d',
                border: '1px solid rgba(251,191,36,.35)',
                fontWeight: 900,
                letterSpacing: '.06em',
              }}
            />
            <Typography
              component="h1"
              sx={{
                mt: 2,
                fontSize: { xs: '1.9rem', sm: '2.6rem', md: '3rem' },
                fontWeight: 900,
                lineHeight: 1.15,
                letterSpacing: '-.03em',
              }}
            >
              Dirancang Tumbuh dari Tryout Mandiri hingga Skala Institusi &amp; Enterprise
            </Typography>
            <Typography sx={{ mt: 2, color: '#dbeafe', fontSize: { xs: '0.98rem', sm: '1.1rem' }, lineHeight: 1.8 }}>
              Pilih skema yang paling sesuai untuk kebutuhan belajar mandiri, penyelenggaraan ujian
              sekolah/bimbel, pelatihan, atau asesmen rekrutmen perusahaan.
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Pricing / Business Model Cards */}
      <Box component="section" sx={{ py: { xs: 7, md: 10 } }}>
        <Box sx={PUBLIC_CONTAINER_SX}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(3,1fr)' },
              gap: 3,
              alignItems: 'stretch',
            }}
          >
            {PLANS.map((plan) => (
              <Card
                key={plan.title}
                sx={{
                  p: 3.5,
                  borderRadius: 3.5,
                  color: plan.highlight ? '#fff' : '#0f172a',
                  bgcolor: plan.highlight ? '#0f1f4b' : '#fff',
                  border: plan.highlight ? '2px solid #2563eb' : '1px solid #e2e8f0',
                  boxShadow: plan.highlight ? '0 20px 40px -20px rgba(37,99,235,.55)' : 'none',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  {plan.highlight && (
                    <Chip
                      label="Paling populer"
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: -13,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        bgcolor: '#fbbf24',
                        color: '#0f172a',
                        fontWeight: 900,
                      }}
                    />
                  )}
                  <Chip
                    label={plan.label}
                    size="small"
                    sx={{
                      bgcolor: plan.highlight ? '#1d4ed8' : `${plan.color}18`,
                      color: plan.highlight ? '#fff' : plan.color,
                      fontWeight: 900,
                    }}
                  />
                  <Typography sx={{ mt: 2, fontSize: '1.45rem', fontWeight: 900 }}>
                    {plan.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ mt: 1, color: plan.highlight ? '#cbd5e1' : '#64748b', lineHeight: 1.7, minHeight: 60 }}
                  >
                    {plan.description}
                  </Typography>
                  <Divider sx={{ my: 2.5, borderColor: plan.highlight ? '#334155' : '#e2e8f0' }} />
                  <Stack spacing={1.25}>
                    {plan.points.map((item) => (
                      <Typography
                        key={item}
                        variant="body2"
                        sx={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 1,
                          color: plan.highlight ? '#e2e8f0' : '#475569',
                        }}
                      >
                        <CheckCircleOutlinedIcon sx={{ fontSize: 18, color: plan.color, mt: 0.2, flexShrink: 0 }} />
                        <span>{item}</span>
                      </Typography>
                    ))}
                  </Stack>
                </Box>

                <Button
                  component={Link}
                  to={plan.to}
                  fullWidth
                  variant={plan.highlight ? 'contained' : 'outlined'}
                  endIcon={<ArrowForwardOutlinedIcon />}
                  sx={{
                    mt: 3,
                    py: 1.25,
                    fontWeight: 800,
                    color: plan.highlight ? '#0f172a' : plan.color,
                    bgcolor: plan.highlight ? '#fbbf24' : 'transparent',
                    borderColor: plan.color,
                    '&:hover': { bgcolor: plan.highlight ? '#fcd34d' : `${plan.color}10` },
                  }}
                >
                  {plan.button}
                </Button>
              </Card>
            ))}
          </Box>
        </Box>
      </Box>

      {/* B2B Deep Capabilities */}
      <Box component="section" sx={{ py: { xs: 6, md: 9 }, bgcolor: '#fff', borderTop: '1px solid #e2e8f0' }}>
        <Box sx={PUBLIC_CONTAINER_SX}>
          <Box sx={{ maxWidth: 700, mb: 4 }}>
            <Typography variant="overline" sx={{ color: '#2563eb', fontWeight: 900, letterSpacing: '.1em' }}>
              KAPABILITAS INSTITUSI &amp; ENTERPRISE
            </Typography>
            <Typography component="h2" sx={{ fontSize: { xs: '1.6rem', sm: '2.1rem' }, fontWeight: 900, mt: 0.5 }}>
              Fondasi Siap Pakai untuk Organisasi Modern
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4,1fr)' },
              gap: 2.5,
            }}
          >
            {B2B_PILLARS.map((pillar) => (
              <Card key={pillar.title} sx={{ p: 3, borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: 'none' }}>
                <Box
                  sx={{
                    width: 46,
                    height: 46,
                    borderRadius: 2,
                    bgcolor: '#eff6ff',
                    color: '#2563eb',
                    display: 'grid',
                    placeItems: 'center',
                    mb: 2,
                  }}
                >
                  {pillar.icon}
                </Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 1 }}>
                  {pillar.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                  {pillar.description}
                </Typography>
              </Card>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
