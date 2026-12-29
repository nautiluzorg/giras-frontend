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
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';

import { getApiErrorMessage } from '@/core/api/apiError';
import { confirmPasswordReset } from '@/core/auth/authApi';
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
      eyebrow="Keamanan akun"
      title="Atur password baru"
      description="Buat kata sandi baru yang kuat agar akun dan riwayat nilai ujianmu tetap terlindungi."
      footer={
        <>
          Perlu tautan baru?{' '}
          <Box
            component={RouterLink}
            to="/forgot-password"
            sx={{
              color: NAV_COLORS.primary,
              fontWeight: 600,
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            Minta reset ulang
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
        Buat{' '}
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
          kata sandi baru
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
        Pastikan kata sandi minimal 8 karakter dengan kombinasi huruf dan angka.
      </Typography>

      {!hasParams && (
        <Alert severity="warning" sx={{ mt: 3, borderRadius: '6px' }}>
          Parameter tautan reset tidak ditemukan. Pastikan Anda membuka tautan lengkap dari email
          atau ajukan permintaan reset baru.
        </Alert>
      )}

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
            variant="contained"
            sx={{
              mt: 2.5,
              minHeight: 52,
              borderRadius: '8px',
              fontSize: '0.96rem',
              fontWeight: 600,
              color: '#ffffff',
              border: `1px solid ${NAV_COLORS.primary}`,
              background: `linear-gradient(180deg, ${NAV_COLORS.primaryLight} 0%, ${NAV_COLORS.primary} 100%)`,
            }}
          >
            Masuk dengan kata sandi baru
          </Button>
        </Box>
      ) : (
        <Box
          component="form"
          noValidate
          onSubmit={handleSubmit}
          sx={{ mt: 3.5, display: 'grid', gap: 2.5 }}
        >
          <Box>
            <Box
              component="label"
              htmlFor="reset-password"
              sx={{
                display: 'block',
                mb: 0.9,
                fontSize: '0.9rem',
                fontWeight: 600,
                color: NAV_COLORS.ink,
              }}
            >
              Kata sandi baru
            </Box>
            <TextField
              id="reset-password"
              fullWidth
              required
              type={showPassword ? 'text' : 'password'}
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              placeholder="Minimal 8 karakter"
              autoComplete="new-password"
              disabled={submitting || !hasParams}
              sx={CLEAN_INPUT_SX}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                        onClick={() => setShowPassword((visible) => !visible)}
                        edge="end"
                        sx={{
                          color: NAV_COLORS.muted,
                          '&:hover': { color: NAV_COLORS.ink },
                        }}
                      >
                        {showPassword ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Box>

          <Box>
            <Box
              component="label"
              htmlFor="reset-password-confirm"
              sx={{
                display: 'block',
                mb: 0.9,
                fontSize: '0.9rem',
                fontWeight: 600,
                color: NAV_COLORS.ink,
              }}
            >
              Konfirmasi kata sandi baru
            </Box>
            <TextField
              id="reset-password-confirm"
              fullWidth
              required
              type={showConfirmation ? 'text' : 'password'}
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              placeholder="Ulangi kata sandi baru"
              autoComplete="new-password"
              disabled={submitting || !hasParams}
              sx={CLEAN_INPUT_SX}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={
                          showConfirmation
                            ? 'Sembunyikan konfirmasi kata sandi'
                            : 'Tampilkan konfirmasi kata sandi'
                        }
                        onClick={() => setShowConfirmation((visible) => !visible)}
                        edge="end"
                        sx={{
                          color: NAV_COLORS.muted,
                          '&:hover': { color: NAV_COLORS.ink },
                        }}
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
          </Box>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={submitting || !hasParams}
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
                <span>Menyimpan...</span>
              </Box>
            ) : (
              'Simpan kata sandi baru'
            )}
          </Button>
        </Box>
      )}
    </AuthLayout>
  );
}
