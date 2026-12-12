import { useEffect, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useOrganizationDetail } from '@/domains/organization/hooks/useOrganizations';
import { useOrgContextStore } from '@/domains/organization/stores/orgContextStore';

import { listMyCertificates, listMyTrainings } from '../api/trainingApi';
import CertificatePreviewDialog from '../components/CertificatePreviewDialog';
import {
  formatGainDelta,
  getEnrollmentStatusColor,
  type InternalCertificateRecord,
} from '../types/training.types';

export default function OrgMyTrainingsPage() {
  const params = useParams();
  const navigate = useNavigate();
  const orgId = Number(params.orgId);
  const validOrgId = Number.isInteger(orgId) && orgId > 0 ? orgId : null;
  const setActiveOrgId = useOrgContextStore((state) => state.setActiveOrgId);

  const [previewCert, setPreviewCert] = useState<InternalCertificateRecord | null>(null);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (validOrgId) {
      setActiveOrgId(validOrgId);
    }
  }, [setActiveOrgId, validOrgId]);

  const orgQuery = useOrganizationDetail(validOrgId);
  const trainingsQuery = useQuery({
    queryKey: ['training', validOrgId, 'my-trainings'],
    queryFn: () => listMyTrainings(validOrgId as number),
    enabled: Boolean(validOrgId),
  });
  const certsQuery = useQuery({
    queryKey: ['training', validOrgId, 'my-certificates'],
    queryFn: () => listMyCertificates(validOrgId as number),
    enabled: Boolean(validOrgId),
  });

  if (!validOrgId) {
    return (
      <Alert severity="error" sx={{ borderRadius: 3 }}>
        ID organisasi pada URL tidak valid.
      </Alert>
    );
  }

  if (orgQuery.isLoading || trainingsQuery.isLoading) {
    return <LoadingState message="Memuat program pelatihan & sertifikat Anda..." />;
  }

  if (orgQuery.isError || trainingsQuery.isError) {
    return (
      <ErrorState
        message={getApiErrorMessage(
          orgQuery.error ?? trainingsQuery.error,
          'Gagal memuat data pelatihan Anda.',
        )}
      />
    );
  }

  const trainings = trainingsQuery.data ?? [];
  const certificates = certsQuery.data ?? [];

  return (
    <Stack spacing={3}>
      <PageHeader
        title={`Pelatihan Saya • ${orgQuery.data?.name ?? ''}`}
        description="Pantau progres Pre-Test, modul pelatihan, Post-Test, Learning Gain, dan Sertifikat Internal Non-Resmi Anda."
      />

      {feedback && (
        <Alert severity="success" onClose={() => setFeedback('')}>
          {feedback}
        </Alert>
      )}

      {/* Training Programs */}
      {trainings.length === 0 ? (
        <Alert severity="info" sx={{ borderRadius: 3 }}>
          Anda belum terdaftar pada program pelatihan aktif di organisasi ini.
        </Alert>
      ) : (
        <Stack spacing={2.5}>
          {trainings.map((item) => (
            <Card key={item.enrollment_id} variant="outlined" sx={{ borderRadius: 3 }}>
              <CardContent>
                <Stack spacing={2}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1}
                    sx={{
                      justifyContent: 'space-between',
                      alignItems: { xs: 'flex-start', sm: 'center' },
                    }}
                  >
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 800 }}>
                        {item.program_title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {item.program_code}
                        {item.category_label ? ` • ${item.category_label}` : ''}
                        {item.participant_level ? ` • Level: ${item.participant_level}` : ''}
                      </Typography>
                    </Box>
                    <Chip
                      size="small"
                      label={item.enrollment_status_label}
                      color={getEnrollmentStatusColor(item.enrollment_status)}
                    />
                  </Stack>

                  {item.program_description && (
                    <Typography variant="body2" color="text.secondary">
                      {item.program_description}
                    </Typography>
                  )}

                  {/* Pre / Post / Gain Strip */}
                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Box
                        sx={{
                          p: 1.75,
                          borderRadius: 2.5,
                          bgcolor: '#f8fafc',
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        <Typography variant="caption" color="text.secondary">
                          Pre-Test
                        </Typography>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                          {item.pre_test?.percentage !== null &&
                          item.pre_test?.percentage !== undefined
                            ? `${item.pre_test.percentage.toFixed(1)}%`
                            : item.pre_test
                              ? 'Belum dikerjakan'
                              : 'Tidak ada'}
                        </Typography>
                        {item.pre_test && (
                          <Button
                            size="small"
                            sx={{ mt: 0.75, px: 0 }}
                            endIcon={<OpenInNewOutlinedIcon fontSize="small" />}
                            onClick={() => navigate(`/exams/${item.pre_test?.exam_id}`)}
                          >
                            Buka Pre-Test
                          </Button>
                        )}
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Box
                        sx={{
                          p: 1.75,
                          borderRadius: 2.5,
                          bgcolor: '#f8fafc',
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        <Typography variant="caption" color="text.secondary">
                          Post-Test (Ambang ≥{item.passing_percentage}%)
                        </Typography>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                          {item.post_test?.percentage !== null &&
                          item.post_test?.percentage !== undefined
                            ? `${item.post_test.percentage.toFixed(1)}%`
                            : item.post_test
                              ? 'Belum dikerjakan'
                              : 'Tidak ada'}
                        </Typography>
                        {item.post_test && (
                          <Button
                            size="small"
                            sx={{ mt: 0.75, px: 0 }}
                            endIcon={<OpenInNewOutlinedIcon fontSize="small" />}
                            onClick={() => navigate(`/exams/${item.post_test?.exam_id}`)}
                          >
                            Buka Post-Test
                          </Button>
                        )}
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Box
                        sx={{
                          p: 1.75,
                          borderRadius: 2.5,
                          bgcolor: '#f8fafc',
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        <Typography variant="caption" color="text.secondary">
                          Learning Gain / Modul Wajib
                        </Typography>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'success.main' }}>
                          {formatGainDelta(item.score_delta_percentage)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Modul CBT tuntas: {item.completed_required_modules}/
                          {item.total_required_cbt_modules}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>

                  {item.modules.length > 0 && (
                    <>
                      <Divider />
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                          Daftar Modul Pelatihan
                        </Typography>
                        <Stack spacing={1}>
                          {item.modules.map((mod) => (
                            <Stack
                              key={mod.module_id}
                              direction={{ xs: 'column', sm: 'row' }}
                              spacing={1}
                              sx={{
                                p: 1.25,
                                borderRadius: 2,
                                border: '1px solid #e2e8f0',
                                justifyContent: 'space-between',
                                alignItems: { xs: 'flex-start', sm: 'center' },
                              }}
                            >
                              <Box>
                                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                  Modul {mod.module_order}: {mod.title}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {mod.module_type_label}
                                  {mod.exam?.percentage !== null &&
                                  mod.exam?.percentage !== undefined
                                    ? ` • Skor: ${mod.exam.percentage.toFixed(1)}%`
                                    : ''}
                                </Typography>
                              </Box>
                              {mod.exam ? (
                                <Button
                                  size="small"
                                  variant="outlined"
                                  onClick={() => navigate(`/exams/${mod.exam?.exam_id}`)}
                                >
                                  Buka Kuis Modul
                                </Button>
                              ) : (
                                <Chip size="small" variant="outlined" label="Non-CBT / Materi" />
                              )}
                            </Stack>
                          ))}
                        </Stack>
                      </Box>
                    </>
                  )}
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      {/* My Internal Certificates */}
      <Card variant="outlined" sx={{ borderRadius: 3 }}>
        <CardContent>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1.5 }}>
            <WorkspacePremiumOutlinedIcon color="primary" />
            <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
              Sertifikat Internal Saya (Non-Resmi)
            </Typography>
          </Stack>

          {certsQuery.isLoading ? (
            <LoadingState message="Memuat daftar sertifikat internal Anda..." />
          ) : certsQuery.isError ? (
            <Alert severity="error">Gagal memuat daftar sertifikat internal Anda.</Alert>
          ) : certificates.length === 0 ? (
            <Alert severity="info">
              Belum ada sertifikat internal yang diterbitkan untuk akun Anda pada organisasi ini.
            </Alert>
          ) : (
            <Grid container spacing={2}>
              {certificates.map((cert) => (
                <Grid key={cert.id} size={{ xs: 12, md: 6 }}>
                  <Card variant="outlined" sx={{ borderRadius: 2.5 }}>
                    <CardContent>
                      <Stack spacing={1}>
                        <Stack
                          direction="row"
                          sx={{ justifyContent: 'space-between', alignItems: 'center' }}
                        >
                          <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                            {cert.program_title}
                          </Typography>
                          <Chip
                            size="small"
                            label={cert.status_label}
                            color={cert.status === 'ACTIVE' ? 'success' : 'error'}
                          />
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                          Kode: <strong>{cert.certificate_code}</strong> &bull; Terbit:{' '}
                          {new Date(cert.issued_at).toLocaleDateString('id-ID')}
                        </Typography>
                        <Box sx={{ pt: 0.5 }}>
                          <Button
                            size="small"
                            variant="contained"
                            onClick={() => setPreviewCert(cert)}
                          >
                            Lihat &amp; Cetak Sertifikat
                          </Button>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </CardContent>
      </Card>

      <CertificatePreviewDialog
        certificate={previewCert}
        onClose={() => setPreviewCert(null)}
        onCopyLink={(url) => setFeedback(`Link verifikasi disalin: ${url}`)}
      />
    </Stack>
  );
}
