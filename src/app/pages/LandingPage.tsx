import { useEffect, useMemo, useState } from 'react';

import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  LinearProgress,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';

import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import AutoGraphOutlinedIcon from '@mui/icons-material/AutoGraphOutlined';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import LanguageOutlinedIcon from '@mui/icons-material/LanguageOutlined';
import LaptopMacOutlinedIcon from '@mui/icons-material/LaptopMacOutlined';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import PlayCircleOutlinedIcon from '@mui/icons-material/PlayCircleOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';

import { usePageMeta } from '@/components/ui/usePageMeta';
import { useAuthStore } from '@/core/auth/authStore';
import { listPackages } from '@/domains/billing/api/billingApi';
import { PackageCheckoutDialog } from '@/domains/billing/components/CatalogDialogs';
import PackageCatalogCard from '@/domains/billing/components/PackageCatalogCard';
import type { TryoutPackage } from '@/domains/billing/types/billing.types';
import { PUBLIC_CONTAINER_SX } from '@/layouts/publicNav';

import sdBelajarKelompok from '@/assets/carousel/sd-belajar-kelompok.webp';
import smpKelas from '@/assets/carousel/smp-kelas.webp';
import smaUjian from '@/assets/carousel/sma-ujian.webp';
import mahasiswaLab from '@/assets/carousel/mahasiswa-lab.webp';
import cpnsPembekalan from '@/assets/carousel/cpns-pembekalan.webp';
import kedinasanBimbel from '@/assets/carousel/kedinasan-bimbel.webp';
import instansiLan from '@/assets/carousel/instansi-lan.webp';

const fontFamily = '"Poppins", sans-serif';
const blue = '#2563eb';
const navy = '#0b132b';
const orange = '#f97316';

const assessmentSlides = [
  { category: 'SD / MI', image: sdBelajarKelompok },
  { category: 'SMP / MTs', image: smpKelas },
  { category: 'SMA / SMK & UTBK', image: smaUjian },
  { category: 'Mahasiswa & PTN', image: mahasiswaLab },
  { category: 'CPNS & PPPK', image: cpnsPembekalan },
  { category: 'Sekolah Kedinasan', image: kedinasanBimbel },
  { category: 'Corporate & Training', image: instansiLan },
];

const exploreCards = [
  {
    icon: <LaptopMacOutlinedIcon />,
    color: '#2563eb',
    eyebrow: 'TEKNOLOGI CBT & ANALITIK',
    title: 'Fitur Unggulan & Diagnostik',
    description:
      'Simulasi CBT tahan gangguan jaringan, audio listening, rumus KaTeX, profil non-diagnostik, serta analitik topik & CTT.',
    to: '/fitur',
    cta: 'Pelajari Fitur',
  },
  {
    icon: <LayersOutlinedIcon />,
    color: '#0284c7',
    eyebrow: 'KATALOG MODULAR',
    title: 'Kategori Ujian & Jenjang',
    description:
      'Dari SD/SMP/SMA, TKA, UTBK-SNBT, CPNS, PPPK, Kedinasan hingga bahasa & asesmen khusus dalam satu ekosistem dinamis.',
    to: '/kategori',
    cta: 'Lihat Kategori',
  },
  {
    icon: <BusinessOutlinedIcon />,
    color: '#059669',
    eyebrow: 'B2C • B2B • ENTERPRISE',
    title: 'Solusi Individu & Institusi',
    description:
      'Portal multi-tenant untuk sekolah, bimbel, lembaga kursus/training, hingga rekrutmen corporate HRD + API & Webhook.',
    to: '/solusi',
    cta: 'Lihat Solusi',
  },
];

const testimonials = [
  {
    initials: 'AF',
    avatarBg: '#fbbf24',
    avatarColor: '#0f172a',
    name: 'Ahmad F.',
    role: 'Peserta simulasi seleksi',
    quote:
      'Tryout yang terstruktur membuat saya lebih mudah melihat subtes mana yang masih perlu diperbaiki. Alurnya sederhana, tetapi diagnostiknya sangat membantu.',
  },
  {
    initials: 'NR',
    avatarBg: '#38bdf8',
    avatarColor: '#0f172a',
    name: 'Nadia R.',
    role: 'Siswa kelas 12 SMA',
    quote:
      'Tampilan soal matematika dengan rumus rapi dan pembahasan per topik bikin evaluasi setelah latihan jauh lebih cepat dipahami.',
  },
  {
    initials: 'DP',
    avatarBg: '#34d399',
    avatarColor: '#0f172a',
    name: 'Dimas P.',
    role: 'Koordinator tryout bimbel',
    quote:
      'Distribusi kode akses kelas dan rekap hasil peserta berjalan jauh lebih tertata tanpa perlu olah nilai manual satu per satu.',
  },
];

