import { useEffect, useState } from 'react';

import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  Container,
  Divider,
  Drawer,
  IconButton,
  LinearProgress,
  Paper,
  Typography,
} from '@mui/material';

import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import AutoGraphOutlinedIcon from '@mui/icons-material/AutoGraphOutlined';
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import BookOutlinedIcon from '@mui/icons-material/BookOutlined';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CloseIcon from '@mui/icons-material/Close';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import LanguageOutlinedIcon from '@mui/icons-material/LanguageOutlined';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import LaptopMacOutlinedIcon from '@mui/icons-material/LaptopMacOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import PhoneIphoneOutlinedIcon from '@mui/icons-material/PhoneIphoneOutlined';
import PlayCircleOutlinedIcon from '@mui/icons-material/PlayCircleOutlined';
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';

import { Link } from 'react-router-dom';

import { useCatalogTaxonomy } from '@/domains/assessment/catalog/hooks/useCatalogTaxonomy';

import { usePageMeta } from '@/components/ui/usePageMeta';

import sdBelajarKelompok from '@/assets/carousel/sd-belajar-kelompok.webp';
import smpKelas from '@/assets/carousel/smp-kelas.webp';
import smaUjian from '@/assets/carousel/sma-ujian.webp';
import mahasiswaLab from '@/assets/carousel/mahasiswa-lab.webp';
import cpnsPembekalan from '@/assets/carousel/cpns-pembekalan.webp';
import kedinasanBimbel from '@/assets/carousel/kedinasan-bimbel.webp';
import instansiLan from '@/assets/carousel/instansi-lan.webp';

const fontFamily = '"Poppins", Inter, Roboto, Arial, sans-serif';
const blue = '#2563eb';
const navy = '#0b132b';
const orange = '#f97316';

const navItems = [
  ['Beranda', '#beranda'],
  ['Fitur Unggulan', '#fitur'],
  ['Kategori Ujian', '#kategori'],
  ['Analytics CBT', '#analytics'],
];

const features = [
  { icon: <LaptopMacOutlinedIcon />, color: '#2563eb', title: 'Tryout & Simulasi CBT', description: 'Latihan ujian dengan alur realistis, timer, pagination, navigator soal, dan pengalaman pengerjaan yang terukur.', footer: 'Simulasi terstruktur' },
  { icon: <BarChartOutlinedIcon />, color: '#0284c7', title: 'Analytics & Laporan', description: 'Ubah hasil pengerjaan menjadi insight yang mudah dipahami untuk melihat progres dan area yang perlu ditingkatkan.', footer: 'Diagnostik mendalam' },
  { icon: <MenuBookOutlinedIcon />, color: '#4f46e5', title: 'Bank Soal Terorganisir', description: 'Kelola soal berdasarkan ujian, topik, tingkat kesulitan, dan struktur kompetensi sesuai kebutuhan assessment.', footer: 'Konten terstruktur' },
  { icon: <PsychologyOutlinedIcon />, color: '#d97706', title: 'Rekomendasi Belajar', description: 'Bangun pengalaman belajar yang lebih personal dengan rekomendasi berdasarkan hasil dan pola pengerjaan peserta.', footer: 'Berbasis data' },
  { icon: <SecurityOutlinedIcon />, color: '#059669', title: 'Aman & Stabil', description: 'Fondasi API dan state management disiapkan untuk pengalaman ujian yang konsisten, responsif, dan dapat dikembangkan.', footer: 'Infrastruktur siap tumbuh' },
  { icon: <PhoneIphoneOutlinedIcon />, color: '#e11d48', title: 'Akses Multi-Perangkat', description: 'Gunakan platform dari laptop, tablet, maupun smartphone dengan tampilan yang tetap nyaman digunakan.', footer: 'Responsive by design' },
];

const CATEGORY_PALETTE = [
  '#7c3aed',
  '#2563eb',
  '#0f766e',
  '#b45309',
  '#059669',
  '#db2777',
  '#0284c7',
  '#ea580c',
];

const FALLBACK_CATEGORIES = [
  { icon: <PersonOutlineOutlinedIcon />, title: 'Simulasi CPNS', subtitle: 'Persiapan SKD & SKB', color: '#7c3aed' },
  { icon: <BadgeOutlinedIcon />, title: 'Simulasi PPPK', subtitle: 'Teknis & Manajerial', color: '#2563eb' },
  { icon: <EmojiEventsOutlinedIcon />, title: 'Kedinasan', subtitle: 'Persiapan Seleksi', color: '#0f766e' },
  { icon: <SchoolOutlinedIcon />, title: 'UTBK-SNBT', subtitle: 'TPS & Literasi', color: '#b45309' },
  { icon: <BookOutlinedIcon />, title: 'Ujian Sekolah & TKA', subtitle: 'SD, SMP, SMA/SMK', color: '#059669' },
  { icon: <PsychologyOutlinedIcon />, title: 'Penalaran & Potensi', subtitle: 'Latihan Non-Diagnostik', color: '#db2777' },
  { icon: <AssessmentOutlinedIcon />, title: 'Tes Akademik', subtitle: 'TPA & Bahasa', color: '#0284c7' },
  { icon: <BusinessOutlinedIcon />, title: 'Corporate', subtitle: 'Rekrutmen & Kompetensi', color: '#ea580c' },
];

const advantages = [
  ['Platform Modern & Mudah', 'Antarmuka intuitif, ringan diakses, dan ramah pengguna di semua perangkat.'],
  ['Soal Berkualitas & Update', 'Struktur soal dapat dikembangkan mengikuti kebutuhan ujian dan kompetensi terbaru.'],
  ['Analytics Mendalam & Akurat', 'Diagnosis topik lemah, kecepatan jawab, dan rangkuman progres peserta.'],
  ['Sistem Aman & Terukur', 'Setiap attempt memiliki alur dan state pengerjaan yang jelas serta dapat diaudit.'],
  ['Dukungan Responsif', 'Fondasi komponen reusable memudahkan pengembangan fitur bantuan dan support.'],
  ['Siap Dikembangkan', 'Arsitektur domain assessment dapat dipakai untuk individu, institusi, dan enterprise.'],
];

