import { useState, type FormEvent } from 'react';

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';

import { getApiErrorMessage } from '@/core/api/apiError';
import { confirmPasswordReset } from '@/core/auth/authApi';

import AuthLayout from './AuthLayout';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const uid = searchParams.get('uid') ?? '';
  const token = searchParams.get('token') ?? '';
  const hasParams = Boolean(uid && token);

  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!hasParams) {
      setError('Tautan reset password tidak valid atau tidak lengkap.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password baru minimal terdiri dari 8 karakter.');
      return;
    }

    if (newPassword !== confirmation) {
      setError('Konfirmasi password baru belum sama.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await confirmPasswordReset(uid, token, newPassword);
      setSuccessMessage(
        response.detail || 'Password berhasil diperbarui. Silakan masuk dengan password baru Anda.',
      );
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          'Tautan reset password tidak valid atau sudah kedaluwarsa. Silakan minta tautan baru.',
        ) ?? 'Gagal mereset password.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="KEAMANAN AKUN"
      title="Atur password baru"
      description="Buat password baru yang kuat agar akun dan riwayat nilai ujianmu tetap terlindungi."
      footer={
        <>
          Perlu tautan baru?{' '}
          <Box
            component={RouterLink}
            to="/forgot-password"
            sx={{ color: '#2563eb', fontWeight: 800, textDecoration: 'none' }}
          >
            Minta reset ulang
          </Box>
        </>
      }
    >
      <Typography component="h2" variant="h5" sx={{ fontWeight: 900, letterSpacing: '-.02em' }}>
        Buat password baru
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
        Pastikan password minimal 8 karakter dengan kombinasi huruf dan angka.
      </Typography>

      {!hasParams && (
        <Alert severity="warning" sx={{ mt: 3 }}>
          Parameter tautan reset tidak ditemukan. Pastikan Anda membuka tautan lengkap dari email
          atau ajukan permintaan reset baru.
        </Alert>
      )}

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
            variant="contained"
            size="large"
            endIcon={<ArrowForwardOutlinedIcon />}
            sx={{ mt: 2.5, py: 1.35 }}
          >
            Masuk dengan password baru
          </Button>
        </Box>
      ) : (
        <Box component="form" noValidate onSubmit={handleSubmit} sx={{ mt: 3 }}>
          <TextField
            fullWidth
            required
            label="Password baru"
            type={showPassword ? 'text' : 'password'}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            autoComplete="new-password"
            disabled={submitting || !hasParams}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                      onClick={() => setShowPassword((visible) => !visible)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <TextField
            fullWidth
            required
            label="Konfirmasi password baru"
            type={showConfirmation ? 'text' : 'password'}
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            autoComplete="new-password"
            disabled={submitting || !hasParams}
            sx={{ mt: 2 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showConfirmation ? 'Sembunyikan password' : 'Tampilkan password'}
                      onClick={() => setShowConfirmation((visible) => !visible)}
                      edge="end"
                    >
                      {showConfirmation ? (
                        <VisibilityOffOutlinedIcon />
                      ) : (
                        <VisibilityOutlinedIcon />
                      )}
                    </IconButton>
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
            disabled={submitting || !hasParams}
            endIcon={
              submitting ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <ArrowForwardOutlinedIcon />
              )
            }
            sx={{ mt: 2.5, py: 1.35 }}
          >
            {submitting ? 'Menyimpan...' : 'Simpan password baru'}
          </Button>
        </Box>
      )}
    </AuthLayout>
  );
}
