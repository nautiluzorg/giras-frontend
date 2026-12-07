import { useState, type FormEvent } from 'react';

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import { Link as RouterLink } from 'react-router-dom';

import { getApiErrorMessage } from '@/core/api/apiError';
import { requestPasswordReset } from '@/core/auth/authApi';

import AuthLayout from './AuthLayout';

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
      eyebrow="PEMULIHAN AKUN"
      title="Reset password akun GIRAS"
      description="Masukkan email yang terhubung dengan akunmu. Kami akan mengirimkan tautan aman untuk membuat password baru."
      footer={
        <>
          Sudah ingat password?{' '}
          <Box
            component={RouterLink}
            to="/login"
            sx={{ color: '#2563eb', fontWeight: 800, textDecoration: 'none' }}
          >
            Kembali ke halaman masuk
          </Box>
        </>
      }
    >
      <Typography component="h2" variant="h5" sx={{ fontWeight: 900, letterSpacing: '-.02em' }}>
        Lupa password?
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
        Kami akan mengirimkan tautan reset password ke alamat email akun Anda.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      )}

      {successMessage ? (
        <Box sx={{ mt: 3 }}>
          <Alert severity="success">{successMessage}</Alert>
          <Button
            component={RouterLink}
            to="/login"
            fullWidth
            variant="outlined"
            size="large"
            startIcon={<ArrowBackOutlinedIcon />}
            sx={{ mt: 2.5, py: 1.25 }}
          >
            Kembali ke Masuk
          </Button>
        </Box>
      ) : (
        <Box component="form" noValidate onSubmit={handleSubmit} sx={{ mt: 3 }}>
          <TextField
            fullWidth
            required
            label="Email terdaftar"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nama@email.com"
            autoComplete="email"
            disabled={submitting}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <MailOutlineOutlinedIcon color="action" />
                  </InputAdornment>
                ),
              },
            }}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={submitting}
            endIcon={
              submitting ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <ArrowForwardOutlinedIcon />
              )
            }
            sx={{ mt: 2.5, py: 1.35 }}
          >
            {submitting ? 'Mengirim tautan...' : 'Kirim tautan reset'}
          </Button>
        </Box>
      )}
    </AuthLayout>
  );
}
