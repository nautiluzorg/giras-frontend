import type { ReactNode } from 'react';

import { Box, Chip, Paper, Typography } from '@mui/material';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import AutoGraphOutlinedIcon from '@mui/icons-material/AutoGraphOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import { Link as RouterLink } from 'react-router-dom';

import mahasiswaLab from '@/assets/carousel/mahasiswa-lab.webp';

interface AuthLayoutProps {
  children: ReactNode;
  footer: ReactNode;
  eyebrow: string;
  title: string;
  description: string;
}

export default function AuthLayout({
  children,
  footer,
  eyebrow,
  title,
  description,
}: AuthLayoutProps) {
  return (
    <Box
      component="main"
      sx={{
        minHeight: '100vh',
        display: 'flex',
        bgcolor: '#f8fafc',
      }}
    >
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          position: 'relative',
          width: '46%',
          minHeight: '100vh',
          overflow: 'hidden',
          color: '#fff',
          backgroundImage: `linear-gradient(145deg, rgba(15, 23, 42, .95) 0%, rgba(29, 78, 216, .82) 55%, rgba(2, 132, 199, .72) 100%), url(${mahasiswaLab})`,
          backgroundPosition: 'center',
          backgroundSize: 'cover',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            width: 360,
            height: 360,
            right: -150,
            bottom: -100,
            border: '1px solid rgba(255,255,255,.18)',
            borderRadius: '50%',
            boxShadow: '0 0 0 40px rgba(255,255,255,.04), 0 0 0 80px rgba(255,255,255,.025)',
          }}
        />

        <Box sx={{ position: 'relative', zIndex: 1, p: { md: 6, lg: 8 }, alignSelf: 'center', maxWidth: 620 }}>
          <Brand light />
          <Chip
            icon={<AutoGraphOutlinedIcon />}
            label={eyebrow}
            sx={{
              mt: { md: 9, lg: 12 },
              bgcolor: 'rgba(255,255,255,.12)',
              color: '#dbeafe',
              border: '1px solid rgba(255,255,255,.18)',
              fontWeight: 800,
              '& .MuiChip-icon': { color: '#fcd34d' },
            }}
          />
          <Typography
            component="h1"
            sx={{
              mt: 2.5,
              color: '#ffffff',
              fontSize: { md: '2.5rem', lg: '3.35rem' },
              lineHeight: 1.08,
              fontWeight: 900,
              letterSpacing: '-.045em',
            }}
          >
            Belajar lebih terarah.
            <Box component="span" sx={{ display: 'block', color: '#bfdbfe' }}>
              Tumbuh lebih siap.
            </Box>
          </Typography>
          <Typography sx={{ mt: 2, maxWidth: 500, color: '#dbeafe', fontSize: '1rem', lineHeight: 1.8 }}>
            {description}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mt: 4, flexWrap: 'wrap' }}>
            {['Tryout terstruktur', 'Progress terukur', 'Siap multi-perangkat'].map((item) => (
              <Box key={item} sx={{ px: 1.5, py: .75, borderRadius: 99, bgcolor: 'rgba(255,255,255,.1)', color: '#e0f2fe', fontSize: '.75rem', fontWeight: 700 }}>
                {item}
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: { xs: 2, sm: 4, md: 6 },
          py: { xs: 3, md: 6 },
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 480 }}>
          <Box sx={{ display: { xs: 'flex', md: 'none' }, mb: 4 }}>
            <Brand />
          </Box>
          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: .75,
              mb: 2,
              color: '#64748b',
              fontSize: '.85rem',
              fontWeight: 700,
              textDecoration: 'none',
              '&:hover': { color: '#2563eb' },
            }}
          >
            <ArrowBackOutlinedIcon sx={{ fontSize: 18 }} />
            Kembali ke Beranda
          </Box>
          <Paper aria-label={title} elevation={0} sx={{ p: { xs: 2.5, sm: 4 }, border: '1px solid #e2e8f0', borderRadius: 3, boxShadow: '0 20px 55px -35px rgba(15,23,42,.45)' }}>
            {children}
          </Paper>
          <Typography component="div" variant="caption" color="text.secondary" sx={{ mt: 2, textAlign: 'center', lineHeight: 1.6 }}>
            {footer}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

function Brand({ light = false }: { light?: boolean }) {
  return (
    <Box component={RouterLink} to="/" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25, color: light ? '#fff' : '#0f172a', textDecoration: 'none' }}>
      <Box sx={{ width: 42, height: 42, display: 'grid', placeItems: 'center', borderRadius: 1.5, bgcolor: light ? 'rgba(255,255,255,.15)' : '#2563eb', color: '#fff' }}>
        <VerifiedOutlinedIcon />
      </Box>
      <Box>
        <Typography sx={{ fontWeight: 900, letterSpacing: '.1em', lineHeight: 1 }}>GIRAS</Typography>
        <Typography sx={{ mt: .45, color: light ? '#bfdbfe' : '#64748b', fontSize: '.58rem', fontWeight: 800, letterSpacing: '.12em', lineHeight: 1 }}>
          TRYOUT CENTER
        </Typography>
      </Box>
    </Box>
  );
}
