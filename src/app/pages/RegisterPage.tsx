import { useState, type FormEvent } from 'react';

import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { Link as RouterLink, Navigate, useNavigate } from 'react-router-dom';

import { usePageMeta } from '@/components/ui/usePageMeta';
import { getApiErrorMessage } from '@/core/api/apiError';
import { registerParticipant } from '@/core/auth/authApi';
import { useAuthStore } from '@/core/auth/authStore';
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

export default function RegisterPage() {
  usePageMeta({
    title: 'Daftar Akun Baru',
    description:
      'Daftar gratis di GIRAS untuk mengikuti tryout CPNS, UTBK-SNBT, Kedinasan, dan SD/SMP/SMA.',
  });
  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);
  const setTokens = useAuthStore((state) => state.setTokens);
  const setUser = useAuthStore((state) => state.setUser);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [agree, setAgree] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (fullName.trim().length < 3) {
      setError('Nama lengkap minimal terdiri dari 3 karakter.');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setError('Masukkan alamat email yang valid.');
      return;
    }

    if (password.length < 8) {
      setError('Password minimal terdiri dari 8 karakter.');
      return;
    }

    if (password !== confirmation) {
      setError('Konfirmasi password belum sama.');
      return;
    }

    if (!agree) {
      setError('Anda perlu menyetujui Ketentuan Penggunaan & Kebijakan Privasi (UU PDP).');
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerParticipant({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
        privacy_consent: agree,
      });
      setTokens(result.access, result.refresh, true);
      setUser(result.user);
      navigate('/app', { replace: true });
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Registrasi gagal. Periksa kembali data Anda.') ??
          'Registrasi gagal.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (accessToken && !submitting) {
    return <Navigate to="/app" replace />;
  }

  return (
    <AuthLayout
      eyebrow="Mulai perjalanan belajarmu"
      title="Buat akun GIRAS"
      description="Bergabung dengan platform tryout digital untuk CPNS, UTBK-SNBT, Kedinasan, dan SD/SMP/SMA seluruh Indonesia."
      footer={
        <>
          Sudah memiliki akun?{' '}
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
            Masuk di sini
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
        Daftar akun{' '}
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
          GIRAS gratis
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
        Satu akun fleksibel untuk seluruh jenjang: SD, SMP, SMA, UTBK-SNBT, Kedinasan, hingga CPNS.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mt: 3, borderRadius: '6px' }}>
          {error}
        </Alert>
      )}

      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit}
        sx={{ mt: 3.5, display: 'grid', gap: 2.25 }}
      >
        {/* Full Name */}
        <Box>
          <Box
            component="label"
            htmlFor="register-full-name"
            sx={{
              display: 'block',
              mb: 0.9,
              fontSize: '0.9rem',
              fontWeight: 600,
              color: NAV_COLORS.ink,
            }}
          >
            Nama lengkap
          </Box>
          <TextField
            id="register-full-name"
            fullWidth
            required
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Masukkan nama lengkap"
            autoComplete="name"
            disabled={submitting}
            sx={CLEAN_INPUT_SX}
          />
        </Box>

        {/* Email */}
        <Box>
          <Box
            component="label"
            htmlFor="register-email"
            sx={{
              display: 'block',
              mb: 0.9,
              fontSize: '0.9rem',
              fontWeight: 600,
              color: NAV_COLORS.ink,
            }}
          >
            Email
          </Box>
          <TextField
            id="register-email"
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

        {/* Password */}
        <Box>
          <Box
            component="label"
            htmlFor="register-password"
            sx={{
              display: 'block',
              mb: 0.9,
              fontSize: '0.9rem',
              fontWeight: 600,
              color: NAV_COLORS.ink,
            }}
          >
            Kata sandi
          </Box>
          <TextField
            id="register-password"
            fullWidth
            required
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Minimal 8 karakter"
            autoComplete="new-password"
            helperText="Minimal 8 karakter, kombinasikan huruf dan angka"
            disabled={submitting}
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

        {/* Confirm Password */}
        <Box>
          <Box
            component="label"
            htmlFor="register-password-confirm"
            sx={{
              display: 'block',
              mb: 0.9,
              fontSize: '0.9rem',
              fontWeight: 600,
              color: NAV_COLORS.ink,
            }}
          >
            Konfirmasi kata sandi
          </Box>
          <TextField
            id="register-password-confirm"
            fullWidth
            required
            type={showConfirmation ? 'text' : 'password'}
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            placeholder="Ulangi kata sandi"
            autoComplete="new-password"
            disabled={submitting}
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
                      {showConfirmation ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
        </Box>

        {/* Privacy Consent */}
        <FormControlLabel
          control={
            <Checkbox
              size="small"
              checked={agree}
              onChange={(event) => setAgree(event.target.checked)}
              disabled={submitting}
              sx={{
                p: 0.5,
                mr: 0.75,
                color: '#cbd5e1',
                '&.Mui-checked': { color: NAV_COLORS.primary },
              }}
            />
          }
          label={
            <span>
              Saya menyetujui{' '}
              <Box
                component={RouterLink}
                to="/privacy"
                sx={{
                  color: NAV_COLORS.primary,
                  fontWeight: 600,
                  textDecoration: 'none',
                  '&:hover': { textDecoration: 'underline' },
                }}
              >
                Ketentuan Penggunaan &amp; Kebijakan Privasi (UU PDP)
              </Box>
            </span>
          }
          sx={{
            mx: 0,
            mt: -0.25,
            color: NAV_COLORS.muted,
            '& .MuiFormControlLabel-label': {
              fontSize: '0.78rem',
              lineHeight: 1.4,
              whiteSpace: { xs: 'normal', sm: 'nowrap' },
            },
          }}
        />

        {/* Primary Submit Button matching LoginPage */}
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
              <span>Membuat akun...</span>
            </Box>
          ) : (
            'Buat akun'
          )}
        </Button>
      </Box>
    </AuthLayout>
  );
}
