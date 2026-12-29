import { useEffect, useState, type ReactNode } from 'react';

import { Box, Typography } from '@mui/material';

import cpnsPembekalan from '@/assets/carousel/cpns-pembekalan.webp';
import instansiLan from '@/assets/carousel/instansi-lan.webp';
import kedinasanBimbel from '@/assets/carousel/kedinasan-bimbel.webp';
import mahasiswaLab from '@/assets/carousel/mahasiswa-lab.webp';
import sdBelajarKelompok from '@/assets/carousel/sd-belajar-kelompok.webp';
import smaUjian from '@/assets/carousel/sma-ujian.webp';
import smpKelas from '@/assets/carousel/smp-kelas.webp';
import { NAV_COLORS, PUBLIC_CONTAINER_SX, PUBLIC_NAVBAR_HEIGHT } from '@/layouts/publicNav';

interface AuthLayoutProps {
  children: ReactNode;
  footer: ReactNode;
  eyebrow: string;
  title: string;
  description: string;
}

const SLIDE_DURATION_MS = 5200;

const AUTH_CAROUSEL_SLIDES = [
  {
    category: 'SD / MI',
    image: sdBelajarKelompok,
    headline: 'Bangun fondasi belajar',
    accent: 'sejak dini dengan terarah.',
    caption: 'Latihan akademik serta literasi dan numerasi yang terstruktur untuk siswa SD/MI.',
  },
  {
    category: 'SMP / MTs',
    image: smpKelas,
    headline: 'Asah penalaran &',
    accent: 'kesiapan akademikmu.',
    caption: 'Evaluasi pembelajaran rutin dan simulasi persiapan TKA serta Ujian Sekolah.',
  },
  {
    category: 'SMA / SMK & UTBK',
    image: smaUjian,
    headline: 'Ukur kesiapan menuju',
    accent: 'kampus impianmu.',
    caption: 'Simulasi TPS, literasi, dan penalaran matematika lengkap dengan diagnostik topik.',
  },
  {
    category: 'Mahasiswa & PTN',
    image: mahasiswaLab,
    headline: 'Evaluasi kompetensi',
    accent: 'secara lebih terukur.',
    caption: 'Latihan persiapan seleksi pascasarjana, beasiswa, dan uji kemampuan bahasa.',
  },
  {
    category: 'CPNS & PPPK',
    image: cpnsPembekalan,
    headline: 'Simulasi SKD & SKB',
    accent: 'yang makin terarah.',
    caption: 'Latihan soal TWK, TIU, dan TKP berbobot 1–5 lengkap dengan pembahasan detail.',
  },
  {
    category: 'Sekolah Kedinasan',
    image: kedinasanBimbel,
    headline: 'Siapkan dirimu lebih',
    accent: 'matang dan disiplin.',
    caption: 'Simulasi CAT berwaktu dengan analisis skor dan tren progres di tiap percobaan.',
  },
  {
    category: 'Corporate & Training',
    image: instansiLan,
    headline: 'Asesmen modern untuk',
    accent: 'institusi & tim.',
    caption: 'Ujian internal sekolah, rekrutmen kandidat, hingga evaluasi pelatihan dalam satu ekosistem.',
  },
] as const;

