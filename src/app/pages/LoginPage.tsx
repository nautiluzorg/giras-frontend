import { useState, type FormEvent } from 'react';

import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import { Link as RouterLink } from 'react-router-dom';

import AuthLayout from './AuthLayout';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccess(false);

    if (!email.trim() || !email.includes('@')) {
      setError('Masukkan alamat email yang valid.');
      return;
    }

    if (password.length < 8) {
      setError('Password minimal terdiri dari 8 karakter.');
      return;
    }

    setSuccess(true);
  };

  return (
    <AuthLayout
      eyebrow="PLATFORM ASSESSMENT DIGITAL"
      title="Masuk ke akun GIRAS"
      description="Lanjutkan persiapanmu dengan tryout yang terstruktur, evaluasi yang jelas, dan progres yang selalu bisa dipantau."
      footer={<>Belum memiliki akun? <Box component={RouterLink} to="/register" sx={{ color: '#2563eb', fontWeight: 800, textDecoration: 'none' }}>Daftar sekarang</Box></>}
    >
      <Typography component="h2" variant="h5" sx={{ fontWeight: 900, letterSpacing: '-.02em' }}>
        Masuk ke akunmu
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: .75 }}>
        Kelola latihan dan lihat progres belajarmu di satu tempat.
      </Typography>

      {error && <Alert severity="error" sx={{ mt: 3 }}>{error}</Alert>}
      {success && <Alert severity="info" sx={{ mt: 3 }}>Form login valid dan siap dihubungkan ke layanan autentikasi GIRAS.</Alert>}

      <Box component="form" noValidate onSubmit={handleSubmit} sx={{ mt: 3 }}>
        <TextField
          fullWidth
          required
          label="Email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="nama@email.com"
          autoComplete="email"
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><MailOutlineOutlinedIcon color="action" /></InputAdornment> } }}
        />
        <TextField
          fullWidth
          required
          label="Password"
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          sx={{ mt: 2 }}
          slotProps={{ input: {
            startAdornment: <InputAdornment position="start"><LockOutlinedIcon color="action" /></InputAdornment>,
            endAdornment: <InputAdornment position="end"><IconButton aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'} onClick={() => setShowPassword((visible) => !visible)} edge="end">{showPassword ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}</IconButton></InputAdornment>,
          } }}
        />
        <FormControlLabel
          control={<Checkbox checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} />}
          label="Ingat saya"
          sx={{ mt: 1, color: '#475569', '& .MuiFormControlLabel-label': { fontSize: '.85rem' } }}
        />
        <Button type="submit" fullWidth variant="contained" size="large" endIcon={<ArrowForwardOutlinedIcon />} sx={{ mt: 2, py: 1.35 }}>
          Masuk
        </Button>
      </Box>

      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 3, textAlign: 'center', lineHeight: 1.6 }}>
        Dengan masuk, kamu menyetujui ketentuan penggunaan dan kebijakan privasi GIRAS.
      </Typography>
    </AuthLayout>
  );
}
