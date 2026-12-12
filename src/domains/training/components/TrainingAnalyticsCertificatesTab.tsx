import { useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useDebouncedValue } from '@/core/hooks/useDebouncedValue';
import type { ClassGroupRecord } from '@/domains/organization/types/organization.types';

import {
  exportTrainingAnalyticsCsv,
  getTrainingAnalytics,
  issueTrainingCertificates,
  listTrainingCertificates,
  revokeInternalCertificate,
} from '../api/trainingApi';
import {
  buildPublicCertificateVerifyUrl,
  formatGainDelta,
  getEnrollmentStatusColor,
  TRAINING_ENROLLMENT_STATUS_OPTIONS,
  type InternalCertificateRecord,
  type TrainingEnrollmentStatus,
  type TrainingProgramRecord,
} from '../types/training.types';
import CertificatePreviewDialog from './CertificatePreviewDialog';

interface TrainingAnalyticsCertificatesTabProps {
  orgId: number;
  program: TrainingProgramRecord;
  classGroups: ClassGroupRecord[];
}

export default function TrainingAnalyticsCertificatesTab({
  orgId,
  program,
  classGroups,
}: TrainingAnalyticsCertificatesTabProps) {
  const queryClient = useQueryClient();

  const [classGroupId, setClassGroupId] = useState<number | ''>('');
  const [statusFilter, setStatusFilter] = useState<TrainingEnrollmentStatus | ''>('');
  const [searchText, setSearchText] = useState('');
  const debouncedSearch = useDebouncedValue(searchText, 300);

  const [selectedEnrollmentIds, setSelectedEnrollmentIds] = useState<number[]>([]);
  const [certPage, setCertPage] = useState(1);
  const [certPageSize, setCertPageSize] = useState(10);

  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [exporting, setExporting] = useState(false);

  // Issue certificate dialog
  const [issueDialogOpen, setIssueDialogOpen] = useState(false);
  const [signatoryName, setSignatoryName] = useState('');
  const [signatoryTitle, setSignatoryTitle] = useState('');
  const [forceIssue, setForceIssue] = useState(false);
  const [issuing, setIssuing] = useState(false);

  // Preview certificate modal
  const [previewCert, setPreviewCert] = useState<InternalCertificateRecord | null>(null);

  const analyticsFilters = {
    class_group_id: classGroupId ? Number(classGroupId) : undefined,
    status: statusFilter || undefined,
    search: debouncedSearch || undefined,
  };

  const analyticsQuery = useQuery({
    queryKey: ['training', orgId, 'program', program.id, 'analytics', analyticsFilters],
    queryFn: () => getTrainingAnalytics(orgId, program.id, analyticsFilters),
  });

  const certsQuery = useQuery({
    queryKey: [
      'training',
      orgId,
      'program',
      program.id,
      'certificates',
      { page: certPage, page_size: certPageSize },
    ],
    queryFn: () =>
      listTrainingCertificates(orgId, program.id, { page: certPage, page_size: certPageSize }),
    placeholderData: keepPreviousData,
  });

  const refreshAll = () => {
    void queryClient.invalidateQueries({
      queryKey: ['training', orgId, 'program', program.id, 'analytics'],
    });
    void queryClient.invalidateQueries({
      queryKey: ['training', orgId, 'program', program.id, 'certificates'],
    });
    void queryClient.invalidateQueries({
      queryKey: ['training', orgId, 'program', program.id, 'enrollments'],
    });
  };

  const handleExportCsv = async () => {
    setExporting(true);
    setErrorMsg('');
    try {
      await exportTrainingAnalyticsCsv(orgId, program.id, program.code, analyticsFilters);
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Gagal mengunduh CSV analitik Learning Gain.') ??
          'Gagal mengunduh CSV analitik Learning Gain.',
      );
    } finally {
      setExporting(false);
    }
  };

  const handleIssueCertificates = async () => {
    if (selectedEnrollmentIds.length === 0) return;
    setIssuing(true);
    setErrorMsg('');
    try {
      const result = await issueTrainingCertificates(orgId, program.id, {
        enrollment_ids: selectedEnrollmentIds,
        signatory_name: signatoryName.trim(),
        signatory_title: signatoryTitle.trim(),
        force: forceIssue,
      });
      setIssueDialogOpen(false);
      setSelectedEnrollmentIds([]);
      setForceIssue(false);
      setFeedback(
        `Sertifikat internal diterbitkan: ${result.issued_count} baru, ${result.skipped_count} dilewati, ${result.failed_count} gagal.`,
      );
      refreshAll();
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Gagal menerbitkan sertifikat internal.') ??
          'Gagal menerbitkan sertifikat internal.',
      );
    } finally {
      setIssuing(false);
    }
  };

  const handleRevoke = async (certId: number) => {
    setErrorMsg('');
    try {
      await revokeInternalCertificate(orgId, certId, 'Dicabut oleh penyelenggara pelatihan');
      setFeedback('Sertifikat internal berhasil dicabut (REVOKED).');
      refreshAll();
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Gagal mencabut sertifikat internal.') ??
          'Gagal mencabut sertifikat internal.',
      );
    }
  };

  const handleCopyVerifyUrl = async (code: string) => {
    const url = buildPublicCertificateVerifyUrl(code);
    try {
      await navigator.clipboard.writeText(url);
      setFeedback(`Link verifikasi sertifikat disalin: ${url}`);
    } catch {
      setFeedback(`Link verifikasi sertifikat: ${url}`);
    }
  };

  const participantRows = analyticsQuery.data?.participants ?? [];
  const toggleSelect = (enrId: number) => {
    setSelectedEnrollmentIds((prev) =>
      prev.includes(enrId) ? prev.filter((id) => id !== enrId) : [...prev, enrId],
    );
  };

  return (
    <Stack spacing={3}>
      {feedback && (
        <Alert severity="success" onClose={() => setFeedback('')}>
          {feedback}
        </Alert>
      )}
      {errorMsg && (
        <Alert severity="error" onClose={() => setErrorMsg('')}>
          {errorMsg}
        </Alert>
      )}

      {/* Learning Gain Analytics Card */}
      <Card variant="outlined" sx={{ borderRadius: 3 }}>
        <CardContent>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            sx={{
              mb: 2,
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
            }}
          >
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                Analitik Learning Gain (Pre-Test vs Post-Test)
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Pantau peningkatan skor absolut, Hake&apos;s normalized gain, dan kelayakan
                sertifikat penyelesaian internal peserta.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<DownloadOutlinedIcon />}
                onClick={handleExportCsv}
                disabled={exporting}
              >
                {exporting ? 'Mengekspor...' : 'Export CSV'}
              </Button>
              <Button
                variant="contained"
                size="small"
                startIcon={<WorkspacePremiumOutlinedIcon />}
                disabled={selectedEnrollmentIds.length === 0}
                onClick={() => setIssueDialogOpen(true)}
              >
                Terbitkan Sertifikat ({selectedEnrollmentIds.length})
              </Button>
            </Stack>
          </Stack>

          {/* Filter Row */}
          <Grid container spacing={1.5} sx={{ mb: 2 }}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                size="small"
                label="Cari nama / username / email"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                select
                size="small"
                label="Kelas / Batch"
                value={classGroupId}
                onChange={(e) => setClassGroupId(e.target.value ? Number(e.target.value) : '')}
                fullWidth
              >
                <MenuItem value="">Semua Batch</MenuItem>
                {classGroups.map((cg) => (
                  <MenuItem key={cg.id} value={cg.id}>
                    {cg.code} — {cg.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                select
                size="small"
                label="Status Pelatihan"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as TrainingEnrollmentStatus | '')}
                fullWidth
              >
                <MenuItem value="">Semua Status</MenuItem>
                {TRAINING_ENROLLMENT_STATUS_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>

          {analyticsQuery.isLoading ? (
            <LoadingState message="Menghitung analitik Learning Gain..." />
          ) : analyticsQuery.isError ? (
            <ErrorState message={getApiErrorMessage(analyticsQuery.error)} />
          ) : analyticsQuery.data ? (
            <Stack spacing={2}>
              {/* KPI Grid */}
              <Grid container spacing={1.5}>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Box
                    sx={{ p: 1.75, borderRadius: 2.5, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      Rata-rata Pre → Post
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      {analyticsQuery.data.summary.average_pre_test_percentage !== null
                        ? `${analyticsQuery.data.summary.average_pre_test_percentage.toFixed(1)}%`
                        : '-'}{' '}
                      →{' '}
                      {analyticsQuery.data.summary.average_post_test_percentage !== null
                        ? `${analyticsQuery.data.summary.average_post_test_percentage.toFixed(1)}%`
                        : '-'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Box
                    sx={{ p: 1.75, borderRadius: 2.5, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      Rata-rata Learning Gain
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: 'success.main' }}>
                      {formatGainDelta(analyticsQuery.data.summary.average_absolute_gain)}
                    </Typography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Box
                    sx={{ p: 1.75, borderRadius: 2.5, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      Normalized Gain (Hake)
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      {analyticsQuery.data.summary.average_normalized_gain_percentage !== null
                        ? `${analyticsQuery.data.summary.average_normalized_gain_percentage.toFixed(1)}%`
                        : '-'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Box
                    sx={{ p: 1.75, borderRadius: 2.5, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      Ketuntasan / Sertifikat
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      {analyticsQuery.data.summary.pass_rate_percentage !== null
                        ? `${analyticsQuery.data.summary.pass_rate_percentage.toFixed(1)}%`
                        : '-'}{' '}
                      ({analyticsQuery.data.summary.certificates_issued_count} terbit)
                    </Typography>
                  </Box>
                </Grid>
              </Grid>

              {participantRows.length === 0 ? (
                <Alert severity="info">Belum ada peserta yang cocok dengan filter ini.</Alert>
              ) : (
                <TableContainer sx={{ overflowX: 'auto' }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell padding="checkbox" />
                        <TableCell sx={{ fontWeight: 700 }}>Peserta</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Pre-Test</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Post-Test</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Delta Gain</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Modul Wajib</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Sertifikat Internal</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {participantRows.map((row) => (
                        <TableRow key={row.enrollment_id} hover>
                          <TableCell padding="checkbox">
                            <Checkbox
                              disabled={Boolean(row.active_certificate_code)}
                              checked={selectedEnrollmentIds.includes(row.enrollment_id)}
                              onChange={() => toggleSelect(row.enrollment_id)}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                              {row.full_name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {row.username}
                              {row.class_group_name ? ` • ${row.class_group_name}` : ''}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={row.enrollment_status_label}
                              color={getEnrollmentStatusColor(row.enrollment_status)}
                            />
                          </TableCell>
                          <TableCell>
                            {row.pre_test_percentage !== null
                              ? `${row.pre_test_percentage.toFixed(1)}%`
                              : '-'}
                          </TableCell>
                          <TableCell>
                            {row.post_test_percentage !== null
                              ? `${row.post_test_percentage.toFixed(1)}%`
                              : '-'}
                          </TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>
                            {formatGainDelta(row.absolute_gain)}
                          </TableCell>
                          <TableCell>
                            {row.completed_required_modules}/{row.total_required_cbt_modules}
                          </TableCell>
                          <TableCell>
                            {row.active_certificate_code ? (
                              <Chip
                                size="small"
                                color="success"
                                label={row.active_certificate_code}
                              />
                            ) : row.certificate_eligible ? (
                              <Chip size="small" color="primary" variant="outlined" label="Layak" />
                            ) : (
                              <Tooltip title={row.ineligibility_reasons.join(' ')}>
                                <Chip size="small" variant="outlined" label="Belum Layak" />
                              </Tooltip>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Stack>
          ) : null}
        </CardContent>
      </Card>

      {/* Issued Certificates Table */}
      <Card variant="outlined" sx={{ borderRadius: 3 }}>
        <CardContent>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 0.5 }}>
            Daftar Sertifikat Internal Terbit (Non-Resmi)
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Setiap sertifikat dilengkapi kode verifikasi publik dan catatan kepatuhan Bagian 14.
          </Typography>

          {certsQuery.isLoading ? (
            <LoadingState message="Memuat daftar sertifikat internal..." />
          ) : certsQuery.isError ? (
            <Alert severity="error">Gagal memuat daftar sertifikat internal program ini.</Alert>
          ) : (certsQuery.data?.results.length ?? 0) === 0 ? (
            <Alert severity="info">
              Belum ada sertifikat internal yang diterbitkan untuk program ini.
            </Alert>
          ) : (
            <>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Kode Sertifikat</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Penerima</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Skor Post / Gain</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Tanggal Terbit</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>
                        Aksi
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(certsQuery.data?.results ?? []).map((cert) => (
                      <TableRow key={cert.id} hover>
                        <TableCell sx={{ fontWeight: 700 }}>{cert.certificate_code}</TableCell>
                        <TableCell>{cert.recipient_name}</TableCell>
                        <TableCell>
                          {cert.post_test_percentage !== null
                            ? `${Number(cert.post_test_percentage).toFixed(1)}%`
                            : '-'}{' '}
                          (
                          {formatGainDelta(
                            cert.learning_gain_delta !== null
                              ? Number(cert.learning_gain_delta)
                              : null,
                          )}
                          )
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={cert.status_label}
                            color={cert.status === 'ACTIVE' ? 'success' : 'error'}
                          />
                        </TableCell>
                        <TableCell>
                          {new Date(cert.issued_at).toLocaleDateString('id-ID')}
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="Pratinjau & Cetak Sertifikat">
                            <IconButton size="small" onClick={() => setPreviewCert(cert)}>
                              <VisibilityOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Salin link verifikasi publik">
                            <IconButton
                              size="small"
                              onClick={() => handleCopyVerifyUrl(cert.certificate_code)}
                            >
                              <ContentCopyOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          {cert.status === 'ACTIVE' && (
                            <Tooltip title="Cabut sertifikat (Revoke)">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleRevoke(cert.id)}
                              >
                                <BlockOutlinedIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <ServerTablePagination
                count={certsQuery.data?.count ?? 0}
                page={certPage}
                pageSize={certPageSize}
                onPageChange={setCertPage}
                onPageSizeChange={(size) => {
                  setCertPageSize(size);
                  setCertPage(1);
                }}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* Dialog Terbitkan Sertifikat */}
      <Dialog
        open={issueDialogOpen}
        onClose={() => setIssueDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          Terbitkan Sertifikat Internal ({selectedEnrollmentIds.length} Peserta)
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 0.5 }}>
            <Alert severity="info">
              Sertifikat yang diterbitkan berstatus{' '}
              <strong>Sertifikat Penyelesaian Internal (Non-Resmi)</strong> dan bukan sertifikasi
              profesi/pemerintah resmi.
            </Alert>
            <TextField
              label="Nama Penandatangan (Opsional)"
              value={signatoryName}
              onChange={(e) => setSignatoryName(e.target.value)}
              placeholder="Mis. Dr. Hendra Wijaya"
              fullWidth
            />
            <TextField
              label="Jabatan Penandatangan (Opsional)"
              value={signatoryTitle}
              onChange={(e) => setSignatoryTitle(e.target.value)}
              placeholder="Mis. Direktur Lembaga Pelatihan"
              fullWidth
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={forceIssue}
                  onChange={(e) => setForceIssue(e.target.checked)}
                />
              }
              label="Izinkan override kelayakan (khusus evaluasi non-CBT / kebijakan trainer; tercatat di AuditLog)"
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setIssueDialogOpen(false)} color="inherit">
            Batal
          </Button>
          <Button variant="contained" onClick={handleIssueCertificates} disabled={issuing}>
            {issuing ? 'Menerbitkan...' : 'Terbitkan Sertifikat Internal'}
          </Button>
        </DialogActions>
      </Dialog>

      <CertificatePreviewDialog
        certificate={previewCert}
        onClose={() => setPreviewCert(null)}
        onCopyLink={(url) => setFeedback(`Link verifikasi sertifikat disalin: ${url}`)}
      />
    </Stack>
  );
}