export default function LandingPage() {
  usePageMeta({
    title: 'Platform Tryout Digital CPNS, UTBK, Kedinasan & Sekolah',
    description:
      'Simulasi CAT/CBT modern untuk persiapan CPNS (TWK/TIU/TKP), UTBK-SNBT, Sekolah Kedinasan, SD/SMP/SMA, serta solusi B2B sekolah, bimbel, corporate & training.',
  });

  const navigate = useNavigate();
  const isAuthenticated = Boolean(useAuthStore((state) => state.accessToken));
  const [selectedPackage, setSelectedPackage] = useState<TryoutPackage | null>(null);

  const handleSelectPackage = (pkg: TryoutPackage) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/packages' } });
      return;
    }
    setSelectedPackage(pkg);
  };

  return (
    <Box
      sx={{
        bgcolor: '#f8fafc',
        color: '#0f172a',
        fontFamily,
        overflowX: 'clip',
      }}
    >
      <TopBanner />
      <HeroSection />
      <StatsSection />
      <FeaturedPackagesSection onSelectPackage={handleSelectPackage} />
      <LearningJourneySection />
      <ExploreHighlightsSection />
      <TestimonialsSection />
      <FinalCtaSection />

      <PackageCheckoutDialog
        key={selectedPackage?.id ?? 'closed'}
        selectedPackage={selectedPackage}
        onClose={() => setSelectedPackage(null)}
      />
    </Box>
  );
}

const TOP_BANNER_ITEMS = [
  {
    badge: 'BARU',
    badgeBg: '#fbbf24',
    badgeColor: '#1e3a8a',
    text: 'Platform asesmen & CBT digital GIRAS siap membantu persiapan ujianmu.',
  },
  {
    badge: 'GRATIS',
    badgeBg: '#34d399',
    badgeColor: '#064e3b',
    text: 'Coba simulasi gratis lintas jenjang lengkap dengan pembahasan & diagnostik topik.',
  },
  {
    badge: 'CBT',
    badgeBg: '#38bdf8',
    badgeColor: '#0c4a6e',
    text: 'Dilengkapi auto-save tahan gangguan jaringan, audio listening & rumus matematika KaTeX.',
  },
  {
    badge: 'B2B',
    badgeBg: '#c4b5fd',
    badgeColor: '#2e1065',
    text: 'Tersedia portal multi-tenant untuk Sekolah, Bimbel, Lembaga Kursus & Rekrutmen HRD.',
  },
  {
    badge: 'KODE AKSES',
    badgeBg: '#fde047',
    badgeColor: '#713f12',
    text: 'Punya kode akses dari sekolah atau bimbel? Tukarkan langsung di halaman Katalog Paket.',
  },
] as const;

function TopBanner() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;

    let fadeTimeout: number | undefined;
    const interval = window.setInterval(() => {
      setIsVisible(false);
      fadeTimeout = window.setTimeout(() => {
        setActiveIndex((prev) => (prev + 1) % TOP_BANNER_ITEMS.length);
        setIsVisible(true);
      }, 500);
    }, 5200);

    return () => {
      window.clearInterval(interval);
      if (fadeTimeout !== undefined) {
        window.clearTimeout(fadeTimeout);
      }
    };
  }, [isPaused]);

  const currentItem = TOP_BANNER_ITEMS[activeIndex];

  return (
    <Box
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      sx={{ bgcolor: '#eff6ff', pt: 1.25, pb: 0.5 }}
    >
      <Box
        sx={{
          ...PUBLIC_CONTAINER_SX,
          background: 'linear-gradient(90deg, #1e3a8a, #1d4ed8, #0284c7)',
          color: '#fff',
          borderRadius: 0,
          px: { xs: 2, sm: 2.5, md: 3 },
          py: 1.15,
          boxShadow: '0 8px 20px -14px rgba(29, 78, 216, 0.55)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            flexWrap: 'wrap',
            fontSize: { xs: '0.82rem', sm: '0.875rem' },
            lineHeight: 1.45,
            minHeight: 26,
          }}
        >
          <Box
            aria-live="polite"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              fontWeight: 500,
              minWidth: 0,
              flex: 1,
              opacity: isVisible ? 1 : 0,
              transition: 'opacity 500ms cubic-bezier(0.4, 0, 0.2, 1)',
              willChange: 'opacity',
            }}
          >
            <Chip
              label={currentItem.badge}
              size="small"
              sx={{
                height: 24,
                bgcolor: currentItem.badgeBg,
                color: currentItem.badgeColor,
                fontWeight: 900,
                fontSize: '0.7rem',
                flexShrink: 0,
              }}
            />
            <Box
              component="span"
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {currentItem.text}
            </Box>
          </Box>
          <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1.25, color: '#dbeafe', fontWeight: 600, flexShrink: 0 }}>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
              <StarRoundedIcon sx={{ color: '#fbbf24', fontSize: 18 }} />
              <span>Tryout terstruktur</span>
            </Box>
            <span>•</span>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
              <SupportAgentOutlinedIcon sx={{ fontSize: 18 }} />
              <span>Siap B2C &amp; B2B</span>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