const assessmentSlides = [
  {
    category: 'SD',
    eyebrow: 'Fondasi belajar sejak dini',
    title: 'Latihan yang menyenangkan untuk siswa sekolah dasar.',
    description: 'Bangun kebiasaan belajar, keberanian menghadapi ujian, dan pemahaman konsep secara bertahap.',
    image: sdBelajarKelompok,
    accent: '#f59e0b',
  },
  {
    category: 'SMP',
    eyebrow: 'Tumbuh dengan percaya diri',
    title: 'Assessment terstruktur untuk fase belajar yang semakin menantang.',
    description: 'Bantu siswa SMP memahami progres dan menemukan area yang perlu ditingkatkan.',
    image: smpKelas,
    accent: '#10b981',
  },
  {
    category: 'SMA',
    eyebrow: 'Siapkan langkah berikutnya',
    title: 'Simulasi ujian untuk target akademik dan masa depan.',
    description: 'Latihan lebih fokus dengan timer, analitik hasil, dan rangkuman progres yang mudah dipahami.',
    image: smaUjian,
    accent: '#8b5cf6',
  },
  {
    category: 'Mahasiswa',
    eyebrow: 'Level up your potential',
    title: 'Ukur kesiapan akademik dan profesional dengan data.',
    description: 'Dukung mahasiswa mempersiapkan seleksi, sertifikasi, dan perjalanan karier berikutnya.',
    image: mahasiswaLab,
    accent: '#06b6d4',
  },
  {
    category: 'CPNS',
    eyebrow: 'Persiapan seleksi kompetensi',
    title: 'Simulasi CAT untuk menghadapi proses seleksi dengan lebih siap.',
    description: 'Kenali pola soal, atur waktu pengerjaan, dan pantau performa sebelum hari ujian.',
    image: cpnsPembekalan,
    accent: '#ef4444',
  },
  {
    category: 'Kedinasan',
    eyebrow: 'Raih kampus dan karier impian',
    title: 'Latihan intensif untuk seleksi sekolah kedinasan.',
    description: 'Persiapkan kemampuan akademik dan penalaran melalui pengalaman tryout yang realistis.',
    image: kedinasanBimbel,
    accent: '#2563eb',
  },
  {
    category: 'Instansi Negara',
    eyebrow: 'Assessment untuk organisasi modern',
    title: 'Kelola assessment berskala institusi secara lebih terukur.',
    description: 'Bangun proses evaluasi yang rapi untuk kebutuhan rekrutmen, pelatihan, dan pengembangan talenta.',
    image: instansiLan,
    accent: '#0f766e',
  },
];

export default function LandingPage() {
  usePageMeta({
    title: 'Platform Tryout Digital CPNS, UTBK, Kedinasan & Sekolah',
    description:
      'Simulasi CAT/CBT modern untuk persiapan CPNS (TWK/TIU/TKP), UTBK-SNBT, Sekolah Kedinasan, dan SD/SMP/SMA seluruh Indonesia.',
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <Box
      sx={{
        bgcolor: '#f8fafc',
        color: '#0f172a',
        fontFamily,
        overflowX: 'clip',
        '& [id]': {
          scrollMarginTop: 88,
        },
      }}
    >
      <TopBanner />
      <Header onMenuClick={() => setMobileMenuOpen(true)} />

      <Drawer anchor="right" open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)}>
        <Box sx={{ width: 280, p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Logo />
            <IconButton onClick={() => setMobileMenuOpen(false)} aria-label="Tutup menu"><CloseIcon /></IconButton>
          </Box>
          {navItems.map(([label, href]) => (
            <Button key={href} fullWidth href={href} onClick={() => setMobileMenuOpen(false)} sx={{ justifyContent: 'flex-start', py: 1.25, color: 'text.primary' }}>
              {label}
            </Button>
          ))}
          <Button fullWidth component={Link} to="/packages" onClick={() => setMobileMenuOpen(false)} sx={{ justifyContent: 'flex-start', py: 1.25, color: 'text.primary' }}>
            Paket Ujian
          </Button>
          <Button fullWidth component={Link} to="/login" onClick={() => setMobileMenuOpen(false)} sx={{ justifyContent: 'flex-start', py: 1.25, color: 'text.primary' }}>
            Masuk
          </Button>
          <Button fullWidth component={Link} to="/register" variant="contained" sx={{ mt: 2 }} onClick={() => setMobileMenuOpen(false)}>
            Daftar Gratis
          </Button>
        </Box>
      </Drawer>

      <HeroSection />
      <StatsSection />
      <FeaturesSection />
      <CategoriesSection />
      <AnalyticsSection />
      <BusinessSection />
      <AdvantagesSection />
      <TestimonialsSection />
      <FinalCtaSection />
      <Footer />
    </Box>
  );
}

function TopBanner() {
  return (
    <Box sx={{ background: 'linear-gradient(90deg, #1e3a8a, #1d4ed8, #0284c7)', color: '#fff', py: 1 }}>
      <Container maxWidth="xl">
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', fontSize: '0.75rem' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 500 }}>
            <Chip label="BARU" size="small" sx={{ height: 22, bgcolor: '#fbbf24', color: '#1e3a8a', fontWeight: 900, fontSize: '0.65rem' }} />
            <span>Platform assessment digital GIRAS siap membantu persiapan ujianmu.</span>
          </Box>
          <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1, color: '#dbeafe', fontWeight: 600 }}>
            <StarRoundedIcon sx={{ color: '#fbbf24', fontSize: 16 }} />
            <span>Tryout terstruktur</span>
            <span>•</span>
            <SupportAgentOutlinedIcon sx={{ fontSize: 16 }} />
            <span>Dukungan platform</span>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

function Header({ onMenuClick }: { onMenuClick: () => void }) {
  return (
    <Box component="header" sx={{ position: 'sticky', top: 0, zIndex: 50, bgcolor: 'rgba(255,255,255,.94)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #e2e8f0', boxShadow: '0 2px 10px rgba(15,23,42,.04)' }}>
      <Container maxWidth="xl">
        <Box sx={{ minHeight: 76, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
          <Box component={Link} to="/" sx={{ textDecoration: 'none', color: 'inherit' }}>
            <Logo />
          </Box>
          <Box component="nav" sx={{ display: { xs: 'none', lg: 'flex' }, alignItems: 'center', gap: 0.25 }}>
            <Button component={Link} to="/packages" sx={{ color: '#475569', fontWeight: 700, fontSize: '0.8rem', px: 1.25, '&:hover': { bgcolor: '#eff6ff', color: blue } }}>
              Paket Ujian
            </Button>
            {navItems.map(([label, href], index) => (
              <Button key={href} href={href} sx={{ color: index === 0 ? blue : '#475569', fontWeight: index === 0 ? 800 : 600, fontSize: '0.8rem', px: 1.25, '&:hover': { bgcolor: '#eff6ff', color: blue } }}>
                {label}
              </Button>
            ))}
          </Box>
          <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1 }}>
            <Button component={Link} to="/login" sx={{ color: '#334155', fontWeight: 800 }}>Masuk</Button>
            <Button component={Link} to="/register" variant="contained" endIcon={<ArrowForwardOutlinedIcon />} sx={{ background: 'linear-gradient(90deg, #2563eb, #0284c7)', boxShadow: '0 10px 25px -12px rgba(37,99,235,.65)' }}>
              Daftar Gratis
            </Button>
          </Box>
          <IconButton onClick={onMenuClick} sx={{ display: { xs: 'inline-flex', lg: 'none' } }} aria-label="Buka menu">
            <MenuIcon />
          </IconButton>
        </Box>
      </Container>
    </Box>
  );
}

function Logo({ light = false }: { light?: boolean }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box sx={{ width: 40, height: 40, borderRadius: 1.5, bgcolor: blue, color: '#fff', display: 'grid', placeItems: 'center' }}>
        <VerifiedOutlinedIcon />
      </Box>
      <Box>
        <Typography sx={{ fontWeight: 900, letterSpacing: '.08em', lineHeight: 1, color: light ? '#fff' : '#0f172a' }}>GIRAS</Typography>
        <Typography sx={{ fontSize: '0.58rem', fontWeight: 700, letterSpacing: '.12em', color: light ? '#94a3b8' : '#64748b', mt: 0.3 }}>TRYOUT CENTER</Typography>
      </Box>
    </Box>
  );
}


