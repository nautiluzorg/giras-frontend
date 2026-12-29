import { Box, Button, Card, Chip, Divider, LinearProgress, Stack, Typography } from '@mui/material';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import HeadphonesOutlinedIcon from '@mui/icons-material/HeadphonesOutlined';
import LaptopMacOutlinedIcon from '@mui/icons-material/LaptopMacOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import PhoneIphoneOutlinedIcon from '@mui/icons-material/PhoneIphoneOutlined';
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import { Link } from 'react-router-dom';

import { usePageMeta } from '@/components/ui/usePageMeta';
import { PUBLIC_CONTAINER_SX } from '@/layouts/publicNav';

const BLUE = '#2563eb';

const FEATURES = [
  {
    icon: <LaptopMacOutlinedIcon />,
    color: '#2563eb',
    title: 'Engine CBT & Simulasi Terukur',
    description:
      'Mendukung pilihan ganda, pilihan kompleks, bobot TKP 1–5, menjodohkan, isian singkat, numerik, uraian, timer per seksi, kunci seksi linear, dan penanda ragu-ragu persisten.',
    footer: 'Simulasi terstruktur',
  },
  {
    icon: <HeadphonesOutlinedIcon />,
    color: '#7c3aed',
    title: 'Audio Listening & Multi-Media',
    description:
      'Dukungan soal wacana bersama, rumus matematika KaTeX tajam, gambar WebP, lampiran PDF, serta pemutar audio listening dengan batas putar yang dijaga server.',
    footer: 'Siap tes bahasa & khusus',
  },
  {
    icon: <BarChartOutlinedIcon />,
    color: '#0284c7',
    title: 'Diagnostik Topik & Psikometri CTT',
    description:
      'Laporan nilai total, skor terskala, analisis penguasaan per mata pelajaran/topik/kompetensi, profil multi-dimensi non-diagnostik, distribusi nilai, dan analisis butir soal CTT.',
    footer: 'Diagnostik mendalam',
  },
  {
    icon: <MenuBookOutlinedIcon />,
    color: '#4f46e5',
    title: 'Bank Soal Berversi & Blueprint',
    description:
      'Setiap soal berversi dengan metadata lengkap, review ber-rubrik, snapshot revisi yang tidak berubah (immutable), serta generator kisi-kisi (blueprint) otomatis.',
    footer: 'Integritas konten terjaga',
  },
  {
    icon: <SecurityOutlinedIcon />,
    color: '#059669',
    title: 'Integritas Ujian & Privasi UU PDP',
    description:
      'Deteksi pindah tab, kontrol fullscreen, blokir copy-paste, deteksi sesi ganda, pemantauan pengawas langsung, audit log menyeluruh, serta hak portabilitas & anonimisasi UU PDP.',
    footer: 'Aman & patuh regulasi',
  },
  {
    icon: <PhoneIphoneOutlinedIcon />,
    color: '#e11d48',
    title: 'Tahan Gangguan Jaringan & PWA',
    description:
      'Jawaban otomatis dicadangkan secara lokal saat koneksi terputus dan disinkronkan kembali begitu jaringan pulih. Responsif di laptop, tablet, maupun HP Android.',
    footer: 'Responsif multi-perangkat',
  },
];

const ADVANTAGES = [
  ['Alur Peserta yang Jelas', 'Pengalaman pengerjaan fokus dari petunjuk ujian, navigasi soal, hingga rapor pembahasan.'],
  ['Skoring Otomatis & Manual', 'Penilaian otomatis instan, penalti opsional, serta antrean koreksi uraian khusus guru/staf.'],
  ['Revisi Soal Immutable', 'Perubahan soal di masa depan tidak merusak riwayat nilai peserta yang sudah selesai.'],
  ['Katalog Tanpa Hard-Code', 'Seluruh jenjang, kategori, mata pelajaran, topik, dan kisi-kisi dikelola dinamis dari sistem.'],
  ['Non-CBT Readiness Tracker', 'Pencatatan progres mandiri untuk kesamaptaan, checklist berkas, dan pemetaan portofolio SNBP.'],
  ['Siap Ekosistem B2C & B2B', 'Satu fondasi untuk peserta mandiri, sekolah, bimbel, lembaga kursus, hingga perusahaan.'],
];

