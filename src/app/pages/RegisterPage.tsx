import { useState, type FormEvent } from 'react';

import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  IconButton,
  InputAdornment,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import MailOutlineOutlinedIcon from '@mui/icons-material/MailOutlineOutlined';
import { Link as RouterLink } from 'react-router-dom';

import AuthLayout from './AuthLayout';

const audienceOptions = [
  'Pelajar SD / SMP / SMA',
  'Mahasiswa',
  'Persiapan CPNS',
  'Sekolah kedinasan',
  'Institusi / organisasi',
];

export default function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [audience, setAudience] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [agree, setAgree] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccess(false);

    if (fullName.trim().length < 3) {
      setError('Nama lengkap minimal terdiri dari 3 karakter.');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setError('Masukkan alamat email yang valid.');
      return;
    }

    if (!audience) {
      setError('Pilih kebutuhan assessment kamu.');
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
      setError('Kamu perlu menyetujui ketentuan penggunaan GIRAS.');
      return;
    }

    setSuccess(true);
  };

  return (
    <AuthLayout
      eyebrow="MULAI PERJALANANMU"
      title="Buat akun GIRAS"
      description="Bergabung dengan pengalaman assessment digital yang membantu kamu belajar lebih terarah dan mempersiapkan langkah berikutnya."
      footer={<>Sudah memiliki akun? <Box component={RouterLink} to="/login" sx={{ color: '#2563eb', fontWeight: 800, textDecoration: 'none' }}>Masuk di sini</Box></>}
    >
      <Typography component="h2" variant="h5" sx={{ fontWeight: 900, letterSpacing: '-.02em' }}>
        Daftar akun baru
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: .75 }}>
        Isi data berikut untuk memulai pengalaman belajar yang lebih terukur.
      </Typography>

      {error && <Alert severity="error" sx={{ mt: 3 }}>{error}</Alert>}
      {success && <Alert severity="info" sx={{ mt: 3 }}>Data registrasi valid dan siap dihubungkan ke layanan pembuatan akun GIRAS.</Alert>}

      <Box component="form" noValidate onSubmit={handleSubmit} sx={{ mt: 3 }}>
        <TextField
          fullWidth
          required
          label="Nama lengkap"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          placeholder="Masukkan nama lengkap"
          autoComplete="name"
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><PersonOutlineOutlinedIcon color="action" /></InputAdornment> } }}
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
          sx={{ mt: 2 }}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><MailOutlineOutlinedIcon color="action" /></InputAdornment> } }}
        />
        <TextField
          fullWidth
          required
          select
          label="Kebutuhan assessment"
          value={audience}
          onChange={(event) => setAudience(event.target.value)}
          sx={{ mt: 2 }}
        >
          {audienceOptions.map((option) => <MenuItem key={option} value={option}>{option}</MenuItem>)}
        </TextField>
        <TextField
          fullWidth
          required
          label="Password"
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="new-password"
          helperText="Minimal 8 karakter"
          sx={{ mt: 2 }}
          slotProps={{ input: {
            startAdornment: <InputAdornment position="start"><LockOutlinedIcon color="action" /></InputAdornment>,
            endAdornment: <InputAdornment position="end"><IconButton aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'} onClick={() => setShowPassword((visible) => !visible)} edge="end">{showPassword ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}</IconButton></InputAdornment>,
          } }}
        />
        <TextField
          fullWidth
          required
          label="Konfirmasi password"
          type={showConfirmation ? 'text' : 'password'}
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          autoComplete="new-password"
          sx={{ mt: 2 }}
          slotProps={{ input: {
            startAdornment: <InputAdornment position="start"><LockOutlinedIcon color="action" /></InputAdornment>,
            endAdornment: <InputAdornment position="end"><IconButton aria-label={showConfirmation ? 'Sembunyikan password' : 'Tampilkan password'} onClick={() => setShowConfirmation((visible) => !visible)} edge="end">{showConfirmation ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}</IconButton></InputAdornment>,
          } }}
        />
        <FormControlLabel
          control={<Checkbox checked={agree} onChange={(event) => setAgree(event.target.checked)} />}
          label="Saya menyetujui ketentuan penggunaan GIRAS"
          sx={{ mt: 1, color: '#475569', '& .MuiFormControlLabel-label': { fontSize: '.82rem' } }}
        />
        <Button type="submit" fullWidth variant="contained" size="large" endIcon={<ArrowForwardOutlinedIcon />} sx={{ mt: 2, py: 1.35 }}>
          Buat akun
        </Button>
      </Box>
    </AuthLayout>
  );
}