function HeroSection() {
  // halo putih tipis di sekeliling huruf, supaya terbaca di atas foto tanpa menutupi gambar
  const halo =
    '0 0 6px rgba(255,255,255,.95), 0 0 16px rgba(255,255,255,.9), 0 1px 2px rgba(255,255,255,.9)';

  return (
    <Box
      id="beranda"
      component="section"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        pt: { xs: 4, md: 7 },
        pb: { xs: 8, md: 12 },
        background: 'linear-gradient(180deg, rgba(239,246,255,.85), #f8fafc 58%, #fff)',
        backgroundImage:
          'linear-gradient(rgba(37,99,235,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,.045) 1px, transparent 1px)',
        backgroundSize: '32px 32px',
      }}
    >
      <AssessmentCarousel />

      <Container
        maxWidth={false}
        sx={{
          position: 'relative',
          zIndex: 1,
          maxWidth: 1680,
          px: { xs: 2, sm: 4, lg: 8 },
        }}
      >
        <Box
          sx={{
            minHeight: { xs: 460, md: 520 },
            maxWidth: 1320,
            mx: 'auto',
            pt: { xs: 4, md: 7 },
            textAlign: 'center',
          }}
        >
          {/* Aksen emas: satu-satunya warna hangat di hero */}
          <Chip
            label="PLATFORM ASESMEN & CBT DIGITAL INDONESIA"
            icon={<StarRoundedIcon />}
            sx={{
              mb: 3,
              height: { xs: 32, md: 38 },
              px: 1,
              bgcolor: navy,
              color: '#fcd34d',
              fontWeight: 900,
              fontSize: { xs: '0.75rem', md: '0.875rem' },
              letterSpacing: '.05em',
              boxShadow: '0 8px 20px -10px rgba(11,19,43,.6)',
              '& .MuiChip-icon': { color: '#fbbf24' },
            }}
          />

          {/* Judul: bagian pertama gelap, bagian kedua gradient biru tua */}
         <Typography
            component="h1"
            sx={{
              whiteSpace: { xs: 'normal', sm: 'nowrap' },
              fontSize: { xs: '1.25rem', sm: 'clamp(1.25rem, 3vw, 2.5rem)' },
              lineHeight: 1.15,
              fontWeight: 900,
              letterSpacing: '-.03em',
              color: '#0f172a',
              // drop-shadow (bukan textShadow) supaya aman untuk teks gradient
              filter: 'drop-shadow(0 0 10px rgba(255,255,255,.85))',
            }}
          >
            PLATFORM ASESMEN DIGITAL{' '}
            <Box
              component="span"
              sx={{
                display: 'inline',
                background: 'linear-gradient(90deg, #1d4ed8, #2563eb 50%, #0369a1)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                color: 'transparent',
                WebkitTextFillColor: 'transparent',
              }}
            >
              &amp; UJIAN CBT TERPADU
            </Box>
          </Typography>

          <Typography
            sx={{
              mt: 2.5,
              color: '#1d4ed8',
              fontWeight: 900,
              fontSize: { xs: '0.95rem', sm: '1.15rem', md: '1.35rem' },
              letterSpacing: '.04em',
              textTransform: 'uppercase',
              textShadow: halo,
            }}
          >
            Ukur Kemampuanmu, Tingkatkan Potensimu, dan Raih Masa Depanmu!
          </Typography>

          <Typography
            sx={{
              maxWidth: { xs: '100%', md: 1100, lg: 1240 },
              mx: 'auto',
              mt: 2.5,
              color: '#1e293b',
              fontWeight: 500,
              fontSize: { xs: '0.95rem', sm: '1.05rem', md: '1.15rem' },
              lineHeight: 1.85,
              textAlign: 'center',
              textWrap: 'pretty',
              textShadow: halo,
            }}
          >
            <strong style={{ color: '#0f172a', fontWeight: 800 }}>GIRAS Tryout Center</strong>{' '}
            adalah platform digital assessment yang membantu mengukur kemampuan akademik, mengenali kekuatan dan kelemahan, serta menemukan alur belajar yang tepat. Melalui assessment dan tryout berkelanjutan, Kami membantu peserta memantau perkembangan dan meningkatkan kesiapan akademiknya.
          </Typography>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: 2,
              flexDirection: { xs: 'column', sm: 'row' },
              mt: 4.5,
            }}
          >
            {/* Tombol utama: biru pekat */}
            <Button
              component={Link}
              to="/packages"
              variant="contained"
              size="large"
              startIcon={<PlayCircleOutlinedIcon />}
              sx={{
                px: 4.5,
                py: 1.75,
                fontSize: '1rem',
                fontWeight: 800,
                color: '#fff',
                background: 'linear-gradient(180deg, #2563eb, #1d4ed8)',
                boxShadow: '0 14px 30px -12px rgba(29,78,216,.75)',
                transition: 'all .25s ease',
                '&:hover': {
                  background: 'linear-gradient(180deg, #1d4ed8, #1e3a8a)',
                  boxShadow: '0 18px 34px -12px rgba(30,58,138,.8)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              Lihat Paket Tryout
            </Button>

            {/* Tombol kedua: putih, border biru muda */}
            <Button
              href="#kategori"
              variant="outlined"
              size="large"
              startIcon={<LayersOutlinedIcon />}
              sx={{
                px: 4.5,
                py: 1.75,
                fontSize: '1rem',
                fontWeight: 800,
                color: '#1e3a8a',
                bgcolor: '#fff',
                borderWidth: 1.5,
                borderColor: '#93c5fd',
                boxShadow: '0 8px 20px -14px rgba(15,23,42,.35)',
                transition: 'all .25s ease',
                '&:hover': {
                  borderWidth: 1.5,
                  borderColor: '#2563eb',
                  bgcolor: '#eff6ff',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              Jelajahi Kategori Ujian
            </Button>
          </Box>
        </Box>

        <HeroPreview />
      </Container>
    </Box>
  );
}

function AssessmentCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveIndex((currentIndex) => (currentIndex + 1) % assessmentSlides.length);
    }, 5500);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <Box
      component="section"
      aria-label="Kategori assessment GIRAS"
      sx={{
        position: 'absolute',
        zIndex: 0,
        top: 0,
        left: 0,
        width: '100%',
        height: { xs: 590, md: 670 },
        overflow: 'hidden',
        bgcolor: 'transparent',
        pointerEvents: 'none',
      }}
    >
      {assessmentSlides.map((slide, index) => (
        <Box
          key={slide.category}
          aria-hidden={index !== activeIndex}
          sx={{
            position: 'absolute',
            inset: 0,
            opacity: index === activeIndex ? 1 : 0,
            visibility: index === activeIndex ? 'visible' : 'hidden',
            transition: 'opacity 650ms ease, visibility 650ms ease',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `linear-gradient(90deg, rgba(239, 246, 255, .98) 0%, rgba(239, 246, 255, .88) 24%, rgba(239, 246, 255, .24) 68%, rgba(248, 250, 252, .84) 100%), linear-gradient(180deg, rgba(239, 246, 255, .88) 0%, rgba(248, 250, 252, .08) 46%, rgba(255, 255, 255, .98) 100%), url(${slide.image})`,
              backgroundPosition: 'center, center, center 22%',
              backgroundSize: 'cover, cover, cover',
              filter: 'saturate(.82)',
            }}
          />
          <Box
            sx={{
              position: 'relative',
              zIndex: 1,
              height: '100%',
            }}
          >
          </Box>
        </Box>
      ))}
    </Box>
  );
}