export default function FeaturesPage() {
  usePageMeta({
    title: 'Fitur & Analitik CBT',
    description:
      'Pelajari teknologi CBT GIRAS: audio listening, tahan gangguan jaringan, diagnostik topik, profil non-diagnostik, proctoring ringan, dan kepatuhan UU PDP.',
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
            background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 58%, #1d4ed8 100%)',
            color: '#fff',
            borderRadius: 0,
          }}
        >
          <Box sx={{ maxWidth: 820 }}>
            <Chip
              label="KEUNGGULAN TEKNOLOGI GIRAS"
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
              Teknologi CBT Modern &amp; Analitik Diagnostik Menyeluruh
            </Typography>
            <Typography sx={{ mt: 2, color: '#dbeafe', fontSize: { xs: '0.98rem', sm: '1.1rem' }, lineHeight: 1.8 }}>
              Dirancang agar peserta dapat fokus mengerjakan ujian tanpa hambatan teknis, sekaligus
              memberikan data evaluasi yang jelas bagi individu, pengajar, maupun organisasi.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1.5, mt: 3.5 }}>
              <Button
                component={Link}
                to="/packages"
                variant="contained"
                size="large"
                endIcon={<ArrowForwardOutlinedIcon />}
                sx={{ bgcolor: '#fff', color: '#1d4ed8', fontWeight: 800, '&:hover': { bgcolor: '#eff6ff' } }}
              >
                Lihat Paket Tryout
              </Button>
              <Button
                component={Link}
                to="/solusi"
                variant="outlined"
                size="large"
                sx={{ color: '#fff', borderColor: 'rgba(255,255,255,.45)', fontWeight: 700 }}
              >
                Pelajari Solusi B2B
              </Button>
            </Stack>
          </Box>
        </Box>
      </Box>

      {/* Feature Grid */}
      <Box component="section" sx={{ py: { xs: 7, md: 10 }, bgcolor: '#f8fafc' }}>
        <Box sx={PUBLIC_CONTAINER_SX}>
          <Box sx={{ maxWidth: 740, mx: 'auto', textAlign: 'center', mb: 6 }}>
            <Typography variant="overline" sx={{ color: BLUE, fontWeight: 900, letterSpacing: '.1em' }}>
              KAPABILITAS INTI
            </Typography>
            <Typography component="h2" sx={{ fontSize: { xs: '1.7rem', sm: '2.2rem' }, fontWeight: 900, mt: 0.5 }}>
              Fitur Unggulan Platform GIRAS
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(2,1fr)', lg: 'repeat(3,1fr)' },
              gap: 2.5,
            }}
          >
            {FEATURES.map((feature) => (
              <Card
                key={feature.title}
                sx={{
                  p: 3,
                  borderRadius: 3,
                  border: '1px solid #e2e8f0',
                  boxShadow: 'none',
                  transition: 'all .25s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 18px 30px -20px rgba(15,23,42,.3)',
                    borderColor: feature.color,
                  },
                }}
              >
                <Box
                  sx={{
                    width: 52,
                    height: 52,
                    display: 'grid',
                    placeItems: 'center',
                    borderRadius: 2,
                    bgcolor: `${feature.color}16`,
                    color: feature.color,
                    mb: 2,
                  }}
                >
                  {feature.icon}
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 900, mb: 1 }}>
                  {feature.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75, minHeight: 88 }}>
                  {feature.description}
                </Typography>
                <Divider sx={{ my: 2 }} />
                <Typography variant="caption" sx={{ color: feature.color, fontWeight: 900 }}>
                  {feature.footer}
                </Typography>
              </Card>
            ))}
          </Box>
        </Box>
      </Box>

      {/* Analytics Showcase */}
      <Box component="section" sx={{ py: { xs: 7, md: 10 }, bgcolor: '#0f172a', color: '#fff' }}>
        <Box sx={PUBLIC_CONTAINER_SX}>
          <Box sx={{ maxWidth: 740, mx: 'auto', textAlign: 'center', mb: 6 }}>
            <Chip
              label="DASHBOARD DIAGNOSTIK"
              size="small"
              sx={{
                mb: 1.5,
                bgcolor: 'rgba(96,165,250,.12)',
                color: '#93c5fd',
                border: '1px solid rgba(96,165,250,.3)',
                fontWeight: 800,
              }}
            />
            <Typography component="h2" sx={{ fontSize: { xs: '1.7rem', sm: '2.25rem' }, fontWeight: 900 }}>
              Bukan Sekadar Skor — Ubah Data Menjadi Arah Belajar
            </Typography>
            <Typography sx={{ mt: 1.5, color: '#cbd5e1', lineHeight: 1.8 }}>
              Pantau perkembangan skor dari waktu ke waktu, kenali topik terlemah, dan cetak rapor
              evaluasi lengkap dalam format PDF.
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: 'minmax(220px, .85fr) minmax(260px, 1fr) minmax(300px, 1.3fr)' },
              gap: 2,
              p: { xs: 2, sm: 3 },
              borderRadius: 4,
              bgcolor: 'rgba(30,41,59,.8)',
              border: '1px solid #334155',
            }}
          >
            <Box sx={{ p: 2.5, borderRadius: 3, bgcolor: 'rgba(15,23,42,.85)', border: '1px solid #334155' }}>
              <Typography variant="caption" sx={{ color: '#cbd5e1', fontWeight: 900, letterSpacing: '.08em' }}>
                PERFORMA KOMPETENSI
              </Typography>
              <Box
                sx={{
                  width: 148,
                  height: 148,
                  mx: 'auto',
                  my: 2.5,
                  p: 1.5,
                  borderRadius: '50%',
                  background: 'conic-gradient(#3b82f6 0 82%, #1e293b 82% 100%)',
                }}
              >
                <Box
                  sx={{
                    width: '100%',
                    height: '100%',
                    display: 'grid',
                    placeItems: 'center',
                    alignContent: 'center',
                    borderRadius: '50%',
                    bgcolor: '#0f172a',
                  }}
                >
                  <Typography sx={{ fontSize: '2rem', fontWeight: 900 }}>82%</Typography>
                  <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                    Skor rata-rata
                  </Typography>
                </Box>
              </Box>
              {[
                ['TWK', '78%', '#3b82f6'],
                ['TIU', '90%', '#34d399'],
                ['TKP', '82%', '#fbbf24'],
              ].map(([label, value, color]) => (
                <Box
                  key={label}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    p: 1,
                    mb: 0.75,
                    borderRadius: 1.5,
                    bgcolor: 'rgba(30,41,59,.7)',
                  }}
                >
                  <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: color }} />
                    {label}
                  </Typography>
                  <Typography variant="caption" sx={{ color, fontWeight: 900 }}>
                    {value}
                  </Typography>
                </Box>
              ))}
            </Box>

            <Box sx={{ p: 2.5, borderRadius: 3, bgcolor: 'rgba(15,23,42,.85)', border: '1px solid #334155' }}>
              <Typography variant="caption" sx={{ color: '#cbd5e1', fontWeight: 900, letterSpacing: '.08em' }}>
                ANALISIS TOPIK UJIAN
              </Typography>
              {[
                ['Aritmatika & Aljabar', 85, '#60a5fa'],
                ['Silogisme & Logika', 72, '#818cf8'],
                ['Verbal & Analogi', 68, '#fbbf24'],
                ['Geometri & Spasial', 92, '#34d399'],
                ['Penalaran Analitis', 75, '#38bdf8'],
              ].map(([label, value, color]) => (
                <Box key={String(label)} sx={{ mt: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.6 }}>
                    <Typography variant="caption" sx={{ color: '#cbd5e1' }}>
                      {label}
                    </Typography>
                    <Typography variant="caption" sx={{ color: String(color), fontWeight: 900 }}>
                      {value}%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={Number(value)}
                    sx={{
                      height: 7,
                      borderRadius: 10,
                      bgcolor: '#1e293b',
                      '& .MuiLinearProgress-bar': { bgcolor: String(color), borderRadius: 10 },
                    }}
                  />
                </Box>
              ))}
              <Box sx={{ mt: 3, p: 1.5, borderRadius: 2, bgcolor: '#1e293b', color: '#cbd5e1', fontSize: '0.75rem' }}>
                <PsychologyOutlinedIcon sx={{ fontSize: 16, verticalAlign: 'middle', color: '#fbbf24', mr: 0.5 }} />
                Fokuskan latihan pada <strong style={{ color: '#fff' }}>Verbal &amp; Analogi</strong> untuk
                memperkuat hasil berikutnya.
              </Box>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ p: 2.5, flex: 1, borderRadius: 3, bgcolor: 'rgba(15,23,42,.85)', border: '1px solid #334155' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="caption" sx={{ color: '#cbd5e1', fontWeight: 900, letterSpacing: '.08em' }}>
                    TREND SKOR
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#34d399', fontWeight: 900 }}>
                    ↗ +32 poin
                  </Typography>
                </Box>
                <Box sx={{ height: 155, mt: 2 }}>
                  <svg aria-hidden="true" width="100%" height="100%" viewBox="0 0 320 130" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="featuresTrend" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity=".45" />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path d="M 15 108 Q 70 95 120 75 T 220 48 T 305 16 L 305 115 L 15 115 Z" fill="url(#featuresTrend)" />
                    <polyline points="15,108 75,94 130,76 190,61 250,37 305,16" fill="none" stroke="#60a5fa" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="305" cy="16" r="5" fill="#f97316" stroke="#fff" strokeWidth="2" />
                  </svg>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.65rem' }}>
                  <span>OKT</span>
                  <span>NOV</span>
                  <span>DES</span>
                  <span>JAN</span>
                  <span>FEB</span>
                  <span>MAR</span>
                </Box>
              </Box>
              <Box sx={{ p: 2, borderRadius: 3, bgcolor: 'rgba(127,29,29,.35)', border: '1px solid rgba(244,63,94,.35)' }}>
                <Typography variant="caption" sx={{ color: '#fda4af', fontWeight: 900 }}>
                  PRIORITAS EVALUASI
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.75, color: '#e2e8f0', lineHeight: 1.6 }}>
                  Gunakan hasil diagnostik per topik &amp; kompetensi untuk menyusun jadwal latihan
                  yang lebih terarah.
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Advantages */}
      <Box component="section" sx={{ py: { xs: 7, md: 10 }, bgcolor: '#fff' }}>
        <Box sx={PUBLIC_CONTAINER_SX}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: 'minmax(300px, .8fr) minmax(0, 1.2fr)' },
              gap: 5,
              alignItems: 'center',
            }}
          >
            <Box
              sx={{
                p: { xs: 3, sm: 4 },
                borderRadius: 4,
                color: '#fff',
                background: 'linear-gradient(135deg, #1d4ed8, #0284c7)',
                boxShadow: '0 20px 45px -24px rgba(37,99,235,.75)',
              }}
            >
              <Typography variant="caption" sx={{ color: '#fde68a', fontWeight: 900, letterSpacing: '.14em' }}>
                KOMITMEN KUALITAS
              </Typography>
              <Typography sx={{ mt: 1, fontSize: { xs: '1.65rem', sm: '2.1rem' }, lineHeight: 1.2, fontWeight: 900 }}>
                Mengapa memilih GIRAS?
              </Typography>
              <Typography sx={{ mt: 2, color: '#dbeafe', lineHeight: 1.8 }}>
                Kami membangun ekosistem asesmen digital yang memprioritaskan kejelasan alur,
                integritas data, kepatuhan klaim, dan kenyamanan pengguna.
              </Typography>
              <Box sx={{ mt: 3, p: 2, borderRadius: 2.5, bgcolor: 'rgba(255,255,255,.14)', border: '1px solid rgba(255,255,255,.2)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ width: 44, height: 44, display: 'grid', placeItems: 'center', borderRadius: 1.5, bgcolor: '#fbbf24', color: '#0f172a' }}>
                    <EmojiEventsOutlinedIcon />
                  </Box>
                  <Box>
                    <Typography sx={{ fontWeight: 900 }}>Arsitektur Modular</Typography>
                    <Typography variant="caption" sx={{ color: '#dbeafe' }}>
                      Satu core engine untuk pendidikan, seleksi publik &amp; korporasi
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
              {ADVANTAGES.map(([title, description]) => (
                <Card key={title} sx={{ p: 2.25, borderRadius: 2.5, border: '1px solid #e2e8f0', boxShadow: 'none' }}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
                    <Box
                      sx={{
                        width: 28,
                        height: 28,
                        flexShrink: 0,
                        display: 'grid',
                        placeItems: 'center',
                        borderRadius: '50%',
                        bgcolor: '#dcfce7',
                        color: '#059669',
                      }}
                    >
                      <CheckCircleOutlinedIcon sx={{ fontSize: 17 }} />
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
                        {title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.6, lineHeight: 1.6 }}>
                        {description}
                      </Typography>
                    </Box>
                  </Box>
                </Card>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
