import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';

import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControlLabel,
  Grid,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import DeleteForeverOutlinedIcon from '@mui/icons-material/DeleteForeverOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import LockResetOutlinedIcon from '@mui/icons-material/LockResetOutlined';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import { useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink, useNavigate } from 'react-router-dom';

import { getApiErrorMessage } from '@/core/api/apiError';
import {
  changePassword,
  deactivateAccount,
  deleteMyAvatar,
  exportMyPersonalData,
  fetchCurrentUser,
  resendVerificationEmail,
  updateMyProfile,
  uploadMyAvatar,
} from '@/core/auth/authApi';
import type { TargetAssessment } from '@/core/auth/auth.types';
import { useAuthStore } from '@/core/auth/authStore';
import { useCatalogTaxonomy } from '@/domains/assessment/catalog/hooks/useCatalogTaxonomy';
import { useOrgContextStore } from '@/domains/organization/stores/orgContextStore';

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  return <ProfilePageContent key={user?.id ?? 'anonymous'} />;
}

function ProfilePageContent() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const clearOrgContext = useOrgContextStore((state) => state.clearOrgContext);
  const taxonomyQuery = useCatalogTaxonomy();

  // Profile form state
  const [fullName, setFullName] = useState(user?.profile?.full_name ?? '');
  const [phoneNumber, setPhoneNumber] = useState(user?.profile?.phone_number ?? '');
  const [educationLevelId, setEducationLevelId] = useState<string>(
    user?.profile?.education_level ? String(user.profile.education_level) : '',
  );
  const [targetCategoryId, setTargetCategoryId] = useState<string>(
    user?.profile?.target_exam_category ? String(user.profile.target_exam_category) : '',
  );
  const [targetAssessment, setTargetAssessment] = useState<TargetAssessment>(
    user?.profile?.target_assessment ?? 'GENERAL',
  );
  const [province, setProvince] = useState(user?.profile?.province ?? '');
  const [city, setCity] = useState(user?.profile?.city ?? '');
  const [institutionName, setInstitutionName] = useState(user?.profile?.institution_name ?? '');
  const [allowPublicRanking, setAllowPublicRanking] = useState<boolean>(
    user?.profile?.allow_public_ranking ?? true,
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  // Avatar photo state
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarFeedback, setAvatarFeedback] = useState<{
    severity: 'success' | 'error';
    text: string;
  } | null>(null);

  const avatarUrl = user?.profile?.avatar_url?.trim() || '';
  const displayNameForAvatar =
    user?.profile?.full_name?.trim() || user?.username || 'Pengguna GIRAS';
  const avatarInitials = displayNameForAvatar
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const handleAvatarFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setAvatarFeedback(null);
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setAvatarFeedback({
        severity: 'error',
        text: 'Format foto harus PNG, JPG/JPEG, atau WEBP.',
      });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setAvatarFeedback({
        severity: 'error',
        text: 'Ukuran foto profil maksimal 2 MB.',
      });
      return;
    }

    setUploadingAvatar(true);
    try {
      const updatedUser = await uploadMyAvatar(file);
      setUser(updatedUser);
      setAvatarFeedback({
        severity: 'success',
        text: 'Foto profil berhasil diperbarui.',
      });
    } catch (err) {
      setAvatarFeedback({
        severity: 'error',
        text:
          getApiErrorMessage(err, 'Gagal mengunggah foto profil.') ??
          'Gagal mengunggah foto profil.',
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleDeleteAvatar = async () => {
    setAvatarFeedback(null);
    setUploadingAvatar(true);
    try {
      const updatedUser = await deleteMyAvatar();
      setUser(updatedUser);
      setAvatarFeedback({
        severity: 'success',
        text: 'Foto profil berhasil dihapus.',
      });
    } catch (err) {
      setAvatarFeedback({
        severity: 'error',
        text:
          getApiErrorMessage(err, 'Gagal menghapus foto profil.') ??
          'Gagal menghapus foto profil.',
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Email verification state
  const [resendingEmail, setResendingEmail] = useState(false);
  const [verifyFeedback, setVerifyFeedback] = useState<{
    severity: 'success' | 'error';
    text: string;
  } | null>(null);

  // Change password state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  // Account deactivation (UU PDP) state
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [deactivatePassword, setDeactivatePassword] = useState('');
  const [deactivating, setDeactivating] = useState(false);
  const [deactivateError, setDeactivateError] = useState('');
  const [exportingData, setExportingData] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<{
    severity: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleExportPersonalData = async () => {
    setExportFeedback(null);
    setExportingData(true);
    try {
      const data = await exportMyPersonalData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `giras_personal_data_${user?.username || 'akun'}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
      setExportFeedback({
        severity: 'success',
        text: 'Salinan data pribadi Anda (format JSON) berhasil diunduh sesuai hak portabilitas UU PDP.',
      });
    } catch (err) {
      setExportFeedback({
        severity: 'error',
        text:
          getApiErrorMessage(err, 'Gagal mengunduh salinan data pribadi.') ??
          'Gagal mengekspor data.',
      });
    } finally {
      setExportingData(false);
    }
  };

  const emailVerified = Boolean(user?.profile?.email_verified);

  const handleSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    setSavingProfile(true);
    try {
      const selectedCat = (taxonomyQuery.data?.exam_categories ?? []).find(
        (cat) => String(cat.id) === targetCategoryId,
      );
      const selectedLevel = (taxonomyQuery.data?.education_levels ?? []).find(
        (lvl) => String(lvl.id) === educationLevelId,
      );
      const resolvedTarget = selectedCat?.code || selectedLevel?.code || targetAssessment || 'GENERAL';

      const updatedUser = await updateMyProfile({
        full_name: fullName.trim(),
        phone_number: phoneNumber.trim(),
        target_assessment: resolvedTarget,
        education_level_id: educationLevelId ? Number(educationLevelId) : null,
        target_exam_category_id: targetCategoryId ? Number(targetCategoryId) : null,
        province: province.trim(),
        city: city.trim(),
        institution_name: institutionName.trim(),
        allow_public_ranking: allowPublicRanking,
      });
      setUser(updatedUser);
      setProfileSuccess('Profil berhasil diperbarui.');
    } catch (err) {
      setProfileError(
        getApiErrorMessage(err, 'Gagal memperbarui profil. Periksa kembali isian Anda.') ??
          'Gagal memperbarui profil.',
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleResendVerification = async () => {
    setVerifyFeedback(null);
    setResendingEmail(true);
    try {
      const res = await resendVerificationEmail();
      setVerifyFeedback({
        severity: 'success',
        text:
          res.detail || 'Tautan verifikasi email telah dikirim ulang. Silakan cek kotak masuk Anda.',
      });
    } catch (err) {
      setVerifyFeedback({
        severity: 'error',
        text:
          getApiErrorMessage(err, 'Gagal mengirim ulang email verifikasi.') ??
          'Gagal mengirim ulang email verifikasi.',
      });
    } finally {
      setResendingEmail(false);
    }
  };

  const handleChangePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!oldPassword) {
      setPasswordError('Masukkan password saat ini.');
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError('Password baru minimal terdiri dari 8 karakter.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordError('Konfirmasi password baru belum sama.');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await changePassword(oldPassword, newPassword);
      try {
        const refreshedUser = await fetchCurrentUser();
        setUser(refreshedUser);
      } catch {
        // Keep current user if refresh transiently fails; password change already succeeded
      }
      setPasswordSuccess(res.detail || 'Password berhasil diubah.');
      setOldPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      setPasswordError(
        getApiErrorMessage(err, 'Gagal mengubah password. Pastikan password lama benar.') ??
          'Gagal mengubah password.',
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeactivateAccount = async () => {
    setDeactivateError('');
    if (!deactivatePassword) {
      setDeactivateError('Masukkan password akun Anda untuk konfirmasi penonaktifan.');
      return;
    }

    setDeactivating(true);
    try {
      await deactivateAccount(deactivatePassword);
      setDeactivateOpen(false);
      clearAuth();
      clearOrgContext();
      queryClient.clear();
      navigate('/login', { replace: true });
    } catch (err) {
      setDeactivateError(
        getApiErrorMessage(err, 'Konfirmasi gagal. Pastikan password Anda benar.') ??
          'Gagal menonaktifkan akun.',
      );
    } finally {
      setDeactivating(false);
    }
  };

  return (
    <Box sx={{ width: '100%', pb: 6 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 3 }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: '-.02em', color: '#0b1c30' }}>
            Pengaturan Profil &amp; Keamanan
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Kelola identitas peserta, target tryout, verifikasi email, kata sandi, dan hak data pribadi (UU PDP).
          </Typography>
        </Box>
        <Button
          component={RouterLink}
          to="/privacy"
          variant="outlined"
          startIcon={<ShieldOutlinedIcon />}
          size="small"
        >
          Kebijakan Privasi (UU PDP)
        </Button>
      </Stack>

      {/* Email Verification Banner */}
      <Card
        elevation={0}
        sx={{
          mb: 3,
          borderRadius: 3,
          border: '1px solid',
          borderColor: emailVerified ? '#bbf7d0' : '#fde68a',
          bgcolor: emailVerified ? '#f0fdf4' : '#fffbeb',
        }}
      >
        <CardContent sx={{ p: 2.5 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2 }}
          >
            <Box>
              <Stack direction="row" sx={{ alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0f172a' }}>
                  Status Email Akun
                </Typography>
                <Chip
                  size="small"
                  icon={
                    emailVerified ? (
                      <CheckCircleOutlineOutlinedIcon />
                    ) : (
                      <WarningAmberOutlinedIcon />
                    )
                  }
                  label={emailVerified ? 'Terverifikasi' : 'Belum Diverifikasi'}
                  color={emailVerified ? 'success' : 'warning'}
                  sx={{ fontWeight: 700 }}
                />
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {user?.email ? (
                  <>
                    Email terdaftar: <strong>{user.email}</strong> • Username:{' '}
                    <strong>{user.username}</strong>
                  </>
                ) : (
                  'Alamat email belum diatur pada akun ini.'
                )}
              </Typography>
            </Box>

            {!emailVerified && user?.email && (
              <Button
                variant="contained"
                color="warning"
                size="small"
                disabled={resendingEmail}
                onClick={handleResendVerification}
                startIcon={
                  resendingEmail ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <MarkEmailReadOutlinedIcon />
                  )
                }
              >
                {resendingEmail ? 'Mengirim...' : 'Kirim Ulang Email Verifikasi'}
              </Button>
            )}
          </Stack>

          {verifyFeedback && (
            <Alert severity={verifyFeedback.severity} sx={{ mt: 2 }}>
              {verifyFeedback.text}
            </Alert>
          )}
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {/* Profile Form */}
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#0b1c30' }}>
                Data Profil Peserta
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2.5 }}>
                Digunakan untuk personalisasi paket simulasi, ringkasan hasil evaluasi, dan analitik wilayah.
              </Typography>

              {/* Participant Profile Photo */}
              <Box
                sx={{
                  p: 2,
                  mb: 2.5,
                  borderRadius: 2.5,
                  bgcolor: '#f8faff',
                  border: '1px solid #e5eeff',
                }}
              >
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  sx={{ alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2 }}
                >
                  <Avatar
                    src={avatarUrl || undefined}
                    alt={displayNameForAvatar}
                    sx={{
                      width: 76,
                      height: 76,
                      bgcolor: '#1d4ed8',
                      fontSize: 24,
                      fontWeight: 800,
                      border: '2px solid #dbeafe',
                    }}
                  >
                    {avatarInitials}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#0b1c30' }}>
                      Foto Profil Peserta
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.25 }}>
                      Format PNG, JPG, atau WEBP (maks. 2 MB). Otomatis dipotong persegi 1:1 dan dikompresi WebP.
                    </Typography>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      hidden
                      aria-label="Pilih file foto profil"
                      onChange={handleAvatarFileChange}
                    />
                    <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
                      <Button
                        size="small"
                        variant="outlined"
                        disabled={uploadingAvatar}
                        onClick={() => avatarInputRef.current?.click()}
                        startIcon={
                          uploadingAvatar ? (
                            <CircularProgress size={14} color="inherit" />
                          ) : (
                            <PhotoCameraOutlinedIcon />
                          )
                        }
                      >
                        {uploadingAvatar ? 'Memproses...' : avatarUrl ? 'Ganti Foto' : 'Unggah Foto'}
                      </Button>
                      {avatarUrl && (
                        <Button
                          size="small"
                          variant="text"
                          color="error"
                          disabled={uploadingAvatar}
                          onClick={handleDeleteAvatar}
                          startIcon={<DeleteOutlinedIcon />}
                        >
                          Hapus Foto
                        </Button>
                      )}
                    </Stack>
                  </Box>
                </Stack>
                {avatarFeedback && (
                  <Alert severity={avatarFeedback.severity} sx={{ mt: 1.5 }}>
                    {avatarFeedback.text}
                  </Alert>
                )}
              </Box>

              {profileError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {profileError}
                </Alert>
              )}
              {profileSuccess && (
                <Alert severity="success" sx={{ mb: 2 }}>
                  {profileSuccess}
                </Alert>
              )}

              <Box component="form" onSubmit={handleSaveProfile}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label="Nama lengkap"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      disabled={savingProfile}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Nomor WhatsApp"
                      value={phoneNumber}
                      onChange={(event) => setPhoneNumber(event.target.value)}
                      placeholder="08xxxxxxxxxx"
                      disabled={savingProfile}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      select
                      label="Jenjang Pendidikan / Audiens (Opsional)"
                      helperText="Daftar jenjang dimuat dinamis dari katalog GIRAS."
                      value={educationLevelId}
                      onChange={(event) => {
                        const nextId = event.target.value;
                        setEducationLevelId(nextId);
                        const match = (taxonomyQuery.data?.education_levels ?? []).find(
                          (lvl) => String(lvl.id) === nextId,
                        );
                        if (match && !targetCategoryId) {
                          setTargetAssessment(match.code);
                        } else if (!nextId && !targetCategoryId) {
                          setTargetAssessment('GENERAL');
                        }
                      }}
                      disabled={savingProfile}
                    >
                      <MenuItem value="">Semua Jenjang / Fleksibel</MenuItem>
                      {(taxonomyQuery.data?.education_levels ?? []).map((lvl) => (
                        <MenuItem key={lvl.id} value={String(lvl.id)}>
                          {lvl.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      select
                      label="Target Kategori Ujian Saat Ini (Opsional)"
                      helperText="Hanya untuk rekomendasi latihan — bisa diubah kapan saja sesuai target Anda."
                      value={targetCategoryId}
                      onChange={(event) => {
                        const nextId = event.target.value;
                        setTargetCategoryId(nextId);
                        const match = (taxonomyQuery.data?.exam_categories ?? []).find(
                          (cat) => String(cat.id) === nextId,
                        );
                        setTargetAssessment(match?.code || 'GENERAL');
                      }}
                      disabled={savingProfile}
                    >
                      <MenuItem value="">Umum / Semua Kategori Aktif</MenuItem>
                      {(taxonomyQuery.data?.exam_categories ?? []).map((cat) => (
                        <MenuItem key={cat.id} value={String(cat.id)}>
                          {cat.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Provinsi"
                      value={province}
                      onChange={(event) => setProvince(event.target.value)}
                      placeholder="contoh: Jawa Barat"
                      disabled={savingProfile}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Kota / Kabupaten"
                      value={city}
                      onChange={(event) => setCity(event.target.value)}
                      placeholder="contoh: Kota Bandung"
                      disabled={savingProfile}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label="Asal Sekolah / Universitas / Instansi"
                      value={institutionName}
                      onChange={(event) => setInstitutionName(event.target.value)}
                      placeholder="contoh: SMAN 3 Bandung atau Umum"
                      disabled={savingProfile}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 2.5,
                        bgcolor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                      }}
                    >
                      <FormControlLabel
                        control={
                          <Switch
                            checked={allowPublicRanking}
                            onChange={(event) => setAllowPublicRanking(event.target.checked)}
                            disabled={savingProfile}
                          />
                        }
                        label={
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 700, color: '#0f172a' }}>
                              Tampilkan nama saya pada peringkat &amp; leaderboard
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Jika dinonaktifkan, nama Anda akan ditampilkan sebagai peserta anonim
                              pada leaderboard publik dan ranking internal bagi siswa lain (guru /
                              admin institusi tetap dapat melihat identitas untuk evaluasi).
                            </Typography>
                          </Box>
                        }
                        sx={{ alignItems: 'flex-start', m: 0, gap: 1 }}
                      />
                    </Box>
                  </Grid>
                </Grid>

                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={savingProfile}
                    startIcon={
                      savingProfile ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <SaveOutlinedIcon />
                      )
                    }
                  >
                    {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Right column: Change Password & UU PDP Danger Zone */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <Stack sx={{ gap: 3 }}>
            {/* Change Password */}
            <Card
              id="change-password"
              elevation={0}
              sx={{
                borderRadius: 3,
                border: '1px solid',
                borderColor: user?.profile?.must_change_password ? '#f59e0b' : '#e5eeff',
                bgcolor: user?.profile?.must_change_password ? '#fffdf5' : '#fff',
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" sx={{ alignItems: 'center', gap: 1, mb: 0.5 }}>
                  <LockResetOutlinedIcon sx={{ color: '#1d4ed8' }} />
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#0b1c30' }}>
                    Ubah Password
                  </Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
                  Ganti kata sandi secara berkala untuk menjaga keamanan akun Anda.
                </Typography>

                {passwordError && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {passwordError}
                  </Alert>
                )}
                {passwordSuccess && (
                  <Alert severity="success" sx={{ mb: 2 }}>
                    {passwordSuccess}
                  </Alert>
                )}

                <Box component="form" onSubmit={handleChangePassword}>
                  <Stack sx={{ gap: 2 }}>
                    <TextField
                      fullWidth
                      required
                      type="password"
                      label="Password saat ini"
                      value={oldPassword}
                      onChange={(event) => setOldPassword(event.target.value)}
                      autoComplete="current-password"
                      disabled={savingPassword}
                    />
                    <TextField
                      fullWidth
                      required
                      type="password"
                      label="Password baru"
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      autoComplete="new-password"
                      helperText="Minimal 8 karakter"
                      disabled={savingPassword}
                    />
                    <TextField
                      fullWidth
                      required
                      type="password"
                      label="Konfirmasi password baru"
                      value={confirmNewPassword}
                      onChange={(event) => setConfirmNewPassword(event.target.value)}
                      autoComplete="new-password"
                      disabled={savingPassword}
                    />
                    <Button
                      type="submit"
                      variant="outlined"
                      disabled={savingPassword}
                      startIcon={
                        savingPassword ? <CircularProgress size={16} color="inherit" /> : undefined
                      }
                    >
                      {savingPassword ? 'Memproses...' : 'Perbarui Password'}
                    </Button>
                  </Stack>
                </Box>
              </CardContent>
            </Card>

            {/* Hak Portabilitas Data (UU PDP) */}
            <Card
              elevation={0}
              sx={{
                borderRadius: 3,
                border: '1px solid #dbeafe',
                bgcolor: '#f8faff',
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" sx={{ alignItems: 'center', gap: 1, mb: 0.75 }}>
                  <DownloadOutlinedIcon color="primary" />
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#0b1c30' }}>
                    Hak Portabilitas Data (UU PDP)
                  </Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
                  Unduh salinan lengkap data pribadi Anda (profil, riwayat ujian, skor, langganan,
                  dan catatan kesiapan) dalam format JSON terstruktur sesuai UU No. 27 Tahun 2022.
                </Typography>

                {exportFeedback && (
                  <Alert severity={exportFeedback.severity} sx={{ mt: 2 }}>
                    {exportFeedback.text}
                  </Alert>
                )}

                <Divider sx={{ my: 2 }} />

                <Button
                  variant="outlined"
                  color="primary"
                  fullWidth
                  disabled={exportingData}
                  startIcon={
                    exportingData ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <DownloadOutlinedIcon />
                    )
                  }
                  onClick={() => void handleExportPersonalData()}
                >
                  {exportingData ? 'Menyiapkan File JSON...' : 'Unduh Data Pribadi Saya (JSON)'}
                </Button>
              </CardContent>
            </Card>

            {/* Danger Zone (UU PDP) */}
            <Card
              elevation={0}
              sx={{
                borderRadius: 3,
                border: '1px solid #fecaca',
                bgcolor: '#fef2f2',
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" sx={{ alignItems: 'center', gap: 1, mb: 0.75 }}>
                  <DeleteForeverOutlinedIcon color="error" />
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#991b1b' }}>
                    Zona Berbahaya (Hak UU PDP)
                  </Typography>
                </Stack>
                <Typography variant="body2" sx={{ color: '#7f1d1d', lineHeight: 1.65 }}>
                  Sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi, Anda berhak menarik
                  persetujuan serta menonaktifkan dan menganonimkan seluruh data pribadi pada akun
                  ini. Tindakan ini bersifat permanen dan Anda tidak dapat masuk kembali.
                </Typography>

                <Divider sx={{ my: 2, borderColor: '#fecaca' }} />

                <Button
                  variant="contained"
                  color="error"
                  fullWidth
                  startIcon={<DeleteForeverOutlinedIcon />}
                  onClick={() => {
                    setDeactivateError('');
                    setDeactivatePassword('');
                    setDeactivateOpen(true);
                  }}
                >
                  Nonaktifkan &amp; Anonimkan Akun
                </Button>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>

      {/* Deactivation Confirmation Dialog */}
      <Dialog
        open={deactivateOpen}
        onClose={() => !deactivating && setDeactivateOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800, color: '#991b1b' }}>
          Konfirmasi Nonaktifkan Akun
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Akun Anda akan segera dinonaktifkan dan data pribadi (nama lengkap, email, nomor HP,
            domisili, dan instansi) akan dianonimkan secara permanen. Masukkan password Anda untuk
            melanjutkan.
          </DialogContentText>
          {deactivateError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {deactivateError}
            </Alert>
          )}
          <TextField
            autoFocus
            fullWidth
            required
            type="password"
            label="Konfirmasi password akun"
            value={deactivatePassword}
            onChange={(event) => setDeactivatePassword(event.target.value)}
            disabled={deactivating}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setDeactivateOpen(false)} disabled={deactivating}>
            Batal
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeactivateAccount}
            disabled={deactivating}
            startIcon={deactivating ? <CircularProgress size={16} color="inherit" /> : undefined}
          >
            {deactivating ? 'Memproses...' : 'Ya, Nonaktifkan Akun'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