function HeroPreview() {
  return (
    <Box sx={{ maxWidth: 1160, mx: 'auto', mt: 6, display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 2fr) minmax(280px, 1fr)' }, gap: 3, alignItems: 'center' }}>
      <Paper sx={{ overflow: 'hidden', borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: '0 24px 60px -25px rgba(15,23,42,.3)' }}>
        <Box sx={{ bgcolor: '#0f172a', px: 2, py: 1.25, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7 }}>
            {['#f43f5e', '#f59e0b', '#10b981'].map((color) => <Box key={color} sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: color }} />)}
            <Typography sx={{ ml: 1, color: '#94a3b8', fontSize: '0.65rem', fontFamily: 'monospace' }}>app.girastryout.com/student/dashboard</Typography>
          </Box>
          <Chip label="Sistem CAT terkoneksi" size="small" sx={{ display: { xs: 'none', sm: 'inline-flex' }, height: 22, bgcolor: 'rgba(16,185,129,.12)', color: '#6ee7b7', fontSize: '0.6rem' }} />
        </Box>
        <Box sx={{ p: { xs: 2, sm: 3 }, bgcolor: '#f8fafc' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'center', pb: 2, borderBottom: '1px solid #e2e8f0' }}>
            <Box><Typography sx={{ fontWeight: 800, fontSize: '1.1rem' }}>Hi, Selamat Belajar!</Typography><Typography variant="caption" color="text.secondary">Ringkasan progres &amp; kesiapan belajar GIRAS</Typography></Box>
            <Chip icon={<SchoolOutlinedIcon />} label="Paket Tryout" sx={{ display: { xs: 'none', sm: 'inline-flex' }, bgcolor: '#fff' }} />
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 1.25, my: 2 }}>
            <DashboardMetric label="Skor terbaru" value="87.6" color={blue} />
            <DashboardMetric label="Progress" value="78%" color="#059669" />
            <DashboardMetric label="Tryout aktif" value="12" color="#d97706" />
            <DashboardMetric label="Soal selesai" value="240" color="#4f46e5" />
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 1.5 }}>
            <Paper variant="outlined" sx={{ p: 1.75, borderRadius: 2 }}>
              <Typography variant="caption" sx={{ fontWeight: 800 }}>Performa per kompetensi</Typography>
              <MockBar label="TWK" value={78} color={blue} />
              <MockBar label="TIU" value={90} color="#10b981" />
              <MockBar label="TKP" value={82} color="#f59e0b" />
            </Paper>
            <Paper variant="outlined" sx={{ p: 1.75, borderRadius: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" sx={{ fontWeight: 800 }}>Trend skor</Typography><Typography variant="caption" sx={{ color: '#059669', fontWeight: 800 }}>+34.8%</Typography></Box>
              <TrendChart />
            </Paper>
          </Box>
        </Box>
      </Paper>
      <PhonePreview />
    </Box>
  );
}

