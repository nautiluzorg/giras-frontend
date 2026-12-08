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
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { Link as RouterLink, useNavigate } from 'react-router-dom';

import { usePageMeta } from '@/components/ui/usePageMeta';
import { getApiErrorMessage } from '@/core/api/apiError';
import { registerParticipant } from '@/core/auth/authApi';
import type { TargetAssessment } from '@/core/auth/auth.types';
import { useAuthStore } from '@/core/auth/authStore';

import AuthLayout from './AuthLayout';

const TARGET_OPTIONS: { value: TargetAssessment; label: string }[] = [
  { value: 'CPNS', label: 'Persiapan CPNS (SKD & SKB)' },
  { value: 'UTBK', label: 'UTBK-SNBT Masuk PTN' },
  { value: 'KEDINASAN', label: 'Sekolah Kedinasan (STAN, IPDN, STIS, dll.)' },
  { value: 'SMA', label: 'Pelajar SMA / SMK / MA' },
  { value: 'SMP', label: 'Pelajar SMP / MTs' },
  { value: 'SD', label: 'Pelajar SD / MI' },
  { value: 'GENERAL', label: 'Umum / Institusi' },
];

export default function RegisterPage() {
  usePageMeta({
    title: 'Daftar Akun Baru',
    description: 'Daftar gratis di GIRAS untuk mengikuti tryout CPNS, UTBK-SNBT, Kedinasan, dan SD/SMP/SMA.',
  });
  const navigate = useNavigate();
  const setTokens = useAuthStore((state) => state.setTokens);
  const setUser = useAuthStore((state) => state.setUser);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [targetAssessment, setTargetAssessment] = useState<TargetAssessment>('CPNS');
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
        phone_number: phoneNumber.trim(),
        target_assessment: targetAssessment,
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

  return (
    <AuthLayout
      eyebrow="MULAI PERJALANANMU"
      title="Buat akun GIRAS"
      description="Bergabung dengan platform tryout digital untuk CPNS, UTBK-SNBT, Kedinasan, dan SD/SMP/SMA seluruh Indonesia."
      footer={
        <>
          Sudah memiliki akun?{' '}
          <Box
            component={RouterLink}
            to="/login"
            sx={{ color: '#2563eb', fontWeight: 800, textDecoration: 'none' }}
          >
            Masuk di sini
          </Box>
        </>
      }
    >
      <Typography component="h2" variant="h5" sx={{ fontWeight: 900, letterSpacing: '-.02em' }}>
        Daftar akun baru
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
        Isi data berikut untuk langsung mengikuti tryout dan memantau perkembangan skor Anda.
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
          label="Nama lengkap"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          placeholder="Masukkan nama lengkap"
          autoComplete="name"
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
          label="Email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="nama@email.com"
          autoComplete="email"
          disabled={submitting}
          sx={{ mt: 2 }}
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
        <TextField
          fullWidth
          label="Nomor WhatsApp (Opsional)"
          value={phoneNumber}
          onChange={(event) => setPhoneNumber(event.target.value)}
          placeholder="08xxxxxxxxxx"
          disabled={submitting}
          sx={{ mt: 2 }}
        />
        <TextField
          fullWidth
          required
          select
          label="Target ujian utama"
          value={targetAssessment}
          onChange={(event) => setTargetAssessment(event.target.value as TargetAssessment)}
          disabled={submitting}
          sx={{ mt: 2 }}
        >
          {TARGET_OPTIONS.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          fullWidth
          required
          label="Password"
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="new-password"
          helperText="Minimal 8 karakter, kombinasikan huruf dan angka"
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
        <TextField
          fullWidth
          required
          label="Konfirmasi password"
          type={showConfirmation ? 'text' : 'password'}
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          autoComplete="new-password"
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
                    aria-label={showConfirmation ? 'Sembunyikan password' : 'Tampilkan password'}
                    onClick={() => setShowConfirmation((visible) => !visible)}
                    edge="end"
                  >
                    {showConfirmation ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={agree}
              onChange={(event) => setAgree(event.target.checked)}
              disabled={submitting}
            />
          }
          label={
            <span>
              Saya menyetujui{' '}
              <Box
                component={RouterLink}
                to="/privacy"
                sx={{ color: '#2563eb', fontWeight: 700, textDecoration: 'none' }}
              >
                Ketentuan Penggunaan &amp; Kebijakan Privasi (UU PDP)
              </Box>
            </span>
          }
          sx={{ mt: 1, color: '#475569', '& .MuiFormControlLabel-label': { fontSize: '.82rem' } }}
        />
        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={submitting}
          endIcon={
            submitting ? <CircularProgress size={18} color="inherit" /> : <ArrowForwardOutlinedIcon />
          }
          sx={{ mt: 2, py: 1.35 }}
        >
          {submitting ? 'Membuat akun...' : 'Buat akun'}
        </Button>
      </Box>
    </AuthLayout>
  );
}
