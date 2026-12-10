import { useEffect, useState } from 'react';

import { Alert, Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';

import { getApiErrorMessage } from '@/core/api/apiError';
import { verifyEmail } from '@/core/auth/authApi';
import { useAuthStore } from '@/core/auth/authStore';

import AuthLayout from './AuthLayout';

type VerificationStatus = 'loading' | 'success' | 'error';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const uid = searchParams.get('uid') ?? '';
  const token = searchParams.get('token') ?? '';
  const isAuthenticated = Boolean(useAuthStore((state) => state.accessToken));

  const [status, setStatus] = useState<VerificationStatus>(
    uid && token ? 'loading' : 'error',
  );
  const [message, setMessage] = useState(
    uid && token
      ? 'Sedang memverifikasi alamat email Anda...'
      : 'Tautan verifikasi tidak lengkap. Pastikan Anda membuka tautan lengkap dari email.',
  );

  useEffect(() => {
    if (!uid || !token) {
      return;
    }

    let cancelled = false;

    const runVerification = async () => {
      try {
        const result = await verifyEmail(uid, token);
        if (cancelled) return;

        if (useAuthStore.getState().accessToken) {
          useAuthStore.getState().setUser(result.user);
        }
        setStatus('success');
        setMessage(result.detail || 'Email Anda berhasil diverifikasi.');
      } catch (err) {
        if (cancelled) return;
        setStatus('error');
        setMessage(
          getApiErrorMessage(
            err,
            'Tautan verifikasi tidak valid atau sudah kedaluwarsa. Anda dapat mengirim ulang email verifikasi dari halaman Profil.',
          ) ?? 'Verifikasi email gagal.',
        );
      }
    };

    void runVerification();

    return () => {
      cancelled = true;
    };
  }, [uid, token]);

  return (
    <AuthLayout
      eyebrow="VERIFIKASI EMAIL"
      title="Konfirmasi alamat email"
      description="Email terverifikasi memudahkan pemulihan password serta pengiriman ringkasan hasil tryout dan notifikasi jadwal simulasi."
      footer={
        <>
          Butuh bantuan?{' '}
          <Box
            component={RouterLink}
            to={isAuthenticated ? '/profile' : '/login'}
            sx={{ color: '#2563eb', fontWeight: 800, textDecoration: 'none' }}
          >
            {isAuthenticated ? 'Buka Pengaturan Profil' : 'Masuk ke akun'}
          </Box>
        </>
      }
    >
      <Typography component="h2" variant="h5" sx={{ fontWeight: 900, letterSpacing: '-.02em' }}>
        Status Verifikasi Email
      </Typography>

      {status === 'loading' && (
        <Stack sx={{ mt: 4, alignItems: 'center', gap: 2, py: 2 }}>
          <CircularProgress />
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
            {message}
          </Typography>
        </Stack>
      )}

      {status === 'success' && (
        <Box sx={{ mt: 3 }}>
          <Alert icon={<CheckCircleOutlineOutlinedIcon />} severity="success">
            {message}
          </Alert>
          <Button
            component={RouterLink}
            to={isAuthenticated ? '/app' : '/login'}
            fullWidth
            variant="contained"
            size="large"
            endIcon={<ArrowForwardOutlinedIcon />}
            sx={{ mt: 3, py: 1.35 }}
          >
            {isAuthenticated ? 'Lanjutkan ke Dashboard' : 'Masuk ke Akun GIRAS'}
          </Button>
        </Box>
      )}

      {status === 'error' && (
        <Box sx={{ mt: 3 }}>
          <Alert icon={<ErrorOutlineOutlinedIcon />} severity="error">
            {message}
          </Alert>
          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ mt: 3, gap: 1.5 }}>
            <Button
              component={RouterLink}
              to={isAuthenticated ? '/profile' : '/login'}
              fullWidth
              variant="contained"
              size="large"
              sx={{ py: 1.25 }}
            >
              {isAuthenticated ? 'Kirim Ulang di Profil' : 'Ke Halaman Masuk'}
            </Button>
            <Button
              component={RouterLink}
              to="/"
              fullWidth
              variant="outlined"
              size="large"
              sx={{ py: 1.25 }}
            >
              Beranda
            </Button>
          </Stack>
        </Box>
      )}
    </AuthLayout>
  );
}