function DashboardMetric({ label, value, color }: { label: string; value: string; color: string }) {
  return <Paper variant="outlined" sx={{ p: { xs: 1, sm: 1.5 }, borderRadius: 2, bgcolor: '#fff' }}><Typography sx={{ fontSize: '0.58rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>{label}</Typography><Typography sx={{ mt: 0.5, fontSize: { xs: '1.1rem', sm: '1.45rem' }, fontWeight: 900, color }}>{value}</Typography></Paper>;
}

function MockBar({ label, value, color }: { label: string; value: number; color: string }) {
  return <Box sx={{ mt: 1.5 }}><Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}><Typography variant="caption">{label}</Typography><Typography variant="caption" sx={{ fontWeight: 800, color }}>{value}%</Typography></Box><LinearProgress variant="determinate" value={value} sx={{ height: 7, borderRadius: 10, bgcolor: '#f1f5f9', '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 10 } }} /></Box>;
}

function TrendChart() {
  return <Box sx={{ height: 95, mt: 1 }}><svg aria-hidden="true" width="100%" height="100%" viewBox="0 0 300 100" preserveAspectRatio="none"><line x1="10" x2="290" y1="85" y2="85" stroke="#e2e8f0" /><line x1="10" x2="290" y1="45" y2="45" stroke="#f1f5f9" /><polyline points="15,78 70,62 125,55 180,43 235,32 285,16" fill="none" stroke={blue} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><circle cx="285" cy="16" r="5" fill={orange} stroke="#fff" strokeWidth="2" /></svg></Box>;
}

function PhonePreview() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
      <Box sx={{ width: '100%', maxWidth: 310, p: 1.25, bgcolor: '#0f172a', borderRadius: '2.25rem', boxShadow: '0 24px 50px -20px rgba(15,23,42,.65)' }}>
        <Box sx={{ bgcolor: '#fff', borderRadius: '1.75rem', p: 2, pt: 3, minHeight: 360 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', pb: 1.5, borderBottom: '1px solid #f1f5f9' }}><Typography sx={{ fontWeight: 900, fontSize: '0.75rem' }}>Simulasi CAT</Typography><Avatar sx={{ width: 22, height: 22, bgcolor: '#f1f5f9', color: '#64748b' }}><PersonOutlineOutlinedIcon sx={{ fontSize: 14 }} /></Avatar></Box>
          <Box sx={{ p: 1.25, mt: 1.5, borderRadius: 2, bgcolor: '#fffbeb', border: '1px solid #fde68a', display: 'flex', justifyContent: 'space-between', gap: 1 }}><Box><Typography sx={{ fontSize: '0.55rem', color: '#b45309', fontWeight: 800, textTransform: 'uppercase' }}>Sisa waktu</Typography><Typography sx={{ fontWeight: 900, fontFamily: 'monospace' }}>01:29:45</Typography></Box><Chip label="Soal 12" size="small" sx={{ bgcolor: blue, color: '#fff', fontSize: '0.6rem' }} /></Box>
          <Typography sx={{ mt: 2, fontSize: '0.7rem', color: '#475569', lineHeight: 1.5 }}><Box component="span" sx={{ display: 'block', color: blue, fontWeight: 800, fontSize: '0.6rem', mb: 0.5 }}>Soal 12 dari 110</Box>Ibukota negara Indonesia yang resmi diatur dalam Undang-Undang IKN adalah?</Typography>
          {['Surabaya', 'Bandung', 'Nusantara', 'Medan', 'Makassar'].map((option, index) => <Box key={option} sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 0.8, mt: 0.75, borderRadius: 1.5, border: '1px solid', borderColor: option === 'Nusantara' ? '#10b981' : '#e2e8f0', bgcolor: option === 'Nusantara' ? '#ecfdf5' : '#fff' }}><Box sx={{ width: 20, height: 20, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: option === 'Nusantara' ? '#059669' : '#f8fafc', color: option === 'Nusantara' ? '#fff' : '#64748b', fontSize: '0.6rem', fontWeight: 800 }}>{String.fromCharCode(65 + index)}</Box><Typography sx={{ fontSize: '0.65rem', fontWeight: option === 'Nusantara' ? 700 : 500 }}>{option}</Typography></Box>)}
          <Box sx={{ display: 'flex', gap: 1, mt: 1.5, pt: 1.5, borderTop: '1px solid #f1f5f9', pointerEvents: 'none' }}><Button fullWidth size="small" disabled sx={{ bgcolor: '#f1f5f9', color: '#475569 !important', fontSize: '0.6rem' }}>Sebelumnya</Button><Button fullWidth size="small" variant="contained" disabled sx={{ bgcolor: `${blue} !important`, color: '#fff !important', fontSize: '0.6rem' }}>Berikutnya</Button></Box>
        </Box>
      </Box>
    </Box>
  );
}

function StatsSection() {
  const stats = [
    ['Assessment terstruktur', <AssessmentOutlinedIcon />],
    ['Tryout berbasis domain', <MenuBookOutlinedIcon />],
    ['Analytics siap dikembangkan', <AutoGraphOutlinedIcon />],
    ['Multi-device responsive', <GroupsOutlinedIcon />],
  ];
  return <Box component="section" sx={{ py: 4, bgcolor: '#fff', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}><Container maxWidth="xl"><Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4,1fr)' }, gap: 1.5 }}>{stats.map(([label, icon], index) => <Paper key={String(label)} variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, display: 'flex', alignItems: 'center', gap: 1.5, borderRadius: 2, bgcolor: '#f8fafc' }}><Box sx={{ width: 42, height: 42, display: 'grid', placeItems: 'center', flexShrink: 0, borderRadius: 1.5, bgcolor: index % 2 ? '#e0e7ff' : '#dbeafe', color: index % 2 ? '#4f46e5' : blue }}>{icon}</Box><Typography sx={{ fontSize: { xs: '0.7rem', sm: '0.82rem' }, fontWeight: 800 }}>{label}</Typography></Paper>)}</Box></Container></Box>;
}

function SectionHeading({ eyebrow, title, description, light = false }: { eyebrow: string; title: string; description: string; light?: boolean }) {
  return <Box sx={{ maxWidth: 760, mx: 'auto', textAlign: 'center', mb: 7 }}><Chip label={eyebrow} size="small" sx={{ mb: 1.5, bgcolor: light ? 'rgba(96,165,250,.12)' : '#eff6ff', color: light ? '#93c5fd' : '#1d4ed8', border: `1px solid ${light ? 'rgba(96,165,250,.3)' : '#bfdbfe'}`, fontWeight: 800, letterSpacing: '.06em' }} /><Typography component="h2" sx={{ fontSize: { xs: '1.8rem', sm: '2.35rem' }, fontWeight: 900, letterSpacing: '-.04em', color: light ? '#fff' : '#0f172a' }}>{title}</Typography><Box sx={{ width: 58, height: 4, mx: 'auto', mt: 1.5, mb: 2, borderRadius: 2, bgcolor: blue }} /><Typography sx={{ color: light ? '#dbeafe' : '#475569', lineHeight: 1.8 }}>{description}</Typography></Box>;
}

function FeaturesSection() {
  return <Box id="fitur" component="section" sx={{ py: { xs: 8, md: 12 }, bgcolor: '#f8fafc' }}><Container maxWidth="xl"><SectionHeading eyebrow="KEUNGGULAN TEKNOLOGI" title="Fitur Unggulan GIRAS" description="Dirancang sebagai fondasi platform assessment digital yang nyaman digunakan peserta dan siap dikembangkan untuk berbagai kebutuhan organisasi." /><Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2,1fr)', lg: 'repeat(3,1fr)' }, gap: 2.5 }}>{features.map((feature) => <Card key={feature.title} sx={{ p: 3, borderRadius: 3, border: '1px solid #e2e8f0', boxShadow: 'none', transition: 'all .25s ease', '&:hover': { transform: 'translateY(-5px)', boxShadow: '0 18px 30px -20px rgba(15,23,42,.35)', borderColor: feature.color } }}><Box sx={{ width: 54, height: 54, display: 'grid', placeItems: 'center', borderRadius: 2, bgcolor: `${feature.color}16`, color: feature.color, mb: 2.5 }}>{feature.icon}</Box><Typography variant="h6" sx={{ fontWeight: 900, mb: 1 }}>{feature.title}</Typography><Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75, minHeight: 72 }}>{feature.description}</Typography><Divider sx={{ my: 2 }} /><Typography variant="caption" sx={{ color: feature.color, fontWeight: 900 }}>{feature.footer}<ArrowForwardOutlinedIcon sx={{ fontSize: 14, verticalAlign: 'middle', ml: 0.5 }} /></Typography></Card>)}</Box></Container></Box>;
}

function CategoriesSection() {
  const taxonomyQuery = useCatalogTaxonomy();
  const dynamicItems = taxonomyQuery.data?.exam_categories ?? [];
  const displayedCategories =
    dynamicItems.length > 0
      ? dynamicItems.slice(0, 8).map((cat, idx) => ({
          icon: <AssessmentOutlinedIcon />,
          title: cat.name,
          subtitle: cat.market_category_code || cat.code,
          color: CATEGORY_PALETTE[idx % CATEGORY_PALETTE.length],
        }))
      : FALLBACK_CATEGORIES;

  const audiences = [
    { icon: <PersonOutlineOutlinedIcon />, title: 'INDIVIDU', text: 'Persiapkan ujian secara mandiri, pantau progres, dan raih hasil terbaik.', color: '#fbbf24' },
    { icon: <SchoolOutlinedIcon />, title: 'SEKOLAH & BIMBEL', text: 'Selenggarakan tryout online dan pantau performa peserta secara terstruktur.', color: '#22d3ee' },
    { icon: <BusinessOutlinedIcon />, title: 'PERUSAHAAN', text: 'Bangun assessment rekrutmen dan pengukuran kompetensi yang objektif.', color: '#60a5fa' },
  ];
  return <Box id="kategori" component="section" sx={{ py: { xs: 8, md: 12 }, bgcolor: '#fff', borderTop: '1px solid #e2e8f0' }}><Container maxWidth="xl"><SectionHeading eyebrow="PILIHAN PROGRAM" title="Melayani Berbagai Jenis Ujian" description="Satu fondasi untuk berbagai kebutuhan assessment akademik, karier, pendidikan, dan organisasi." /><Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,1fr)', sm: 'repeat(4,1fr)', lg: 'repeat(8,1fr)' }, gap: 1.5, mb: 8 }}>{displayedCategories.map((category) => <Card key={category.title} sx={{ p: 1.5, textAlign: 'center', borderRadius: 2.5, border: '1px solid #e2e8f0', boxShadow: 'none', bgcolor: '#f8fafc', '&:hover': { bgcolor: '#eff6ff', borderColor: '#93c5fd' } }}><Box sx={{ width: 44, height: 44, mx: 'auto', mb: 1, display: 'grid', placeItems: 'center', borderRadius: '50%', bgcolor: `${category.color}18`, color: category.color }}>{category.icon}</Box><Typography sx={{ fontSize: '0.68rem', fontWeight: 900 }}>{category.title}</Typography><Typography variant="caption" color="text.secondary">{category.subtitle}</Typography></Card>)}</Box><Box sx={{ p: { xs: 3, sm: 5 }, borderRadius: 4, color: '#fff', background: 'linear-gradient(110deg, #0f172a, #1e3a8a)', boxShadow: '0 20px 50px -25px rgba(15,23,42,.65)' }}><Box sx={{ textAlign: 'center', maxWidth: 620, mx: 'auto', mb: 4 }}><Typography variant="caption" sx={{ color: '#fbbf24', fontWeight: 900, letterSpacing: '.16em' }}>SOLUSI TERPADU</Typography><Typography sx={{ mt: 0.75, fontSize: { xs: '1.6rem', sm: '2rem' }, fontWeight: 900 }}>Untuk siapa GIRAS dibuat?</Typography></Box><Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3,1fr)' }, gap: 2 }}>{audiences.map((audience) => <Box key={audience.title} sx={{ p: 2.5, borderRadius: 3, bgcolor: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.1)' }}><Box sx={{ width: 46, height: 46, display: 'grid', placeItems: 'center', borderRadius: 1.5, bgcolor: audience.color, color: '#0f172a', mb: 1.5 }}>{audience.icon}</Box><Typography sx={{ fontWeight: 900 }}>{audience.title}</Typography><Typography variant="body2" sx={{ mt: 1, color: '#cbd5e1', lineHeight: 1.7 }}>{audience.text}</Typography><Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 2, color: '#a7f3d0', fontWeight: 700 }}><CheckCircleOutlinedIcon sx={{ fontSize: 15 }} /> Siap dikembangkan sesuai kebutuhan</Typography></Box>)}</Box></Box></Container></Box>;
}