export default function AuthLayout({
  children,
  footer,
  eyebrow,
  title,
  description,
}: AuthLayoutProps) {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % AUTH_CAROUSEL_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(interval);
  }, []);

  const currentSlide = AUTH_CAROUSEL_SLIDES[activeSlide];

  return (
    <Box
      component="main"
      sx={{
        minHeight: `calc(100vh - ${PUBLIC_NAVBAR_HEIGHT}px)`,
        display: 'flex',
        alignItems: 'stretch',
        bgcolor: '#ffffff',
        overflowX: 'clip',
      }}
    >
      <Box
        sx={{
          ...PUBLIC_CONTAINER_SX,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 0.92fr) minmax(0, 1.08fr)' },
          gap: 0,
          alignItems: 'stretch',
        }}
      >
        {/* Left: Wide, Clean, Airy Form Column (Zenko /masuk-inspired) */}
        <Box
          sx={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            bgcolor: '#ffffff',
            pr: { xs: 0.5, sm: 3, lg: 5 },
            pl: { xs: 0.5, sm: 3, lg: 1 },
            py: { xs: 4, md: 6 },
          }}
        >
          <Box sx={{ width: '100%', maxWidth: 520 }} aria-label={title}>
            {children}

            <Typography
              component="div"
              sx={{
                mt: 4,
                textAlign: 'center',
                fontSize: '0.92rem',
                color: NAV_COLORS.muted,
                lineHeight: 1.6,
              }}
            >
              {footer}
            </Typography>
          </Box>
        </Box>

        {/* Right: Seamless 4-Side Blended Carousel with Centered Animated Copy */}
        <Box
          component="aside"
          aria-label="Galeri peserta asesmen GIRAS"
          sx={{
            display: { xs: 'none', lg: 'flex' },
            flexDirection: 'column',
            py: 2,
          }}
        >
          <Box
            sx={{
              position: 'relative',
              overflow: 'hidden',
              flex: 1,
              minHeight: 620,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              alignItems: 'center',
              pl: { lg: 8, xl: 10 },
              pr: { lg: 5, xl: 6 },
              py: { lg: 5, xl: 6 },
              bgcolor: '#ffffff',
              '@keyframes authSlideTextIn': {
                '0%': {
                  opacity: 0,
                  transform: 'translateY(14px)',
                },
                '100%': {
                  opacity: 1,
                  transform: 'translateY(0)',
                },
              },
              '@keyframes authBarFill': {
                '0%': { transform: 'scaleX(0)' },
                '100%': { transform: 'scaleX(1)' },
              },
            }}
          >
            {/* Proportional Cross-Fading Photo Slides with Gentle Motion */}
            {AUTH_CAROUSEL_SLIDES.map((slide, index) => {
              const isActive = index === activeSlide;
              return (
                <Box
                  key={slide.category}
                  aria-hidden={!isActive}
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    opacity: isActive ? 1 : 0,
                    transform: isActive ? 'scale(1)' : 'scale(1.045)',
                    transition:
                      'opacity 950ms cubic-bezier(0.4, 0, 0.2, 1), transform 5800ms cubic-bezier(0.22, 1, 0.36, 1)',
                    backgroundImage: `url(${slide.image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center 24%',
                    filter: 'saturate(0.95) brightness(1.03)',
                    willChange: 'opacity, transform',
                  }}
                />
              );
            })}

            {/* 4-Side Pure-White Seamless Feathering + Soft Center Halo for Centered Text */}
            <Box
              aria-hidden="true"
              sx={{
                position: 'absolute',
                inset: 0,
                background: [
                  // Left feather into pure white form canvas
                  'linear-gradient(90deg, #ffffff 0%, #ffffff 5%, rgba(255, 255, 255, 0.92) 15%, rgba(255, 255, 255, 0.45) 30%, rgba(255, 255, 255, 0) 48%)',
                  // Right feather into pure white edge
                  'linear-gradient(270deg, #ffffff 0%, #ffffff 3%, rgba(255, 255, 255, 0.86) 11%, rgba(255, 255, 255, 0.28) 24%, rgba(255, 255, 255, 0) 40%)',
                  // Top feather into pure white edge
                  'linear-gradient(180deg, #ffffff 0%, #ffffff 3%, rgba(255, 255, 255, 0.86) 14%, rgba(255, 255, 255, 0.24) 26%, rgba(255, 255, 255, 0) 38%)',
                  // Bottom feather into pure white edge
                  'linear-gradient(0deg, #ffffff 0%, #ffffff 10%, rgba(255, 255, 255, 0.92) 24%, rgba(255, 255, 255, 0.36) 38%, rgba(255, 255, 255, 0) 52%)',
                  // Luminous soft radial veil in center so animated centered text pops cleanly
                  'radial-gradient(ellipse 68% 42% at 54% 50%, rgba(255, 255, 255, 0.88) 0%, rgba(255, 255, 255, 0.62) 52%, rgba(255, 255, 255, 0) 100%)',
                ].join(', '),
                pointerEvents: 'none',
              }}
            />

            {/* Top Centered Status Pill */}
            <Box
              sx={{
                position: 'relative',
                zIndex: 1,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1.1,
                px: 2,
                py: 0.85,
                borderRadius: 99,
                bgcolor: 'rgba(255, 255, 255, 0.90)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(47, 111, 235, 0.18)',
                boxShadow: '0 4px 16px -6px rgba(47, 111, 235, 0.14)',
              }}
            >
              <Box
                component="span"
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  bgcolor: '#22c55e',
                  boxShadow: '0 0 0 3px rgba(34, 197, 94, 0.2)',
                }}
              />
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: NAV_COLORS.ink }}>
                {eyebrow}
              </Typography>
            </Box>

            {/* Center Animated Slide Copy */}
            <Box
              key={activeSlide}
              aria-live="polite"
              sx={{
                position: 'relative',
                zIndex: 1,
                my: 'auto',
                py: 3,
                px: { lg: 2, xl: 3 },
                maxWidth: 520,
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  px: 1.75,
                  py: 0.55,
                  mb: 2,
                  borderRadius: 99,
                  bgcolor: NAV_COLORS.primarySoft,
                  border: '1px solid rgba(47, 111, 235, 0.22)',
                  color: NAV_COLORS.primary,
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  animation: 'authSlideTextIn 580ms cubic-bezier(0.22, 1, 0.36, 1) both',
                }}
              >
                {currentSlide.category}
              </Box>

              <Typography
                sx={{
                  fontSize: { lg: '1.9rem', xl: '2.35rem' },
                  lineHeight: 1.18,
                  fontWeight: 800,
                  letterSpacing: '-0.03em',
                  color: NAV_COLORS.ink,
                  textWrap: 'balance',
                  animation: 'authSlideTextIn 640ms cubic-bezier(0.22, 1, 0.36, 1) 80ms both',
                }}
              >
                {currentSlide.headline}{' '}
                <Box component="span" sx={{ color: NAV_COLORS.primary, display: 'block' }}>
                  {currentSlide.accent}
                </Box>
              </Typography>

              <Typography
                sx={{
                  mt: 1.75,
                  color: '#334155',
                  fontSize: '0.96rem',
                  fontWeight: 500,
                  lineHeight: 1.7,
                  maxWidth: 440,
                  animation: 'authSlideTextIn 680ms cubic-bezier(0.22, 1, 0.36, 1) 160ms both',
                }}
              >
                {currentSlide.caption || description}
              </Typography>

              {/* Animated Progress Slide Indicators */}
              <Box
                role="tablist"
                aria-label="Pilih ilustrasi segmen asesmen"
                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.9, mt: 3.25 }}
              >
                {AUTH_CAROUSEL_SLIDES.map((slide, idx) => {
                  const active = idx === activeSlide;
                  return (
                    <Box
                      key={slide.category}
                      component="button"
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Tampilkan ${slide.category}`}
                      onClick={() => setActiveSlide(idx)}
                      sx={{
                        position: 'relative',
                        overflow: 'hidden',
                        border: 0,
                        p: 0,
                        height: 6,
                        width: active ? 34 : 8,
                        borderRadius: 99,
                        cursor: 'pointer',
                        bgcolor: 'rgba(47, 111, 235, 0.22)',
                        transition: 'width 320ms cubic-bezier(0.22, 1, 0.36, 1), background-color 220ms ease',
                        '&:hover': { bgcolor: 'rgba(47, 111, 235, 0.45)' },
                      }}
                    >
                      {active && (
                        <Box
                          component="span"
                          sx={{
                            position: 'absolute',
                            inset: 0,
                            bgcolor: NAV_COLORS.primary,
                            transformOrigin: 'left center',
                            animation: `authBarFill ${SLIDE_DURATION_MS}ms linear forwards`,
                          }}
                        />
                      )}
                    </Box>
                  );
                })}
              </Box>
            </Box>

            {/* Bottom Centered 3 Clean Pillars */}
            <Box
              sx={{
                position: 'relative',
                zIndex: 1,
                width: '100%',
                maxWidth: 480,
                pt: 2.5,
                borderTop: '1px solid rgba(47, 111, 235, 0.14)',
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 2,
                textAlign: 'center',
              }}
            >
              {[
                ['Paketmu', 'Rapi'],
                ['Hasilmu', 'Tersimpan'],
                ['Langkahmu', 'Terarah'],
              ].map(([label, value]) => (
                <Box key={label}>
                  <Typography sx={{ fontSize: '0.78rem', color: NAV_COLORS.muted, fontWeight: 500 }}>
                    {label}
                  </Typography>
                  <Typography sx={{ mt: 0.25, fontSize: '1.15rem', fontWeight: 800, letterSpacing: '-0.02em', color: NAV_COLORS.ink }}>
                    {value}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
