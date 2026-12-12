import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined';
import { Link as RouterLink, useNavigate } from 'react-router-dom';

import { usePageMeta } from '@/components/ui/usePageMeta';
import { useAuthStore } from '@/core/auth/authStore';

export default function NotFoundPage() {
  usePageMeta({
    title: 'Halaman Tidak Ditemukan (404)',
    description: 'Halaman yang Anda cari tidak tersedia di platform GIRAS.',
  });

  const navigate = useNavigate();
  const isLoggedIn = Boolean(useAuthStore((state) => state.accessToken));

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        placeItems: 'center',
        bgcolor: '#f8fafc',
        p: 3,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          maxWidth: 480,
          width: '100%',
          p: { xs: 3, sm: 4 },
          borderRadius: 4,
          border: '1px solid #e2e8f0',
          textAlign: 'center',
        }}
      >
        <Box
          sx={{
            width: 64,
            height: 64,
            mx: 'auto',
            mb: 2,
            borderRadius: '50%',
            bgcolor: '#eff6ff',
            color: '#1d4ed8',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <SearchOffOutlinedIcon sx={{ fontSize: 34 }} />
        </Box>
        <Typography variant="overline" sx={{ fontWeight: 800, color: '#1d4ed8', letterSpacing: '.1em' }}>
          KESALAHAN 404
        </Typography>
        <Typography variant="h5" sx={{ fontWeight: 900, color: '#0f172a', mt: 0.5 }}>
          Halaman Tidak Ditemukan
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, lineHeight: 1.7 }}>
          Tautan yang Anda buka mungkin sudah dipindahkan, salah ketik, atau tidak lagi tersedia.
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1.5, mt: 3, justifyContent: 'center' }}>
          <Button
            variant="outlined"
            startIcon={<ArrowBackOutlinedIcon />}
            onClick={() => navigate(-1)}
          >
            Kembali
          </Button>
          <Button
            component={RouterLink}
            to={isLoggedIn ? '/app' : '/'}
            variant="contained"
            startIcon={<HomeOutlinedIcon />}
          >
            {isLoggedIn ? 'Ke Dashboard' : 'Ke Beranda'}
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}
