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
import { Link as RouterLink, Navigate, useLocation, useNavigate } from 'react-router-dom';

import { usePageMeta } from '@/components/ui/usePageMeta';
import { getApiErrorMessage } from '@/core/api/apiError';
import { fetchCurrentUser, loginWithPassword } from '@/core/auth/authApi';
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

export default function LoginPage() {
  usePageMeta({
    title: 'Masuk Akun',
    description:
      'Masuk ke akun GIRAS Assessment Suite dengan username atau email untuk mengikuti simulasi CAT/CBT.',
  });
  const navigate = useNavigate();
  const location = useLocation();
  const accessToken = useAuthStore((state) => state.accessToken);
  const setTokens = useAuthStore((state) => state.setTokens);
  const setUser = useAuthStore((state) => state.setUser);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = (location.state as { from?: string } | null)?.from || '/app';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('Masukkan username atau email akun GIRAS Anda.');
      return;
    }

    if (!password) {
      setError('Masukkan kata sandi akun Anda.');
      return;
    }

    setSubmitting(true);
    try {
      const tokens = await loginWithPassword(username.trim(), password);
      setTokens(tokens.access, tokens.refresh, rememberMe);
      const profile = await fetchCurrentUser();
      setUser(profile);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      clearAuth();
      setError(
        getApiErrorMessage(err, 'Login gagal. Periksa kembali username dan password Anda.') ??
          'Login gagal.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (accessToken && !submitting) {
    return <Navigate to={redirectTo} replace />;
  }

  return (
    <AuthLayout
      eyebrow="Progresmu menunggu untuk dilanjutkan"
      title="Masuk ke akun GIRAS"
      description="Lanjutkan persiapanmu dengan tryout yang terstruktur, evaluasi yang jelas, dan progres yang selalu bisa dipantau."
      footer={
        <>
          Belum punya akun?{' '}
          <Box
            component={RouterLink}
            to="/register"
            sx={{
              color: NAV_COLORS.primary,
              fontWeight: 600,
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            Buat akun gratis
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
        Yuk, uji kemampuanmu{' '}
        <Box component="span" sx={{ display: { xs: 'inline', sm: 'block' } }}>
          sebelum{' '}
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
            Ujian sesungguhnya
          </Box>
        </Box>
      </Typography>
      <Typography
        sx={{
          mt: 1,
          fontSize: '0.96rem',
          color: NAV_COLORS.muted,
          lineHeight: 1.65,
        }}
      >
        Masuk dengan username atau email untuk melanjutkan latihan dan memantau progresmu.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mt: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit}
        sx={{ mt: 4, display: 'grid', gap: 2.75 }}
      >
        {/* Username or Email Field */}
        <Box>
          <Box
            component="label"
            htmlFor="login-username"
            sx={{
              display: 'block',
              mb: 1,
              fontSize: '0.9rem',
              fontWeight: 600,
              color: NAV_COLORS.ink,
            }}
          >
            Username atau Email
          </Box>
          <TextField
            id="login-username"
            fullWidth
            required
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="nama@email.com atau username"
            autoComplete="username"
            disabled={submitting}
            sx={CLEAN_INPUT_SX}
          />
        </Box>

        {/* Password Field with Inline Forgot Password Link */}
        <Box>
          <Box
            sx={{
              mb: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Box
              component="label"
              htmlFor="login-password"
              sx={{
                fontSize: '0.9rem',
                fontWeight: 600,
                color: NAV_COLORS.ink,
              }}
            >
              Kata sandi
            </Box>
            <Box
              component={RouterLink}
              to="/forgot-password"
              sx={{
                fontSize: '0.84rem',
                fontWeight: 600,
                color: NAV_COLORS.primary,
                textDecoration: 'none',
                '&:hover': { textDecoration: 'underline' },
              }}
            >
              Lupa kata sandi?
            </Box>
          </Box>
          <TextField
            id="login-password"
            fullWidth
            required
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Masukkan kata sandi"
            autoComplete="current-password"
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

        {/* Remember Me */}
        <FormControlLabel
          control={
            <Checkbox
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              disabled={submitting}
              sx={{
                color: '#cbd5e1',
                '&.Mui-checked': { color: NAV_COLORS.primary },
              }}
            />
          }
          label="Ingat saya di perangkat ini"
          sx={{
            mt: -0.5,
            color: NAV_COLORS.muted,
            '& .MuiFormControlLabel-label': { fontSize: '0.9rem', fontWeight: 400 },
          }}
        />

        {/* Primary Submit Button (Zenko-style smooth elevation) */}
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
              <span>Memverifikasi...</span>
            </Box>
          ) : (
            'Masuk'
          )}
        </Button>
      </Box>

      <Typography
        sx={{
          mt: 3.5,
          textAlign: 'center',
          fontSize: '0.72rem',
          letterSpacing: '-0.01em',
          color: NAV_COLORS.muted,
          lineHeight: 1.5,
          whiteSpace: { xs: 'normal', sm: 'nowrap' },
        }}
      >
        Dengan masuk, kamu menyetujui{' '}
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
          ketentuan penggunaan &amp; kebijakan privasi (UU PDP)
        </Box>{' '}
        GIRAS.
      </Typography>
    </AuthLayout>
  );
}