function AnalyticsSection() {
  return <Box id="analytics" component="section" sx={{ py: { xs: 8, md: 12 }, bgcolor: '#0f172a', color: '#fff', position: 'relative' }}><Container maxWidth="xl"><SectionHeading light eyebrow="DASHBOARD DIAGNOSTIK" title="Analytics yang Membuatmu Lebih Unggul" description="Bukan sekadar skor. GIRAS dirancang untuk membantu mengubah data pengerjaan menjadi pemahaman dan langkah belajar berikutnya." /><Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(220px, .85fr) minmax(260px, 1fr) minmax(300px, 1.3fr)' }, gap: 2, p: { xs: 2, sm: 3 }, borderRadius: 4, bgcolor: 'rgba(30,41,59,.8)', border: '1px solid #334155' }}><AnalyticsGauge /><TopicPanel /><TrendPanel /></Box></Container></Box>;
}

function AnalyticsGauge() {
  return <Box sx={{ p: 2.5, borderRadius: 3, bgcolor: 'rgba(15,23,42,.85)', border: '1px solid #334155' }}><Typography variant="caption" sx={{ color: '#cbd5e1', fontWeight: 900, letterSpacing: '.08em' }}>PERFORMA KOMPETENSI</Typography><Box sx={{ width: 150, height: 150, mx: 'auto', my: 2.5, p: 1.5, borderRadius: '50%', background: 'conic-gradient(#3b82f6 0 82%, #1e293b 82% 100%)' }}><Box sx={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', alignContent: 'center', borderRadius: '50%', bgcolor: '#0f172a' }}><Typography sx={{ fontSize: '2rem', fontWeight: 900 }}>82%</Typography><Typography variant="caption" sx={{ color: '#94a3b8' }}>Skor rata-rata</Typography></Box></Box>{[['TWK', '78%', '#3b82f6'], ['TIU', '90%', '#34d399'], ['TKP', '82%', '#fbbf24']].map(([label, value, color]) => <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', p: 1, mb: 0.75, borderRadius: 1.5, bgcolor: 'rgba(30,41,59,.7)' }}><Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}><Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: color }} />{label}</Typography><Typography variant="caption" sx={{ color, fontWeight: 900 }}>{value}</Typography></Box>)}</Box>;
}

function TopicPanel() {
  const topics = [['Aritmatika & Aljabar', 85, '#60a5fa'], ['Silogisme & Logika', 72, '#818cf8'], ['Verbal & Analogi', 68, '#fbbf24'], ['Geometri & Spasial', 92, '#34d399'], ['Penalaran Analitis', 75, '#38bdf8']];
  return <Box sx={{ p: 2.5, borderRadius: 3, bgcolor: 'rgba(15,23,42,.85)', border: '1px solid #334155' }}><Typography variant="caption" sx={{ color: '#cbd5e1', fontWeight: 900, letterSpacing: '.08em' }}>ANALISIS TOPIK UJIAN</Typography>{topics.map(([label, value, color]) => <Box key={String(label)} sx={{ mt: 2 }}><Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.6 }}><Typography variant="caption" sx={{ color: '#cbd5e1' }}>{label}</Typography><Typography variant="caption" sx={{ color, fontWeight: 900 }}>{value}%</Typography></Box><LinearProgress variant="determinate" value={Number(value)} sx={{ height: 7, borderRadius: 10, bgcolor: '#1e293b', '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 10 } }} /></Box>)}<Box sx={{ mt: 3, p: 1.5, borderRadius: 2, bgcolor: '#1e293b', color: '#cbd5e1', fontSize: '0.75rem' }}><span style={{ color: '#fbbf24' }}>💡 </span>Tingkatkan latihan <strong style={{ color: '#fff' }}>Verbal & Analogi</strong> untuk memperkuat hasil berikutnya.</Box></Box>;
}

function TrendPanel() {
  return <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}><Box sx={{ p: 2.5, flex: 1, borderRadius: 3, bgcolor: 'rgba(15,23,42,.85)', border: '1px solid #334155' }}><Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography variant="caption" sx={{ color: '#cbd5e1', fontWeight: 900, letterSpacing: '.08em' }}>TREND SKOR</Typography><Typography variant="caption" sx={{ color: '#34d399', fontWeight: 900 }}>↗ +32 poin</Typography></Box><Box sx={{ height: 155, mt: 2 }}><svg aria-hidden="true" width="100%" height="100%" viewBox="0 0 320 130" preserveAspectRatio="none"><defs><linearGradient id="landingTrend" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#3b82f6" stopOpacity=".45" /><stop offset="100%" stopColor="#3b82f6" stopOpacity="0" /></linearGradient></defs><path d="M 15 108 Q 70 95 120 75 T 220 48 T 305 16 L 305 115 L 15 115 Z" fill="url(#landingTrend)" /><polyline points="15,108 75,94 130,76 190,61 250,37 305,16" fill="none" stroke="#60a5fa" strokeWidth="3" strokeLinecap="round" /><circle cx="305" cy="16" r="5" fill="#f97316" stroke="#fff" strokeWidth="2" /></svg></Box><Box sx={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.65rem' }}><span>OKT</span><span>NOV</span><span>DES</span><span>JAN</span><span>FEB</span><span>MAR</span></Box></Box><Box sx={{ p: 2, borderRadius: 3, bgcolor: 'rgba(127,29,29,.35)', border: '1px solid rgba(244,63,94,.35)' }}><Typography variant="caption" sx={{ color: '#fda4af', fontWeight: 900 }}>⚠ AREA YANG PERLU DITINGKATKAN</Typography><Typography variant="body2" sx={{ mt: 1, color: '#e2e8f0', lineHeight: 1.6 }}>Gunakan data pengerjaan untuk menyusun latihan yang lebih fokus dan konsisten.</Typography></Box></Box>;
}

function BusinessSection() {
  const plans = [
    { label: 'B2C • INDIVIDU', title: 'Paket Mandiri', description: 'Cocok untuk peserta yang ingin berlatih dan memantau progres secara mandiri.', color: '#2563eb', button: 'Lihat Paket Tryout', to: '/packages' },
    { label: 'B2B • INSTITUSI', title: 'Paket Edukasi & Bimbel', description: 'Solusi untuk sekolah, bimbingan belajar, dan institusi pendidikan.', color: '#fbbf24', button: 'Daftar Akun Institusi', to: '/register', highlight: true },
    { label: 'ENTERPRISE', title: 'Corporate Assessment', description: 'Assessment rekrutmen dan pengukuran kompetensi untuk organisasi.', color: '#059669', button: 'Mulai Sekarang', to: '/register' },
  ];
  return <Box id="model-bisnis" component="section" sx={{ py: { xs: 8, md: 12 }, bgcolor: '#f8fafc' }}><Container maxWidth="xl"><SectionHeading eyebrow="SOLUSI & PENAWARAN" title="Model Bisnis yang Fleksibel" description="Mulai dari pengalaman tryout individu hingga kebutuhan assessment berskala institusi dan enterprise." /><Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3,1fr)' }, gap: 2.5 }}>{plans.map((plan) => <Card key={plan.title} sx={{ p: 3.5, borderRadius: 3, color: plan.highlight ? '#fff' : '#0f172a', bgcolor: plan.highlight ? '#0f1f4b' : '#fff', border: plan.highlight ? '2px solid #2563eb' : '1px solid #e2e8f0', boxShadow: plan.highlight ? '0 20px 40px -20px rgba(37,99,235,.55)' : 'none', position: 'relative' }}>{plan.highlight && <Chip label="Paling populer" size="small" sx={{ position: 'absolute', top: -13, left: '50%', transform: 'translateX(-50%)', bgcolor: '#fbbf24', color: '#0f172a', fontWeight: 900 }} />}<Chip label={plan.label} size="small" sx={{ bgcolor: plan.highlight ? '#1d4ed8' : `${plan.color}18`, color: plan.highlight ? '#fff' : plan.color, fontWeight: 900 }} /><Typography sx={{ mt: 2, fontSize: '1.45rem', fontWeight: 900 }}>{plan.title}</Typography><Typography variant="body2" sx={{ mt: 1, color: plan.highlight ? '#cbd5e1' : '#64748b', lineHeight: 1.7, minHeight: 48 }}>{plan.description}</Typography><Divider sx={{ my: 2.5, borderColor: plan.highlight ? '#334155' : '#e2e8f0' }} />{['Tryout dan assessment terstruktur', 'Laporan progres peserta', 'Siap dikembangkan sesuai kebutuhan', 'Pengalaman multi-device'].map((item) => <Typography key={item} variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.25, color: plan.highlight ? '#e2e8f0' : '#475569' }}><CheckCircleOutlinedIcon sx={{ fontSize: 17, color: plan.color }} />{item}</Typography>)}<Button component={Link} to={plan.to} fullWidth variant={plan.highlight ? 'contained' : 'outlined'} sx={{ mt: 2, py: 1.25, color: plan.highlight ? '#0f172a' : plan.color, bgcolor: plan.highlight ? '#fbbf24' : 'transparent', borderColor: plan.color, '&:hover': { bgcolor: plan.highlight ? '#fcd34d' : `${plan.color}10` } }}>{plan.button}</Button></Card>)}</Box></Container></Box>;
}

function AdvantagesSection() {
  return <Box id="keunggulan" component="section" sx={{ py: { xs: 8, md: 12 }, bgcolor: '#fff', borderTop: '1px solid #e2e8f0' }}><Container maxWidth="xl"><Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(300px, .8fr) minmax(0, 1.2fr)' }, gap: 5, alignItems: 'center' }}><Box sx={{ p: { xs: 3, sm: 4 }, borderRadius: 4, color: '#fff', background: 'linear-gradient(135deg, #1d4ed8, #0284c7)', boxShadow: '0 20px 45px -24px rgba(37,99,235,.75)' }}><Typography variant="caption" sx={{ color: '#fde68a', fontWeight: 900, letterSpacing: '.14em' }}>KOMITMEN KUALITAS</Typography><Typography sx={{ mt: 1, fontSize: { xs: '1.65rem', sm: '2.1rem' }, lineHeight: 1.2, fontWeight: 900 }}>Mengapa memilih GIRAS?</Typography><Typography sx={{ mt: 2, color: '#dbeafe', lineHeight: 1.8 }}>Kami membangun ekosistem assessment digital yang memprioritaskan kejelasan alur, kualitas data, dan pengalaman pengguna.</Typography><Box sx={{ mt: 3, p: 2, borderRadius: 2.5, bgcolor: 'rgba(255,255,255,.14)', border: '1px solid rgba(255,255,255,.2)' }}><Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}><Box sx={{ width: 46, height: 46, display: 'grid', placeItems: 'center', borderRadius: 1.5, bgcolor: '#fbbf24', color: '#0f172a' }}><EmojiEventsOutlinedIcon /></Box><Box><Typography sx={{ fontWeight: 900 }}>Pengalaman assessment modern</Typography><Typography variant="caption" sx={{ color: '#dbeafe' }}>Dibangun dengan arsitektur yang siap tumbuh</Typography></Box></Box></Box><Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3, color: '#bfdbfe', fontSize: '0.72rem', fontWeight: 700 }}><span>Terstruktur</span><span>Terukur</span><span>Terintegrasi</span></Box></Box><Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>{advantages.map(([title, description]) => <Card key={title} sx={{ p: 2, borderRadius: 2.5, border: '1px solid #e2e8f0', boxShadow: 'none' }}><Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}><Box sx={{ width: 28, height: 28, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: '50%', bgcolor: '#dcfce7', color: '#059669' }}><CheckCircleOutlinedIcon sx={{ fontSize: 17 }} /></Box><Box><Typography variant="subtitle2" sx={{ fontWeight: 900 }}>{title}</Typography><Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.6, lineHeight: 1.6 }}>{description}</Typography></Box></Box></Card>)}</Box></Box></Container></Box>;
}

function TestimonialsSection() {
  return <Box id="testimoni" component="section" sx={{ py: { xs: 7, md: 9 }, bgcolor: '#f8fafc', borderTop: '1px solid #e2e8f0' }}><Container maxWidth="xl"><Box sx={{ p: { xs: 3, sm: 5 }, borderRadius: 4, color: '#fff', background: 'linear-gradient(100deg, #1e3a8a, #1e40af, #0f172a)', boxShadow: '0 20px 45px -25px rgba(30,64,175,.6)', display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(280px, .8fr) minmax(0, 1.2fr)' }, gap: 4, alignItems: 'center' }}><Box sx={{ textAlign: { xs: 'center', lg: 'left' } }}><Typography variant="caption" sx={{ color: '#fcd34d', fontWeight: 900, letterSpacing: '.14em' }}>PENGALAMAN PENGGUNA</Typography><Typography sx={{ mt: 1, fontSize: '1.5rem', fontWeight: 900 }}>Platform yang dirancang untuk pengalaman belajar lebih baik.</Typography><Box sx={{ display: 'flex', alignItems: 'center', justifyContent: { xs: 'center', lg: 'flex-start' }, gap: 1, mt: 2 }}><Box sx={{ display: 'flex', color: '#fbbf24' }}>{Array.from({ length: 5 }, (_, index) => <StarRoundedIcon key={index} />)}</Box><Typography sx={{ fontWeight: 900 }}>4.8 / 5</Typography></Box><Typography variant="caption" sx={{ display: 'block', mt: 1, color: '#bfdbfe' }}>Umpan balik peserta simulasi GIRAS</Typography></Box><Box sx={{ p: { xs: 2.5, sm: 3.5 }, borderRadius: 3, bgcolor: 'rgba(255,255,255,.1)', border: '1px solid rgba(255,255,255,.13)' }}><Typography sx={{ fontSize: { xs: '1rem', sm: '1.15rem' }, lineHeight: 1.8, fontStyle: 'italic', color: '#f1f5f9' }}>“Tryout yang terstruktur membuat saya lebih mudah melihat bagian mana yang harus diperbaiki. Alurnya sederhana, tetapi insight yang diberikan terasa membantu.”</Typography><Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 2.5 }}><Avatar sx={{ bgcolor: '#fbbf24', color: '#0f172a', fontWeight: 900 }}>AF</Avatar><Box><Typography variant="subtitle2" sx={{ fontWeight: 900 }}>Ahmad F.</Typography><Typography variant="caption" sx={{ color: '#fcd34d' }}>Peserta tryout GIRAS</Typography></Box></Box></Box></Box></Container></Box>;
}

function FinalCtaSection() {
  return <Box component="section" sx={{ py: { xs: 7, md: 9 }, bgcolor: '#fff' }}><Container maxWidth="xl"><Box sx={{ p: { xs: 3, sm: 5 }, borderRadius: 4, color: '#fff', background: 'linear-gradient(135deg, #1d4ed8, #1e3a8a 65%, #0f172a)', display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.5fr) minmax(260px, .7fr)' }, gap: 3, alignItems: 'center', overflow: 'hidden' }}><Box><Chip label="LANGKAH AWAL KESUKSESANMU" size="small" sx={{ bgcolor: 'rgba(251,191,36,.18)', color: '#fcd34d', border: '1px solid rgba(251,191,36,.3)', fontWeight: 900 }} /><Typography sx={{ mt: 1.5, fontSize: { xs: '1.7rem', sm: '2.5rem' }, lineHeight: 1.15, fontWeight: 900 }}>Siap menjadi versi terbaik dirimu?</Typography><Typography sx={{ mt: 1.5, color: '#dbeafe', fontWeight: 600 }}>Mulai latihan terstruktur dan kenali progresmu bersama GIRAS.</Typography><Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4,1fr)' }, gap: 1.5, mt: 3, pt: 2, borderTop: '1px solid rgba(147,197,253,.3)' }}>{[[<TimerOutlinedIcon />, 'Kapan saja'], [<LanguageOutlinedIcon />, 'Di mana saja'], [<TrendingUpOutlinedIcon />, 'Hasil terukur'], [<VerifiedOutlinedIcon />, 'Dibuat untukmu']].map(([icon, label]) => <Box key={String(label)} sx={{ display: 'flex', alignItems: 'center', gap: 0.6, color: '#dbeafe', fontSize: '0.7rem', fontWeight: 700 }}>{icon}{label}</Box>)}</Box></Box><Box sx={{ p: 2.5, borderRadius: 3, textAlign: 'center', bgcolor: 'rgba(255,255,255,.1)', border: '1px solid rgba(255,255,255,.2)' }}><Typography variant="caption" sx={{ color: '#fcd34d', fontWeight: 900 }}>MULAI HARI INI</Typography><Button component={Link} to="/packages" fullWidth variant="contained" endIcon={<ArrowForwardOutlinedIcon />} sx={{ mt: 1.5, py: 1.5, bgcolor: '#fff', color: '#1d4ed8', '&:hover': { bgcolor: '#fef3c7' } }}>Lihat Katalog Paket</Button><Typography variant="caption" sx={{ display: 'block', mt: 1.5, color: '#bfdbfe' }}>Tidak perlu instalasi aplikasi</Typography></Box></Box></Container></Box>;
}

function Footer() {
  return (
    <Box component="footer" id="kontak" sx={{ pt: 7, pb: 4, bgcolor: '#0f172a', color: '#94a3b8' }}>
      <Container maxWidth="xl">
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr 1fr 1fr' }, gap: 4, pb: 5 }}>
          <Box>
            <Logo light />
            <Typography variant="body2" sx={{ mt: 2, maxWidth: 360, color: '#94a3b8', lineHeight: 1.8 }}>
              GIRAS Tryout Center adalah platform asesmen digital untuk membantu proses belajar, latihan, dan pengukuran kompetensi secara terstruktur.
            </Typography>
            <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 2 }}>
              <LanguageOutlinedIcon sx={{ fontSize: 16, color: '#60a5fa' }} /> Indonesia • Platform asesmen digital
            </Typography>
          </Box>
          <FooterColumn
            title="Program Ujian"
            items={[
              { label: 'Katalog Paket Tryout', to: '/packages' },
              { label: 'Kategori Ujian', href: '#kategori' },
              { label: 'Diagnostik & Analitik', href: '#analytics' },
              { label: 'Daftar Gratis', to: '/register' },
            ]}
          />
          <FooterColumn
            title="Solusi"
            items={[
              { label: 'Paket Individu (B2C)', to: '/packages' },
              { label: 'Sekolah & Bimbel (B2B)', href: '#model-bisnis' },
              { label: 'Corporate & Training', href: '#model-bisnis' },
              { label: 'Keunggulan Platform', href: '#keunggulan' },
            ]}
          />
          <FooterColumn
            title="Bantuan & Legal"
            items={[
              { label: 'Fitur Utama', href: '#fitur' },
              { label: 'Masuk Akun', to: '/login' },
              { label: 'Kebijakan Privasi (UU PDP)', to: '/privacy' },
              { label: 'Testimoni Peserta', href: '#testimoni' },
            ]}
          />
        </Box>
        <Divider sx={{ borderColor: '#1e293b' }} />
        <Box sx={{ pt: 3, display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
          <Typography variant="caption">© 2026 GIRAS TRYOUT CENTER. Hak Cipta Dilindungi.</Typography>
          <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Box component="span" sx={{ width: 16, height: 10, bgcolor: '#dc2626', borderRadius: 0.5 }} />
            Dirancang dengan dedikasi di Indonesia
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}

function FooterColumn({
  title,
  items,
}: {
  title: string;
  items: Array<{ label: string; to?: string; href?: string }>;
}) {
  return (
    <Box>
      <Typography variant="subtitle2" sx={{ color: '#fff', fontWeight: 900, mb: 1.5 }}>
        {title}
      </Typography>
      {items.map((item) =>
        item.to ? (
          <Button
            key={item.label}
            component={Link}
            to={item.to}
            sx={{
              display: 'block',
              p: 0,
              mb: 0.8,
              color: '#94a3b8',
              fontSize: '0.75rem',
              textTransform: 'none',
              textAlign: 'left',
              '&:hover': { color: '#60a5fa' },
            }}
          >
            {item.label}
          </Button>
        ) : (
          <Button
            key={item.label}
            href={item.href ?? '#beranda'}
            sx={{
              display: 'block',
              p: 0,
              mb: 0.8,
              color: '#94a3b8',
              fontSize: '0.75rem',
              textTransform: 'none',
              textAlign: 'left',
              '&:hover': { color: '#60a5fa' },
            }}
          >
            {item.label}
          </Button>
        ),
      )}
    </Box>
  );
}