function HeroSection() {
  const halo =
    '0 0 6px rgba(255,255,255,.95), 0 0 16px rgba(255,255,255,.9), 0 1px 2px rgba(255,255,255,.9)';

  return (
    <Box
      id="beranda"
      component="section"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        pt: 0,
        pb: { xs: 7, md: 10 },
        bgcolor: '#ffffff',
      }}
    >
      <AssessmentCarousel />

      <Box
        sx={{
          ...PUBLIC_CONTAINER_SX,
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Box
          sx={{
            minHeight: { xs: 440, md: 500 },
            maxWidth: 1320,
            mx: 'auto',
            pt: { xs: 4, md: 7 },
            textAlign: 'center',
          }}
        >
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
              fontSize: { xs: '0.72rem', md: '0.84rem' },
              letterSpacing: '.05em',
              boxShadow: '0 10px 24px -12px rgba(11,19,43,.65)',
              '& .MuiChip-icon': { color: '#fbbf24' },
            }}
          />

          <Typography
            component="h1"
            sx={{
              whiteSpace: { xs: 'normal', sm: 'nowrap' },
              fontSize: { xs: '1.35rem', sm: 'clamp(1.35rem, 3vw, 2.55rem)' },
              lineHeight: 1.15,
              fontWeight: 900,
              letterSpacing: '-.03em',
              color: '#0f172a',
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
              mt: 2.25,
              color: '#1d4ed8',
              fontWeight: 900,
              fontSize: { xs: '0.95rem', sm: '1.15rem', md: '1.32rem' },
              letterSpacing: '.04em',
              textTransform: 'uppercase',
              textShadow: halo,
            }}
          >
            Ukur Kemampuanmu, Tingkatkan Potensimu, dan Raih Masa Depanmu!
          </Typography>

          <Typography
            sx={{
              maxWidth: { xs: '100%', md: 980 },
              mx: 'auto',
              mt: 2,
              color: '#1e293b',
              fontWeight: 500,
              fontSize: { xs: '0.94rem', sm: '1.04rem', md: '1.1rem' },
              lineHeight: 1.8,
              textAlign: 'center',
              textWrap: 'pretty',
              textShadow: halo,
            }}
          >
            <strong style={{ color: '#0f172a', fontWeight: 800 }}>GIRAS Tryout Center</strong>{' '}
            membantu mengukur kemampuan akademik, mengenali kekuatan dan kelemahan, serta menemukan
            alur belajar yang tepat — baik untuk peserta mandiri maupun institusi pendidikan dan
            organisasi.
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
            <Button
              component={Link}
              to="/packages"
              variant="contained"
              size="large"
              startIcon={<PlayCircleOutlinedIcon />}
              sx={{
                px: 4,
                py: 1.5,
                borderRadius: 2.5,
                fontSize: '0.96rem',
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
              Lihat Semua Paket
            </Button>

            <Button
              component={Link}
              to="/kategori"
              variant="outlined"
              size="large"
              startIcon={<LayersOutlinedIcon />}
              sx={{
                px: 4,
                py: 1.5,
                borderRadius: 2.5,
                fontSize: '0.96rem',
                fontWeight: 800,
                color: '#1e3a8a',
                bgcolor: 'rgba(255,255,255,0.92)',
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
      </Box>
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
      aria-label="Ilustrasi peserta asesmen GIRAS"
      sx={{
        position: 'absolute',
        zIndex: 0,
        top: 0,
        left: 0,
        width: '100%',
        height: { xs: 570, md: 650 },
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
        </Box>
      ))}
    </Box>
  );
}

function HeroPreview() {
  return (
    <Box
      sx={{
        maxWidth: 1180,
        mx: 'auto',
        mt: { xs: 5, md: 6.5 },
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 2fr) minmax(280px, 1fr)' },
        gap: 3,
        alignItems: 'center',
      }}
    >
      <Paper
        sx={{
          overflow: 'hidden',
          borderRadius: 3.5,
          border: '1px solid #dbe4f0',
          boxShadow: '0 28px 65px -28px rgba(15,23,42,.28)',
        }}
      >
        <Box
          sx={{
            bgcolor: '#0f172a',
            px: 2.25,
            py: 1.35,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            {['#f43f5e', '#f59e0b', '#10b981'].map((color) => (
              <Box key={color} sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: color }} />
            ))}
            <Typography sx={{ ml: 1, color: '#94a3b8', fontSize: '0.68rem', fontFamily: 'monospace' }}>
              giras / dashboard-peserta
            </Typography>
          </Box>
          <Chip
            label="Sistem CBT terintegrasi"
            size="small"
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              height: 22,
              bgcolor: 'rgba(16,185,129,.14)',
              color: '#6ee7b7',
              fontSize: '0.62rem',
              fontWeight: 700,
            }}
          />
        </Box>
        <Box sx={{ p: { xs: 2, sm: 3 }, bgcolor: '#f8fafc' }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 2,
              alignItems: 'center',
              pb: 2,
              borderBottom: '1px solid #e2e8f0',
            }}
          >
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: '1.1rem' }}>Hi, Selamat Belajar!</Typography>
              <Typography variant="caption" color="text.secondary">
                Ringkasan progres &amp; kesiapan belajar GIRAS
              </Typography>
            </Box>
            <Chip
              icon={<SchoolOutlinedIcon />}
              label="Paket Tryout"
              sx={{ display: { xs: 'none', sm: 'inline-flex' }, bgcolor: '#fff', fontWeight: 700 }}
            />
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, minmax(0,1fr))' }, gap: 1.25, my: 2 }}>
            <DashboardMetric label="Skor terbaru" value="87.6" color={blue} />
            <DashboardMetric label="Progres" value="78%" color="#059669" />
            <DashboardMetric label="Tryout aktif" value="12" color="#d97706" />
            <DashboardMetric label="Soal selesai" value="240" color="#4f46e5" />
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 1.5 }}>
            <Paper variant="outlined" sx={{ p: 1.75, borderRadius: 2.5, bgcolor: '#fff' }}>
              <Typography variant="caption" sx={{ fontWeight: 800 }}>Performa per kompetensi</Typography>
              <MockBar label="TWK" value={78} color={blue} />
              <MockBar label="TIU" value={90} color="#10b981" />
              <MockBar label="TKP" value={82} color="#f59e0b" />
            </Paper>
            <Paper variant="outlined" sx={{ p: 1.75, borderRadius: 2.5, bgcolor: '#fff' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="caption" sx={{ fontWeight: 800 }}>Tren skor</Typography>
                <Typography variant="caption" sx={{ color: '#059669', fontWeight: 800 }}>+34.8%</Typography>
              </Box>
              <Box sx={{ height: 95, mt: 1 }}>
                <svg aria-hidden="true" width="100%" height="100%" viewBox="0 0 300 100" preserveAspectRatio="none">
                  <line x1="10" x2="290" y1="85" y2="85" stroke="#e2e8f0" />
                  <line x1="10" x2="290" y1="45" y2="45" stroke="#f1f5f9" />
                  <polyline points="15,78 70,62 125,55 180,43 235,32 285,16" fill="none" stroke={blue} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="285" cy="16" r="5" fill={orange} stroke="#fff" strokeWidth="2" />
                </svg>
              </Box>
            </Paper>
          </Box>
        </Box>
      </Paper>
      <PhonePreview />
    </Box>
  );
}

