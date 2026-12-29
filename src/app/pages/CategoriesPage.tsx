import { useState } from 'react';

import { Alert, Box, Button, Card, Chip, Stack, Typography } from '@mui/material';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import { Link } from 'react-router-dom';

import LoadingState from '@/components/ui/LoadingState';
import { usePageMeta } from '@/components/ui/usePageMeta';
import { useCatalogTaxonomy } from '@/domains/assessment/catalog/hooks/useCatalogTaxonomy';
import { PUBLIC_CONTAINER_SX } from '@/layouts/publicNav';

const PALETTE = ['#2563eb', '#4f46e5', '#0284c7', '#059669', '#d97706', '#e11d48', '#7c3aed', '#0f766e'];

const FALLBACK_CATEGORIES = [
  { code: 'CPNS', name: 'Simulasi SKD & SKB CPNS', market_category_code: 'GOVERNMENT_SELECTION' },
  { code: 'PPPK', name: 'Simulasi Persiapan PPPK', market_category_code: 'GOVERNMENT_SELECTION' },
  { code: 'UTBK', name: 'Tryout UTBK-SNBT', market_category_code: 'EDUCATION' },
  { code: 'KEDINASAN', name: 'Persiapan Sekolah Kedinasan', market_category_code: 'GOVERNMENT_SELECTION' },
  { code: 'TKA', name: 'Tes Kemampuan Akademik (TKA)', market_category_code: 'EDUCATION' },
  { code: 'UJIAN_SEKOLAH', name: 'Ujian Internal Sekolah', market_category_code: 'EDUCATION' },
];

