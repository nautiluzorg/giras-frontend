import { useState, type FormEvent } from 'react';

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import { Link as RouterLink } from 'react-router-dom';

import { getApiErrorMessage } from '@/core/api/apiError';
import { requestPasswordReset } from '@/core/auth/authApi';
import { NAV_COLORS } from '@/layouts/publicNav';

import AuthLayout from './AuthLayout';

const CLEAN_INPUT_SX = {
  '& .MuiOutlinedInput-root': {
    minHeight: 50,
    borderRadius: '6px',
    bgcolor: '#ffffff',
    fontSize: '0.95rem',
    color: NAV_COLORS.ink,
    transition: 'border-color 180ms ease, box-shadow 180ms ease',
    '& fieldset': {
      borderColor: NAV_COLORS.line,
      transition: 'border-color 180ms ease',
    },
    '&:hover fieldset': {
      borderColor: '#cbd5e1',
    },
    '&.Mui-focused': {
      boxShadow: '0 0 0 4px rgba(47, 111, 235, 0.1)',
    },
    '&.Mui-focused fieldset': {
      borderColor: 'rgba(47, 111, 235, 0.55)',
      borderWidth: 1,
    },
    '& input::placeholder': {
      color: '#9aa2b1',
      opacity: 1,
    },
  },
} as const;

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!email.trim() || !email.includes('@')) {
      setError('Masukkan alamat email terdaftar yang valid.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await requestPasswordReset(email.trim());
      setSuccessMessage(
        response.detail ||
          'Jika email terdaftar, tautan reset password telah dikirim. Silakan cek kotak masuk atau folder spam Anda.',
      );
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Gagal memproses permintaan reset password. Coba lagi nanti.') ??
          'Gagal memproses permintaan.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Pemulihan akses akun"
      title="Reset password akun GIRAS"
      description="Masukkan email yang terhubung dengan akunmu. Kami akan mengirimkan tautan aman untuk membuat kata sandi baru."
      footer={
        <>
          Sudah ingat kata sandi?{' '}
          <Box
            component={RouterLink}
            to="/login"
            sx={{
              color: NAV_COLORS.primary,
              fontWeight: 600,
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            Kembali ke halaman masuk
          </Box>
        </>
      }
    >
      <Typography
        component="h1"
        sx={{
          fontSize: { xs: '1.7rem', sm: '2.1rem' },
          lineHeight: 1.2,
          fontWeight: 800,
          letterSpacing: '-0.03em',
          color: NAV_COLORS.ink,
          textWrap: 'balance',
        }}
      >
        Lupa{' '}
        <Box
          component="span"
          sx={{
            background: 'linear-gradient(90deg, #2f6feb 0%, #1d4ed8 55%, #0284c7 100%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            color: 'transparent',
            WebkitTextFillColor: 'transparent',
          }}
        >
          kata sandi?
        </Box>
      </Typography>
      <Typography
        sx={{
          mt: 1,
          fontSize: '0.95rem',
          color: NAV_COLORS.muted,
          lineHeight: 1.65,
        }}
      >
        Masukkan alamat email akunmu — kami akan mengirimkan tautan aman untuk mengatur ulang kata sandi.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mt: 3, borderRadius: '6px' }}>
          {error}
        </Alert>
      )}

      {successMessage ? (
        <Box sx={{ mt: 3.5 }}>
          <Alert severity="success" sx={{ borderRadius: '6px' }}>
            {successMessage}
          </Alert>
          <Button
            component={RouterLink}
            to="/login"
            fullWidth
            variant="outlined"
            startIcon={<ArrowBackOutlinedIcon />}
            sx={{
              mt: 2.5,
              minHeight: 50,
              borderRadius: '8px',
              fontWeight: 600,
              color: NAV_COLORS.ink,
              borderColor: NAV_COLORS.line,
              '&:hover': { bgcolor: NAV_COLORS.surfaceAlt, borderColor: '#cbd5e1' },
            }}
          >
            Kembali ke Masuk
          </Button>
        </Box>
      ) : (
        <Box
          component="form"
          noValidate
          onSubmit={handleSubmit}
          sx={{ mt: 4, display: 'grid', gap: 2.75 }}
        >
          <Box>
            <Box
              component="label"
              htmlFor="forgot-email"
              sx={{
                display: 'block',
                mb: 0.9,
                fontSize: '0.9rem',
                fontWeight: 600,
                color: NAV_COLORS.ink,
              }}
            >
              Email terdaftar
            </Box>
            <TextField
              id="forgot-email"
              fullWidth
              required
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nama@email.com"
              autoComplete="email"
              disabled={submitting}
              sx={CLEAN_INPUT_SX}
            />
          </Box>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={submitting}
            sx={{
              minHeight: 52,
              borderRadius: '8px',
              fontSize: '0.96rem',
              fontWeight: 600,
              letterSpacing: '-0.01em',
              color: '#ffffff',
              border: `1px solid ${NAV_COLORS.primary}`,
              background: `linear-gradient(180deg, ${NAV_COLORS.primaryLight} 0%, ${NAV_COLORS.primary} 100%)`,
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.3), 0 1px 2px rgba(47,111,235,0.25)',
              transition: 'transform 200ms ease, box-shadow 200ms ease, background 200ms ease',
              '&:hover': {
                transform: 'translateY(-1px)',
                background: 'linear-gradient(180deg, #5c93f5 0%, #3878f0 100%)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.32), 0 10px 20px rgba(47,111,235,0.2)',
              },
            }}
          >
            {submitting ? (
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25 }}>
                <CircularProgress size={18} color="inherit" />
                <span>Mengirim tautan...</span>
              </Box>
            ) : (
              'Kirim tautan reset'
            )}
          </Button>
        </Box>
      )}
    </AuthLayout>
  );
}