function DashboardMetric({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 1.15, sm: 1.5 }, borderRadius: 2.5, bgcolor: '#fff' }}>
      <Typography sx={{ fontSize: '0.58rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>{label}</Typography>
      <Typography sx={{ mt: 0.5, fontSize: { xs: '1.15rem', sm: '1.45rem' }, fontWeight: 900, color }}>{value}</Typography>
    </Paper>
  );
}

function MockBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <Box sx={{ mt: 1.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="caption">{label}</Typography>
        <Typography variant="caption" sx={{ fontWeight: 800, color }}>{value}%</Typography>
      </Box>
      <LinearProgress variant="determinate" value={value} sx={{ height: 7, borderRadius: 10, bgcolor: '#f1f5f9', '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 10 } }} />
    </Box>
  );
}

function PhonePreview() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
      <Box sx={{ width: '100%', maxWidth: 310, p: 1.25, bgcolor: '#0f172a', borderRadius: '2.25rem', boxShadow: '0 24px 50px -20px rgba(15,23,42,.65)' }}>
        <Box sx={{ bgcolor: '#fff', borderRadius: '1.75rem', p: 2, pt: 3, minHeight: 360 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', pb: 1.5, borderBottom: '1px solid #f1f5f9' }}>
            <Typography sx={{ fontWeight: 900, fontSize: '0.75rem' }}>Simulasi CAT</Typography>
            <Avatar sx={{ width: 22, height: 22, bgcolor: '#f1f5f9', color: '#64748b' }}>
              <PersonOutlineOutlinedIcon sx={{ fontSize: 14 }} />
            </Avatar>
          </Box>
          <Box sx={{ p: 1.25, mt: 1.5, borderRadius: 2, bgcolor: '#fffbeb', border: '1px solid #fde68a', display: 'flex', justifyContent: 'space-between', gap: 1 }}>
            <Box>
              <Typography sx={{ fontSize: '0.55rem', color: '#b45309', fontWeight: 800, textTransform: 'uppercase' }}>Sisa waktu</Typography>
              <Typography sx={{ fontWeight: 900, fontFamily: 'monospace' }}>01:29:45</Typography>
            </Box>
            <Chip label="Soal 12" size="small" sx={{ bgcolor: blue, color: '#fff', fontSize: '0.6rem' }} />
          </Box>
          <Typography sx={{ mt: 2, fontSize: '0.7rem', color: '#475569', lineHeight: 1.5 }}>
            <Box component="span" sx={{ display: 'block', color: blue, fontWeight: 800, fontSize: '0.6rem', mb: 0.5 }}>
              Soal 12 dari 110
            </Box>
            Ibukota negara Indonesia yang diatur dalam Undang-Undang IKN adalah?
          </Typography>
          {['Surabaya', 'Bandung', 'Nusantara', 'Medan', 'Makassar'].map((option, index) => (
            <Box
              key={option}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                p: 0.8,
                mt: 0.75,
                borderRadius: 1.5,
                border: '1px solid',
                borderColor: option === 'Nusantara' ? '#10b981' : '#e2e8f0',
                bgcolor: option === 'Nusantara' ? '#ecfdf5' : '#fff',
              }}
            >
              <Box sx={{ width: 20, height: 20, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: option === 'Nusantara' ? '#059669' : '#f8fafc', color: option === 'Nusantara' ? '#fff' : '#64748b', fontSize: '0.6rem', fontWeight: 800 }}>
                {String.fromCharCode(65 + index)}
              </Box>
              <Typography sx={{ fontSize: '0.65rem', fontWeight: option === 'Nusantara' ? 700 : 500 }}>{option}</Typography>
            </Box>
          ))}
          <Box sx={{ display: 'flex', gap: 1, mt: 1.5, pt: 1.5, borderTop: '1px solid #f1f5f9', pointerEvents: 'none' }}>
            <Button fullWidth size="small" disabled sx={{ bgcolor: '#f1f5f9', color: '#475569 !important', fontSize: '0.6rem' }}>
              Sebelumnya
            </Button>
            <Button fullWidth size="small" variant="contained" disabled sx={{ bgcolor: `${blue} !important`, color: '#fff !important', fontSize: '0.6rem' }}>
              Berikutnya
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

function StatsSection() {
  const stats = [
    {
      title: 'Asesmen terstruktur',
      subtitle: 'Timer server & auto-save aman',
      icon: <AssessmentOutlinedIcon />,
      bg: '#dbeafe',
      color: blue,
    },
    {
      title: 'Katalog ujian dinamis',
      subtitle: 'Lintas jenjang & tujuan seleksi',
      icon: <MenuBookOutlinedIcon />,
      bg: '#e0e7ff',
      color: '#4f46e5',
    },
    {
      title: 'Diagnostik & analitik',
      subtitle: 'Peta topik, tren skor & pembahasan',
      icon: <AutoGraphOutlinedIcon />,
      bg: '#dcfce7',
      color: '#059669',
    },
    {
      title: 'Responsif multi-perangkat',
      subtitle: 'Nyaman di laptop, tablet & HP',
      icon: <GroupsOutlinedIcon />,
      bg: '#fef3c7',
      color: '#d97706',
    },
  ];

  return (
    <Box component="section" sx={{ py: 4.5, bgcolor: '#fff', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
      <Box sx={PUBLIC_CONTAINER_SX}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4,1fr)' }, gap: 2 }}>
          {stats.map((item) => (
            <Paper
              key={item.title}
              variant="outlined"
              sx={{
                p: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 1.75,
                borderRadius: 3,
                bgcolor: '#f8fafc',
                borderColor: '#e2e8f0',
                transition: 'border-color 180ms ease, transform 180ms ease',
                '&:hover': { borderColor: '#cbd5e1', transform: 'translateY(-2px)' },
              }}
            >
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                  borderRadius: 2,
                  bgcolor: item.bg,
                  color: item.color,
                }}
              >
                {item.icon}
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontSize: '0.88rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.3 }}>
                  {item.title}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mt: 0.25 }}>
                  {item.subtitle}
                </Typography>
              </Box>
            </Paper>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

function FeaturedPackagesSection({
  onSelectPackage,
}: {
  onSelectPackage: (pkg: TryoutPackage) => void;
}) {
  const [tab, setTab] = useState<'featured' | 'free' | 'paid'>('featured');
  const packagesQuery = useQuery({
    queryKey: ['billing-packages'],
    queryFn: () => listPackages(),
  });

  const displayedPackages = useMemo(() => {
    const list = packagesQuery.data ?? [];
    if (tab === 'free') {
      return list.filter((pkg) => pkg.is_free).slice(0, 6);
    }
    if (tab === 'paid') {
      return list.filter((pkg) => !pkg.is_free).slice(0, 6);
    }
    return [...list]
      .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || b.exam_count - a.exam_count)
      .slice(0, 6);
  }, [packagesQuery.data, tab]);

  if (!packagesQuery.isLoading && (packagesQuery.data?.length ?? 0) === 0) {
    return null;
  }

  return (
    <Box component="section" sx={{ py: { xs: 7, md: 9.5 }, bgcolor: '#f8fafc' }}>
      <Box sx={PUBLIC_CONTAINER_SX}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          sx={{
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', md: 'flex-end' },
            gap: 2.5,
            mb: 4,
          }}
        >
          <Box sx={{ maxWidth: 640 }}>
            <Typography variant="overline" sx={{ color: blue, fontWeight: 900, letterSpacing: '.12em' }}>
              KATALOG PAKET LIVE
            </Typography>
            <Typography
              component="h2"
              sx={{
                fontSize: { xs: '1.65rem', sm: '2.15rem' },
                fontWeight: 900,
                letterSpacing: '-.025em',
                mt: 0.4,
                lineHeight: 1.2,
              }}
            >
              Pilihan Paket Tryout Siap Dikerjakan
            </Typography>
            <Typography sx={{ mt: 1, color: '#475569', lineHeight: 1.75 }}>
              Mulai dari simulasi gratis atau pilih paket intensif lengkap dengan evaluasi per kompetensi.
            </Typography>
          </Box>

          {/* Filter Tab Pills */}
          <Paper
            elevation={0}
            sx={{
              p: 0.5,
              borderRadius: 2.5,
              bgcolor: '#e2e8f0',
              display: 'inline-flex',
              gap: 0.5,
            }}
          >
            {(
              [
                { key: 'featured', label: 'Rekomendasi' },
                { key: 'free', label: 'Gratis' },
                { key: 'paid', label: 'Berbayar' },
              ] as const
            ).map((item) => {
              const active = tab === item.key;
              return (
                <Button
                  key={item.key}
                  size="small"
                  onClick={() => setTab(item.key)}
                  sx={{
                    px: 2,
                    py: 0.7,
                    borderRadius: 2,
                    fontWeight: 800,
                    fontSize: '0.8rem',
                    color: active ? '#0f172a' : '#475569',
                    bgcolor: active ? '#ffffff' : 'transparent',
                    boxShadow: active ? '0 2px 6px rgba(15,23,42,.08)' : 'none',
                    '&:hover': { bgcolor: active ? '#ffffff' : 'rgba(255,255,255,.55)' },
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </Paper>
        </Stack>

        {packagesQuery.isLoading ? (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)', lg: 'repeat(3,1fr)' }, gap: 2.5 }}>
            {Array.from({ length: 3 }, (_, idx) => (
              <Skeleton key={idx} variant="rounded" height={380} sx={{ borderRadius: 3.5 }} />
            ))}
          </Box>
        ) : displayedPackages.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              p: 4,
              borderRadius: 3,
              border: '1px dashed #cbd5e1',
              bgcolor: '#fff',
              textAlign: 'center',
            }}
          >
            <Typography sx={{ fontWeight: 700, color: '#334155' }}>
              Belum ada paket pada tab ini.
            </Typography>
            <Button
              size="small"
              onClick={() => setTab('featured')}
              sx={{ mt: 1, fontWeight: 700 }}
            >
              Lihat Rekomendasi Lainnya
            </Button>
          </Paper>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, minmax(0, 1fr))',
                lg: 'repeat(3, minmax(0, 1fr))',
              },
              gap: 2.5,
            }}
          >
            {displayedPackages.map((pkg) => (
              <PackageCatalogCard
                key={pkg.id}
                pkg={pkg}
                compact
                onSelect={onSelectPackage}
              />
            ))}
          </Box>
        )}

        {/* Bottom strip: Access Code hint + View All CTA */}
        <Paper
          elevation={0}
          sx={{
            mt: 4,
            p: { xs: 2.25, sm: 2.75 },
            borderRadius: 3,
            bgcolor: '#ffffff',
            border: '1px solid #e2e8f0',
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                bgcolor: '#eff6ff',
                color: blue,
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <ConfirmationNumberOutlinedIcon fontSize="small" />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: '0.9rem', color: '#0f172a' }}>
                Cari lebih banyak pilihan atau punya kode akses sekolah/bimbel?
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Gunakan filter kategori, jenjang, dan harga di halaman katalog lengkap GIRAS.
              </Typography>
            </Box>
          </Stack>
          <Button
            component={Link}
            to="/packages"
            variant="contained"
            endIcon={<ArrowForwardOutlinedIcon />}
            sx={{
              px: 2.75,
              py: 1.1,
              borderRadius: 2.25,
              fontWeight: 800,
              whiteSpace: 'nowrap',
              background: 'linear-gradient(180deg, #2563eb, #1d4ed8)',
            }}
          >
            Lihat Semua Paket
          </Button>
        </Paper>
      </Box>
    </Box>
  );
}

function LearningJourneySection() {
  const steps = [
    {
      step: '01',
      title: 'Temukan latihan yang pas',
      description:
        'Filter paket berdasarkan kategori ujian, jenjang pendidikan, atau aktifkan langsung dengan kode akses institusi.',
      badges: ['Katalog dinamis', 'Gratis & berbayar', 'Kode akses'],
      accent: '#2563eb',
      bg: '#eff6ff',
    },
    {
      step: '02',
      title: 'Ukur kemampuanmu di CBT',
      description:
        'Kerjakan simulasi dengan timer server, auto-save tahan gangguan jaringan, audio listening, dan rumus KaTeX.',
      badges: ['Timer real-time', 'Offline queue', 'Audio & KaTeX'],
      accent: '#0284c7',
      bg: '#f0f9ff',
    },
    {
      step: '03',
      title: 'Kejar materi yang masih kurang',
      description:
        'Evaluasi skor per subtes, baca pembahasan lengkap, dan pantau tren progres untuk menentukan fokus belajar berikutnya.',
      badges: ['Diagnostik topik', 'Pembahasan lengkap', 'Rapor PDF'],
      accent: '#059669',
      bg: '#ecfdf5',
    },
  ];

  return (
    <Box
      component="section"
      sx={{
        py: { xs: 7, md: 9.5 },
        bgcolor: '#ffffff',
        borderTop: '1px solid #e2e8f0',
        borderBottom: '1px solid #e2e8f0',
      }}
    >
      <Box sx={PUBLIC_CONTAINER_SX}>
        <Box sx={{ maxWidth: 700, mx: 'auto', textAlign: 'center', mb: 5 }}>
          <Typography variant="overline" sx={{ color: blue, fontWeight: 900, letterSpacing: '.12em' }}>
            CARA BELAJAR DI GIRAS
          </Typography>
          <Typography
            component="h2"
            sx={{
              fontSize: { xs: '1.65rem', sm: '2.15rem' },
              fontWeight: 900,
              letterSpacing: '-.025em',
              mt: 0.5,
              lineHeight: 1.2,
            }}
          >
            Dari Memilih Latihan sampai Tahu Materi yang Perlu Dikejar
          </Typography>
          <Typography sx={{ mt: 1.25, color: '#475569', lineHeight: 1.8 }}>
            Satu alur sederhana dan terukur untuk menemukan latihan, menguji kesiapan, dan
            mengarahkan waktu belajarmu lebih efektif.
          </Typography>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 3 }}>
          {steps.map((item) => (
            <Paper
              key={item.step}
              elevation={0}
              sx={{
                p: 3.25,
                borderRadius: 3.5,
                border: '1px solid #e2e8f0',
                bgcolor: '#f8fafc',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'transform 200ms ease, box-shadow 200ms ease',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  boxShadow: '0 18px 34px -24px rgba(15, 23, 42, 0.25)',
                },
              }}
            >
              <Box>
                <Box
                  sx={{
                    p: 2,
                    mb: 2.5,
                    borderRadius: 2.5,
                    bgcolor: item.bg,
                    border: `1px solid ${item.accent}26`,
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 0.85,
                    alignItems: 'center',
                  }}
                >
                  <Box
                    sx={{
                      px: 1.15,
                      py: 0.4,
                      borderRadius: 1.5,
                      bgcolor: item.accent,
                      color: '#fff',
                      fontWeight: 900,
                      fontSize: '0.72rem',
                      letterSpacing: '0.06em',
                      mr: 'auto',
                    }}
                  >
                    LANGKAH {item.step}
                  </Box>
                  {item.badges.map((badge) => (
                    <Chip
                      key={badge}
                      size="small"
                      icon={<CheckCircleOutlinedIcon sx={{ fontSize: '13px !important', color: `${item.accent} !important` }} />}
                      label={badge}
                      sx={{
                        height: 24,
                        bgcolor: '#ffffff',
                        color: '#1e293b',
                        fontWeight: 700,
                        fontSize: '0.68rem',
                        border: '1px solid #e2e8f0',
                      }}
                    />
                  ))}
                </Box>

                <Typography variant="h6" sx={{ fontWeight: 900, color: '#0f172a', mb: 1 }}>
                  {item.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75 }}>
                  {item.description}
                </Typography>
              </Box>
            </Paper>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

function ExploreHighlightsSection() {
  return (
    <Box component="section" sx={{ py: { xs: 7, md: 9.5 }, bgcolor: '#f8fafc' }}>
      <Box sx={PUBLIC_CONTAINER_SX}>
        <Box sx={{ maxWidth: 720, mx: 'auto', textAlign: 'center', mb: 5 }}>
          <Typography variant="overline" sx={{ color: blue, fontWeight: 900, letterSpacing: '.12em' }}>
            JELAJAHI PLATFORM GIRAS
          </Typography>
          <Typography
            component="h2"
            sx={{ fontSize: { xs: '1.65rem', sm: '2.15rem' }, fontWeight: 900, letterSpacing: '-.025em', mt: 0.5 }}
          >
            Semua yang Kamu Butuhkan dalam Satu Ekosistem
          </Typography>
          <Typography sx={{ mt: 1.5, color: '#475569', lineHeight: 1.8 }}>
            Pilih area yang ingin kamu pelajari — setiap halaman disajikan ringkas dan fokus sesuai
            kebutuhan individu maupun institusi.
          </Typography>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2.5 }}>
          {exploreCards.map((card) => (
            <Card
              key={card.to}
              sx={{
                p: 3.5,
                borderRadius: 3.5,
                border: '1px solid #e2e8f0',
                borderTop: `4px solid ${card.color}`,
                boxShadow: '0 6px 20px -16px rgba(15,23,42,.18)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all .25s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 20px 34px -22px rgba(15,23,42,.28)',
                  borderColor: card.color,
                },
              }}
            >
              <Box>
                <Box
                  sx={{
                    width: 52,
                    height: 52,
                    borderRadius: 2.25,
                    bgcolor: `${card.color}16`,
                    color: card.color,
                    display: 'grid',
                    placeItems: 'center',
                    mb: 2,
                  }}
                >
                  {card.icon}
                </Box>
                <Typography variant="caption" sx={{ color: card.color, fontWeight: 900, letterSpacing: '.08em' }}>
                  {card.eyebrow}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 900, mt: 0.5, mb: 1 }}>
                  {card.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75 }}>
                  {card.description}
                </Typography>
              </Box>

              <Button
                component={Link}
                to={card.to}
                variant="outlined"
                endIcon={<ArrowForwardOutlinedIcon />}
                sx={{
                  mt: 3,
                  alignSelf: 'flex-start',
                  borderRadius: 2,
                  fontWeight: 800,
                  color: card.color,
                  borderColor: `${card.color}55`,
                  '&:hover': { borderColor: card.color, bgcolor: `${card.color}0a` },
                }}
              >
                {card.cta}
              </Button>
            </Card>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

function TestimonialsSection() {
  return (
    <Box component="section" sx={{ py: { xs: 7, md: 9 }, bgcolor: '#fff', borderTop: '1px solid #e2e8f0' }}>
      <Box sx={PUBLIC_CONTAINER_SX}>
        <Box
          sx={{
            p: { xs: 3, sm: 5 },
            borderRadius: 4,
            color: '#fff',
            background: 'linear-gradient(110deg, #0f172a 0%, #1e3a8a 55%, #1d4ed8 100%)',
            boxShadow: '0 24px 52px -28px rgba(30,64,175,.65)',
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            sx={{ justifyContent: 'space-between', alignItems: { md: 'flex-end' }, gap: 2, mb: 4 }}
          >
            <Box sx={{ maxWidth: 560 }}>
              <Typography variant="caption" sx={{ color: '#fcd34d', fontWeight: 900, letterSpacing: '.14em' }}>
                PENGALAMAN PENGGUNA
              </Typography>
              <Typography sx={{ mt: 0.75, fontSize: { xs: '1.5rem', sm: '1.9rem' }, fontWeight: 900, lineHeight: 1.2 }}>
                Cerita Peserta &amp; Pengelola yang Sudah Berlatih di GIRAS
              </Typography>
            </Box>
            <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
              <Box sx={{ display: 'flex', color: '#fbbf24' }}>
                {Array.from({ length: 5 }, (_, index) => (
                  <StarRoundedIcon key={index} fontSize="small" />
                ))}
              </Box>
              <Typography sx={{ fontWeight: 900, fontSize: '0.95rem' }}>4.8 / 5</Typography>
              <Typography variant="caption" sx={{ color: '#bfdbfe' }}>
                • Umpan balik peserta
              </Typography>
            </Stack>
          </Stack>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2.5 }}>
            {testimonials.map((item) => (
              <Box
                key={item.name}
                sx={{
                  p: 3,
                  borderRadius: 3,
                  bgcolor: 'rgba(255,255,255,.09)',
                  border: '1px solid rgba(255,255,255,.14)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <Typography sx={{ fontSize: '0.92rem', lineHeight: 1.75, color: '#f1f5f9' }}>
                  “{item.quote}”
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 2.5 }}>
                  <Avatar sx={{ bgcolor: item.avatarBg, color: item.avatarColor, fontWeight: 900, width: 38, height: 38, fontSize: '0.85rem' }}>
                    {item.initials}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#fff' }}>
                      {item.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#bfdbfe' }}>
                      {item.role}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

function FinalCtaSection() {
  return (
    <Box component="section" sx={{ py: { xs: 7, md: 9 }, bgcolor: '#f8fafc' }}>
      <Box sx={PUBLIC_CONTAINER_SX}>
        <Box
          sx={{
            position: 'relative',
            p: { xs: 3, sm: 5 },
            borderRadius: 4,
            color: '#fff',
            background: 'linear-gradient(135deg, #1d4ed8, #1e3a8a 65%, #0f172a)',
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.5fr) minmax(270px, .75fr)' },
            gap: 3.5,
            alignItems: 'center',
            overflow: 'hidden',
          }}
        >
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Chip
              label="LANGKAH AWAL KESUKSESANMU"
              size="small"
              sx={{
                bgcolor: 'rgba(251,191,36,.18)',
                color: '#fcd34d',
                border: '1px solid rgba(251,191,36,.3)',
                fontWeight: 900,
              }}
            />
            <Typography sx={{ mt: 1.5, fontSize: { xs: '1.7rem', sm: '2.4rem' }, lineHeight: 1.15, fontWeight: 900 }}>
              Siap menjadi versi terbaik dirimu?
            </Typography>
            <Typography sx={{ mt: 1.5, color: '#dbeafe', fontWeight: 500, maxWidth: 620 }}>
              Mulai latihan terstruktur, pantau progres per kompetensi, dan siapkan ujianmu dengan lebih percaya diri bersama GIRAS.
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4,1fr)' }, gap: 1.5, mt: 3, pt: 2, borderTop: '1px solid rgba(147,197,253,.3)' }}>
              {[
                [<TimerOutlinedIcon key="t" fontSize="small" />, 'Kapan saja'],
                [<LanguageOutlinedIcon key="l" fontSize="small" />, 'Di mana saja'],
                [<TrendingUpOutlinedIcon key="tr" fontSize="small" />, 'Hasil terukur'],
                [<VerifiedOutlinedIcon key="v" fontSize="small" />, 'Dibuat untukmu'],
              ].map(([icon, label]) => (
                <Box key={String(label)} sx={{ display: 'flex', alignItems: 'center', gap: 0.65, color: '#dbeafe', fontSize: '0.76rem', fontWeight: 700 }}>
                  {icon}
                  {label}
                </Box>
              ))}
            </Box>
          </Box>
          <Box
            sx={{
              position: 'relative',
              zIndex: 1,
              p: 2.75,
              borderRadius: 3,
              textAlign: 'center',
              bgcolor: 'rgba(255,255,255,.1)',
              border: '1px solid rgba(255,255,255,.2)',
              backdropFilter: 'blur(8px)',
            }}
          >
            <Typography variant="caption" sx={{ color: '#fcd34d', fontWeight: 900, letterSpacing: '0.08em' }}>
              MULAI HARI INI
            </Typography>
            <Button
              component={Link}
              to="/packages"
              fullWidth
              variant="contained"
              endIcon={<ArrowForwardOutlinedIcon />}
              sx={{
                mt: 1.5,
                py: 1.4,
                borderRadius: 2.25,
                bgcolor: '#fff',
                color: '#1d4ed8',
                fontWeight: 800,
                '&:hover': { bgcolor: '#fef3c7' },
              }}
            >
              Lihat Katalog Paket
            </Button>
            <Button
              component={Link}
              to="/register"
              fullWidth
              variant="outlined"
              sx={{
                mt: 1.25,
                py: 1.15,
                borderRadius: 2.25,
                color: '#fff',
                borderColor: 'rgba(255,255,255,0.45)',
                fontWeight: 700,
                '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.12)' },
              }}
            >
              Daftar Akun Gratis
            </Button>
            <Typography variant="caption" sx={{ display: 'block', mt: 1.5, color: '#bfdbfe' }}>
              Langsung akses dari browser tanpa instalasi
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