export default function CategoriesPage() {
  usePageMeta({
    title: 'Kategori Ujian & Jenjang',
    description:
      'Jelajahi katalog kategori ujian dan jenjang pendidikan dinamis di GIRAS: SD/SMP/SMA, TKA, UTBK-SNBT, CPNS, PPPK, Kedinasan, hingga Asesmen Organisasi.',
  });

  const taxonomyQuery = useCatalogTaxonomy();
  const [selectedMarket, setSelectedMarket] = useState<string>('ALL');

  const marketCategories = taxonomyQuery.data?.market_categories ?? [];
  const educationLevels = taxonomyQuery.data?.education_levels ?? [];
  const examTypes = taxonomyQuery.data?.exam_types ?? [];
  const rawCategories =
    taxonomyQuery.data && taxonomyQuery.data.exam_categories.length > 0
      ? taxonomyQuery.data.exam_categories
      : FALLBACK_CATEGORIES;

  const filteredCategories =
    selectedMarket === 'ALL'
      ? rawCategories
      : rawCategories.filter((cat) => cat.market_category_code === selectedMarket);

  const audiences = [
    {
      icon: <PersonOutlineOutlinedIcon />,
      title: 'INDIVIDU (B2C)',
      text: 'Siswa, mahasiswa, dan pelamar seleksi yang ingin berlatih terstruktur, mengecek diagnostik topik, dan memantau tren skor mandiri.',
      color: '#fbbf24',
      to: '/packages',
      cta: 'Lihat Paket Individu',
    },
    {
      icon: <SchoolOutlinedIcon />,
      title: 'SEKOLAH & BIMBEL (B2B)',
      text: 'Selenggarakan ujian internal, tryout kelas/cabang, susulan/remedial, pengawasan langsung, koreksi uraian, dan rapor akademik.',
      color: '#22d3ee',
      to: '/solusi',
      cta: 'Solusi Sekolah & Bimbel',
    },
    {
      icon: <BusinessOutlinedIcon />,
      title: 'PERUSAHAAN & KURSUS',
      text: 'Rekrutmen kandidat dengan tautan privat, competency fit score, pre/post-test learning gain, serta sertifikat internal non-resmi.',
      color: '#60a5fa',
      to: '/solusi',
      cta: 'Solusi Corporate & Training',
    },
  ];

  return (
    <Box sx={{ bgcolor: '#f8fafc', color: '#0f172a' }}>
      {/* Hero / TopBanner */}
      <Box component="section" sx={{ pt: { xs: 2, md: 3 } }}>
        <Box
          sx={{
            ...PUBLIC_CONTAINER_SX,
            py: { xs: 5, md: 7.5 },
            px: { xs: 2.5, sm: 4, md: 5 },
            background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 60%, #0284c7 100%)',
            color: '#fff',
            borderRadius: 0,
          }}
        >
          <Box sx={{ maxWidth: 800 }}>
            <Chip
              label="KATALOG MODULAR & DINAMIS"
              size="small"
              sx={{
                bgcolor: 'rgba(255,255,255,.16)',
                color: '#fff',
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
              Satu Platform untuk Beragam Kategori Ujian &amp; Jenjang
            </Typography>
            <Typography sx={{ mt: 2, color: '#dbeafe', fontSize: { xs: '0.98rem', sm: '1.1rem' }, lineHeight: 1.8 }}>
              Seluruh kategori ujian, jenjang pendidikan, dan tipe evaluasi dikelola secara dinamis
              agar mudah mengikuti kebutuhan akademik, seleksi publik, pelatihan, dan organisasi.
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Dynamic Exam Categories */}
      <Box component="section" sx={{ py: { xs: 6, md: 9 } }}>
        <Box sx={PUBLIC_CONTAINER_SX}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 2, mb: 3 }}
          >
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 900 }}>
                Daftar Kategori Ujian Aktif
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Seluruh simulasi persiapan dilengkapi status klasifikasi dan disclaimer yang transparan.
              </Typography>
            </Box>
            <Button
              component={Link}
              to="/packages"
              variant="contained"
              endIcon={<ArrowForwardOutlinedIcon />}
            >
              Buka Katalog Paket
            </Button>
          </Stack>

          {marketCategories.length > 0 && (
            <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap', mb: 3 }}>
              <Chip
                label="Semua Segmen"
                clickable
                color={selectedMarket === 'ALL' ? 'primary' : 'default'}
                onClick={() => setSelectedMarket('ALL')}
                sx={{ fontWeight: 700 }}
              />
              {marketCategories.map((mc) => (
                <Chip
                  key={mc.id}
                  label={mc.name}
                  clickable
                  color={selectedMarket === mc.code ? 'primary' : 'default'}
                  onClick={() => setSelectedMarket(mc.code)}
                  sx={{ fontWeight: 700 }}
                />
              ))}
            </Stack>
          )}

          {taxonomyQuery.isLoading ? (
            <LoadingState message="Memuat katalog kategori ujian..." />
          ) : filteredCategories.length === 0 ? (
            <Alert severity="info">Belum ada kategori ujian pada segmen ini.</Alert>
          ) : (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)', md: 'repeat(3,1fr)', lg: 'repeat(4,1fr)' },
                gap: 2,
              }}
            >
              {filteredCategories.map((cat, idx) => {
                const color = PALETTE[idx % PALETTE.length];
                return (
                  <Card
                    key={cat.code}
                    sx={{
                      p: 2.5,
                      borderRadius: 3,
                      border: '1px solid #e2e8f0',
                      boxShadow: 'none',
                      bgcolor: '#fff',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 1.5,
                      transition: 'all .2s ease',
                      '&:hover': { borderColor: color, transform: 'translateY(-2px)' },
                    }}
                  >
                    <Box>
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: 2,
                          bgcolor: `${color}16`,
                          color,
                          display: 'grid',
                          placeItems: 'center',
                          mb: 1.5,
                        }}
                      >
                        <AssessmentOutlinedIcon />
                      </Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 900 }}>
                        {cat.name}
                      </Typography>
                      <Chip
                        size="small"
                        label={cat.code}
                        variant="outlined"
                        sx={{ mt: 1, fontWeight: 700, fontSize: '0.7rem' }}
                      />
                    </Box>
                    <Button
                      component={Link}
                      to={`/packages?category=${encodeURIComponent(cat.code)}`}
                      size="small"
                      endIcon={<ArrowForwardOutlinedIcon />}
                      sx={{ alignSelf: 'flex-start', px: 0, fontWeight: 700 }}
                    >
                      Lihat Paket
                    </Button>
                  </Card>
                );
              })}
            </Box>
          )}

          {/* Education Levels & Exam Types summary */}
          {(educationLevels.length > 0 || examTypes.length > 0) && (
            <Box
              sx={{
                mt: 5,
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                gap: 2.5,
              }}
            >
              {educationLevels.length > 0 && (
                <Card sx={{ p: 3, borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: 'none' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 1.5 }}>
                    Jenjang Pendidikan &amp; Audiens
                  </Typography>
                  <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
                    {educationLevels.map((lvl) => (
                      <Chip key={lvl.id} label={lvl.name} color="primary" variant="outlined" sx={{ fontWeight: 700 }} />
                    ))}
                  </Stack>
                </Card>
              )}
              {examTypes.length > 0 && (
                <Card sx={{ p: 3, borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: 'none' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 1.5 }}>
                    Jenis Evaluasi yang Didukung
                  </Typography>
                  <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
                    {examTypes.map((et) => (
                      <Chip key={et.id} label={et.name} variant="outlined" sx={{ fontWeight: 700 }} />
                    ))}
                  </Stack>
                </Card>
              )}
            </Box>
          )}
        </Box>
      </Box>

      {/* Target Audiences */}
      <Box component="section" sx={{ pb: { xs: 7, md: 10 } }}>
        <Box sx={PUBLIC_CONTAINER_SX}>
          <Box
            sx={{
              p: { xs: 3, sm: 5 },
              borderRadius: 4,
              color: '#fff',
              background: 'linear-gradient(110deg, #0f172a, #1e3a8a)',
              boxShadow: '0 20px 50px -25px rgba(15,23,42,.65)',
            }}
          >
            <Box sx={{ textAlign: 'center', maxWidth: 620, mx: 'auto', mb: 4 }}>
              <Typography variant="caption" sx={{ color: '#fbbf24', fontWeight: 900, letterSpacing: '.16em' }}>
                SOLUSI TERPADU
              </Typography>
              <Typography sx={{ mt: 0.75, fontSize: { xs: '1.6rem', sm: '2rem' }, fontWeight: 900 }}>
                Untuk siapa GIRAS dirancang?
              </Typography>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3,1fr)' }, gap: 2.5 }}>
              {audiences.map((audience) => (
                <Box
                  key={audience.title}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    bgcolor: 'rgba(255,255,255,.08)',
                    border: '1px solid rgba(255,255,255,.12)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <Box>
                    <Box
                      sx={{
                        width: 46,
                        height: 46,
                        display: 'grid',
                        placeItems: 'center',
                        borderRadius: 1.5,
                        bgcolor: audience.color,
                        color: '#0f172a',
                        mb: 1.5,
                      }}
                    >
                      {audience.icon}
                    </Box>
                    <Typography sx={{ fontWeight: 900 }}>{audience.title}</Typography>
                    <Typography variant="body2" sx={{ mt: 1, color: '#cbd5e1', lineHeight: 1.7 }}>
                      {audience.text}
                    </Typography>
                  </Box>
                  <Box sx={{ mt: 2.5 }}>
                    <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#a7f3d0', fontWeight: 700, mb: 1.5 }}>
                      <CheckCircleOutlinedIcon sx={{ fontSize: 15 }} /> Siap digunakan langsung
                    </Typography>
                    <Button
                      component={Link}
                      to={audience.to}
                      size="small"
                      variant="outlined"
                      endIcon={<ArrowForwardOutlinedIcon />}
                      sx={{ color: '#fff', borderColor: 'rgba(255,255,255,.35)' }}
                    >
                      {audience.cta}
                    </Button>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
