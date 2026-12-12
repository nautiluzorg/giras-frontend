import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';

import { usePageMeta } from '@/components/ui/usePageMeta';
import { getApiErrorMessage } from '@/core/api/apiError';

import { verifyPublicCertificate } from '../api/trainingApi';
import { formatGainDelta } from '../types/training.types';

export default function PublicCertificateVerifyPage() {
  const { code = '' } = useParams();

  usePageMeta({
    title: 'Verifikasi Sertifikat Internal',
    description:
      'Verifikasi keaslian kode sertifikat penyelesaian pelatihan internal (non-resmi) yang diterbitkan melalui GIRAS.',
  });

  const verifyQuery = useQuery({
    queryKey: ['public-certificate-verify', code],
    queryFn: () => verifyPublicCertificate(code),
    enabled: Boolean(code),
    retry: false,
  });

  const cert = verifyQuery.data;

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
                Verifikasi Sertifikat Internal (Non-Resmi)
              </Typography>
            </Box>
          </Stack>

          <Card
            variant="outlined"
            sx={{ borderRadius: 4, boxShadow: '0 8px 24px rgba(15,23,42,.06)' }}
          >
            <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
              {verifyQuery.isLoading ? (
                <Stack spacing={1.5} sx={{ py: 4, alignItems: 'center' }}>
                  <CircularProgress size={32} />
                  <Typography variant="body2" color="text.secondary">
                    Memverifikasi kode sertifikat <strong>{code}</strong>...
                  </Typography>
                </Stack>
              ) : verifyQuery.isError || !cert ? (
                <Alert severity="error" sx={{ borderRadius: 2.5 }}>
                  Sertifikat dengan kode <strong>{code}</strong> tidak dapat diverifikasi:{' '}
                  {getApiErrorMessage(
                    verifyQuery.error,
                    'Kode sertifikat tidak ditemukan dalam sistem.',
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
                      icon={
                        cert.is_valid ? (
                          <CheckCircleOutlineOutlinedIcon />
                        ) : (
                          <CancelOutlinedIcon />
                        )
                      }
                      label={cert.is_valid ? 'SERTIFIKAT INTERNAL VALID' : 'SERTIFIKAT DICABUT'}
                      color={cert.is_valid ? 'success' : 'error'}
                      sx={{ fontWeight: 800 }}
                    />
                    <Chip
                      size="small"
                      variant="outlined"
                      label="Bukan Sertifikasi Resmi / Pemerintah"
                    />
                  </Stack>

                  {!cert.is_valid && (
                    <Alert severity="error" sx={{ borderRadius: 2.5 }}>
                      Sertifikat ini telah dicabut (<strong>REVOKED</strong>)
                      {cert.revoked_reason ? `: ${cert.revoked_reason}` : '.'}
                    </Alert>
                  )}

                  <Box sx={{ p: 2.25, borderRadius: 2.5, bgcolor: '#f8fafc' }}>
                    <Stack spacing={1}>
                      <Typography variant="caption" color="text.secondary">
                        Kode Sertifikat
                      </Typography>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                        {cert.certificate_code}
                      </Typography>

                      <Divider />

                      <Typography variant="body2">
                        Nama Penerima: <strong>{cert.recipient_name}</strong>
                      </Typography>
                      <Typography variant="body2">
                        Lembaga Penerbit: <strong>{cert.organization_name}</strong>
                      </Typography>
                      <Typography variant="body2">
                        Program Pelatihan: <strong>{cert.program_title}</strong> ({cert.program_code}
                        )
                      </Typography>
                      {(cert.category_label || cert.level_label) && (
                        <Typography variant="body2">
                          Bidang / Level:{' '}
                          <strong>
                            {[cert.category_label, cert.level_label].filter(Boolean).join(' • ')}
                          </strong>
                        </Typography>
                      )}
                      <Typography variant="body2">
                        Tanggal Terbit:{' '}
                        <strong>{new Date(cert.issued_at).toLocaleDateString('id-ID')}</strong>
                      </Typography>
                      {cert.signatory_name && (
                        <Typography variant="body2">
                          Penandatangan: <strong>{cert.signatory_name}</strong>
                          {cert.signatory_title ? ` (${cert.signatory_title})` : ''}
                        </Typography>
                      )}
                    </Stack>
                  </Box>

                  {(cert.pre_test_percentage !== null || cert.post_test_percentage !== null) && (
                    <Stack
                      direction="row"
                      spacing={2}
                      sx={{
                        p: 1.75,
                        borderRadius: 2.5,
                        border: '1px solid #e2e8f0',
                        justifyContent: 'space-around',
                        textAlign: 'center',
                      }}
                    >
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Pre-Test
                        </Typography>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                          {cert.pre_test_percentage !== null
                            ? `${cert.pre_test_percentage.toFixed(1)}%`
                            : '-'}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Post-Test
                        </Typography>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                          {cert.post_test_percentage !== null
                            ? `${cert.post_test_percentage.toFixed(1)}%`
                            : '-'}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Learning Gain
                        </Typography>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'success.main' }}>
                          {formatGainDelta(cert.learning_gain_delta)}
                        </Typography>
                      </Box>
                    </Stack>
                  )}

                  <Alert severity="info" sx={{ borderRadius: 2.5 }}>
                    <strong>Catatan Kepatuhan:</strong> {cert.effective_disclaimer}
                  </Alert>
                </Stack>
              )}
            </CardContent>
          </Card>
        </Stack>
      </Container>
    </Box>
  );
}
