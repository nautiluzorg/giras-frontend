import { useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import LoginOutlinedIcon from '@mui/icons-material/LoginOutlined';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';

import { usePageMeta } from '@/components/ui/usePageMeta';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useAuthStore } from '@/core/auth/authStore';

import { getPublicInvitation, startPublicInvitation } from '../api/corporateApi';
import { getInvitationStatusColor } from '../types/corporate.types';

export default function PublicInvitationPage() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const setTokens = useAuthStore((state) => state.setTokens);
  const setUser = useAuthStore((state) => state.setUser);

  usePageMeta({
    title: 'Undangan Asesmen Online',
    description:
      'Halaman undangan asesmen online privat GIRAS untuk kandidat rekrutmen dan evaluasi kompetensi.',
  });

  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState('');

  const invitationQuery = useQuery({
    queryKey: ['public-invitation', token],
    queryFn: () => getPublicInvitation(token),
    enabled: Boolean(token),
    retry: false,
  });

  const handleStart = async () => {
    if (!token) return;
    setStarting(true);
    setStartError('');
    try {
      const result = await startPublicInvitation(token);
      if (result.access && result.refresh) {
        setTokens(result.access, result.refresh, false);
        if (result.user) {
          setUser(result.user);
        }
      }
      navigate(`/attempts/${result.attempt.id}`, { replace: true });
    } catch (err) {
      setStartError(
        getApiErrorMessage(err, 'Tidak dapat memulai asesmen dari tautan undangan ini.') ??
          'Tidak dapat memulai asesmen dari tautan undangan ini.',
      );
    } finally {
      setStarting(false);
    }
  };

  const invitation = invitationQuery.data;
  const isBlocked =
    !invitation ||
    invitation.is_expired ||
    invitation.status === 'EXPIRED' ||
    invitation.status === 'REVOKED' ||
    invitation.status === 'COMPLETED';

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#f4f7fe',
        py: { xs: 4, md: 8 },
        px: 2,
      }}
    >
      <Container maxWidth="sm">
        <Stack spacing={3}>
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ alignItems: 'center', justifyContent: 'center' }}
          >
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: 3,
                bgcolor: '#1d4ed8',
                display: 'grid',
                placeItems: 'center',
                color: '#fff',
              }}
            >
              <VerifiedOutlinedIcon />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#0037b0', lineHeight: 1.1 }}>
                GIRAS Assessment Suite
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                Undangan Asesmen Privat
              </Typography>
            </Box>
          </Stack>

          <Card variant="outlined" sx={{ borderRadius: 4, boxShadow: '0 8px 24px rgba(15,23,42,.06)' }}>
            <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
              {invitationQuery.isLoading ? (
                <Stack spacing={1.5} sx={{ py: 4, alignItems: 'center' }}>
                  <CircularProgress size={32} />
                  <Typography variant="body2" color="text.secondary">
                    Memeriksa keaslian tautan undangan...
                  </Typography>
                </Stack>
              ) : invitationQuery.isError || !invitation ? (
                <Alert severity="error" sx={{ borderRadius: 2.5 }}>
                  {getApiErrorMessage(
                    invitationQuery.error,
                    'Tautan undangan asesmen tidak ditemukan atau sudah tidak berlaku.',
                  )}
                </Alert>
              ) : (
                <Stack spacing={2.5}>
                  <Stack
                    direction="row"
                    sx={{
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 1,
                    }}
                  >
                    <Chip
                      size="small"
                      label={invitation.assessment_status_label}
                      color="primary"
                      variant="outlined"
                    />
                    <Chip
                      size="small"
                      label={invitation.status_label}
                      color={getInvitationStatusColor(invitation.status)}
                    />
                  </Stack>

                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Halo, <strong>{invitation.candidate_name}</strong>
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 800, mt: 0.5 }}>
                      {invitation.exam_title}
                    </Typography>
                  </Box>

                  <Stack spacing={1} sx={{ p: 2, borderRadius: 2.5, bgcolor: '#f8fafc' }}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      <BusinessOutlinedIcon fontSize="small" color="primary" />
                      <Typography variant="body2">
                        Penyelenggara: <strong>{invitation.organization_name}</strong>
                      </Typography>
                    </Stack>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      <WorkOutlineOutlinedIcon fontSize="small" color="primary" />
                      <Typography variant="body2">
                        Posisi: <strong>{invitation.requisition_title}</strong> (
                        {invitation.requisition_code}) &bull; Tahap:{' '}
                        <strong>{invitation.stage_name}</strong>
                      </Typography>
                    </Stack>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      <AccessTimeOutlinedIcon fontSize="small" color="primary" />
                      <Typography variant="body2">
                        Durasi: <strong>{invitation.exam_duration} menit</strong> &bull; Berlaku
                        hingga: <strong>{new Date(invitation.expires_at).toLocaleString('id-ID')}</strong>
                      </Typography>
                    </Stack>
                  </Stack>

                  {invitation.stage_instructions && (
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                        Petunjuk Tahapan
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-line' }}>
                        {invitation.stage_instructions}
                      </Typography>
                    </Box>
                  )}

                  {invitation.effective_disclaimer && (
                    <Alert severity="info" sx={{ borderRadius: 2.5 }}>
                      {invitation.effective_disclaimer}
                    </Alert>
                  )}

                  <Divider />

                  {invitation.status === 'REVOKED' && (
                    <Alert severity="error">
                      Tautan undangan ini telah dibatalkan oleh pihak penyelenggara.
                    </Alert>
                  )}

                  {(invitation.status === 'EXPIRED' || invitation.is_expired) &&
                    invitation.status !== 'REVOKED' &&
                    invitation.status !== 'COMPLETED' && (
                      <Alert severity="error">
                        Tautan undangan ini telah melewati batas waktu berlaku. Hubungi tim HR
                        penyelenggara bila memerlukan perpanjangan.
                      </Alert>
                    )}

                  {invitation.status === 'COMPLETED' && (
                    <Alert severity="success">
                      Anda telah menyelesaikan asesmen pada tautan undangan ini. Terima kasih atas
                      partisipasi Anda.
                    </Alert>
                  )}

                  {!isBlocked && invitation.requires_login && (
                    <Stack spacing={1.5}>
                      <Alert severity="warning">
                        Email undangan ini sudah terdaftar pada akun GIRAS. Untuk keamanan akun
                        Anda, silakan masuk terlebih dahulu sebelum memulai asesmen.
                      </Alert>
                      <Button
                        variant="contained"
                        size="large"
                        fullWidth
                        startIcon={<LoginOutlinedIcon />}
                        onClick={() =>
                          navigate('/login', { state: { from: `/invite/${token}` } })
                        }
                      >
                        Masuk Akun GIRAS untuk Melanjutkan
                      </Button>
                    </Stack>
                  )}

                  {!isBlocked && !invitation.requires_login && (
                    <Stack spacing={1.5}>
                      {startError && <Alert severity="error">{startError}</Alert>}
                      <Button
                        variant="contained"
                        size="large"
                        fullWidth
                        startIcon={<PlayArrowOutlinedIcon />}
                        onClick={handleStart}
                        disabled={starting}
                      >
                        {starting
                          ? 'Menyiapkan Ruang Tes...'
                          : invitation.status === 'STARTED'
                            ? 'Lanjutkan Tes CBT'
                            : 'Mulai Tes CBT Sekarang'}
                      </Button>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ textAlign: 'center' }}
                      >
                        Jawaban Anda akan tersimpan otomatis selama pengerjaan berlangsung.
                      </Typography>
                    </Stack>
                  )}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Stack>
      </Container>
    </Box>
  );
}
