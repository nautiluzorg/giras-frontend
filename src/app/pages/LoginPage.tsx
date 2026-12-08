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
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';

import { usePageMeta } from '@/components/ui/usePageMeta';
import { getApiErrorMessage } from '@/core/api/apiError';
import { fetchCurrentUser, loginWithPassword } from '@/core/auth/authApi';
import { useAuthStore } from '@/core/auth/authStore';

import AuthLayout from './AuthLayout';

export default function LoginPage() {
  usePageMeta({
    title: 'Masuk Akun',
    description: 'Masuk ke akun GIRAS Assessment Suite dengan username atau email untuk mengikuti simulasi CAT/CBT.',
  });
  const navigate = useNavigate();
  const location = useLocation();
  const setTokens = useAuthStore((state) => state.setTokens);
  const setUser = useAuthStore((state) => state.setUser);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo =
    (location.state as { from?: string } | null)?.from || '/app';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('Masukkan username akun GIRAS Anda.');
      return;
    }

    if (!password) {
      setError('Masukkan password akun Anda.');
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

  return (
    <AuthLayout
      eyebrow="PLATFORM ASSESSMENT DIGITAL"
      title="Masuk ke akun GIRAS"
      description="Lanjutkan persiapanmu dengan tryout yang terstruktur, evaluasi yang jelas, dan progres yang selalu bisa dipantau."
      footer={
        <>
          Belum memiliki akun?{' '}
          <Box
            component={RouterLink}
            to="/register"
            sx={{ color: '#2563eb', fontWeight: 800, textDecoration: 'none' }}
          >
            Daftar sekarang
          </Box>
        </>
      }
    >
      <Typography component="h2" variant="h5" sx={{ fontWeight: 900, letterSpacing: '-.02em' }}>
        Masuk ke akunmu
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
        Gunakan username dan password akun GIRAS untuk mengakses ujian maupun workspace internal.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      )}

      <Box component="form" noValidate onSubmit={handleSubmit} sx={{ mt: 3 }}>
        <TextField
          fullWidth
          required
          label="Username atau Email"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="contoh: peserta_demo atau nama@email.com"
          autoComplete="username"
          disabled={submitting}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <PersonOutlineOutlinedIcon color="action" />
                </InputAdornment>
              ),
            },
          }}
        />
        <TextField
          fullWidth
          required
          label="Password"
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          disabled={submitting}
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
        <Box
          sx={{
            mt: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
          }}
        >
          <FormControlLabel
            control={
              <Checkbox
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                disabled={submitting}
              />
            }
            label="Ingat sesi saya"
            sx={{ color: '#475569', '& .MuiFormControlLabel-label': { fontSize: '.85rem' } }}
          />
          <Box
            component={RouterLink}
            to="/forgot-password"
            sx={{ color: '#2563eb', fontWeight: 700, fontSize: '.85rem', textDecoration: 'none' }}
          >
            Lupa password?
          </Box>
        </Box>
        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={submitting}
          endIcon={submitting ? <CircularProgress size={18} color="inherit" /> : <ArrowForwardOutlinedIcon />}
          sx={{ mt: 2, py: 1.35 }}
        >
          {submitting ? 'Memverifikasi...' : 'Masuk'}
        </Button>
      </Box>

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: 'block', mt: 3, textAlign: 'center', lineHeight: 1.6 }}
      >
        Dengan masuk, kamu menyetujui{' '}
        <Box
          component={RouterLink}
          to="/privacy"
          sx={{ color: '#2563eb', fontWeight: 700, textDecoration: 'none' }}
        >
          ketentuan penggunaan dan kebijakan privasi (UU PDP)
        </Box>{' '}
        GIRAS.
      </Typography>
    </AuthLayout>
  );
}
