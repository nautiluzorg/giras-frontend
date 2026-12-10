import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import LoadingState from '@/components/ui/LoadingState';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useDebouncedValue } from '@/core/hooks/useDebouncedValue';

import {
  listQuestionIssueReports,
  updateQuestionIssueReport,
  type QuestionIssueReport,
  type QuestionIssueReportStatus,
} from '../api/staffApi';

const REPORT_STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'Semua Status Laporan' },
  { value: 'OPEN', label: 'Open (Menunggu)' },
  { value: 'IN_REVIEW', label: 'In Review (Ditinjau)' },
  { value: 'RESOLVED', label: 'Resolved (Selesai)' },
  { value: 'DISMISSED', label: 'Dismissed (Ditolak)' },
];

const ISSUE_TYPE_FILTER_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'Semua Kategori Masalah' },
  { value: 'WRONG_KEY', label: 'Kunci Jawaban Bermasalah' },
  { value: 'TYPO', label: 'Typo / Salah Ketik' },
  { value: 'AMBIGUOUS', label: 'Soal / Opsi Ambigu' },
  { value: 'EXPLANATION_ERROR', label: 'Pembahasan Kurang Tepat' },
  { value: 'MEDIA_BROKEN', label: 'Gambar / Media Rusak' },
  { value: 'SOURCE_COPYRIGHT', label: 'Sumber / Hak Cipta' },
  { value: 'OTHER', label: 'Lainnya' },
];

function reportStatusColor(
  status: QuestionIssueReportStatus,
): 'default' | 'warning' | 'info' | 'success' {
  switch (status) {
    case 'OPEN':
      return 'warning';
    case 'IN_REVIEW':
      return 'info';
    case 'RESOLVED':
      return 'success';
    default:
      return 'default';
  }
}

interface QuestionIssueQueuePanelProps {
  canReview: boolean;
  onInspectVersion: (versionId: number) => void;
  onFeedback: (feedback: { severity: 'success' | 'error'; text: string }) => void;
}

export default function QuestionIssueQueuePanel({
  canReview,
  onInspectVersion,
  onFeedback,
}: QuestionIssueQueuePanelProps) {
  const queryClient = useQueryClient();

  const [reportStatusFilter, setReportStatusFilter] = useState('OPEN');
  const [issueTypeFilter, setIssueTypeFilter] = useState('');
  const [inActiveRevisionOnly, setInActiveRevisionOnly] = useState(false);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Resolution dialog state
  const [activeReport, setActiveReport] = useState<QuestionIssueReport | null>(null);
  const [nextStatus, setNextStatus] = useState<QuestionIssueReportStatus>('RESOLVED');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [retireVersion, setRetireVersion] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);

  const issuesQuery = useQuery({
    queryKey: [
      'staff-question-issues',
      reportStatusFilter,
      issueTypeFilter,
      inActiveRevisionOnly,
      debouncedSearch,
      page,
      pageSize,
    ],
    queryFn: () =>
      listQuestionIssueReports({
        report_status: reportStatusFilter || undefined,
        issue_type: issueTypeFilter || undefined,
        in_active_revision: inActiveRevisionOnly ? true : undefined,
        search: debouncedSearch || undefined,
        page,
        page_size: pageSize,
      }),
    placeholderData: keepPreviousData,
  });

  const resolveMutation = useMutation({
    mutationFn: (payload: {
      reportId: number;
      report_status: QuestionIssueReportStatus;
      resolution_notes: string;
      retire_version: boolean;
    }) =>
      updateQuestionIssueReport(payload.reportId, {
        report_status: payload.report_status,
        resolution_notes: payload.resolution_notes,
        retire_version: payload.retire_version,
      }),
    onSuccess: (res) => {
      setActiveReport(null);
      setDialogError(null);
      queryClient.invalidateQueries({ queryKey: ['staff-question-issues'] });
      queryClient.invalidateQueries({ queryKey: ['staff-question-issues-open-count'] });
      queryClient.invalidateQueries({ queryKey: ['staff-question-versions'] });
      queryClient.invalidateQueries({
        queryKey: ['staff-question-version-detail', res.report.question_version],
      });
      onFeedback({
        severity: 'success',
        text: res.version_retired
          ? `Laporan #${res.report.id} diperbarui (${res.report.report_status}) dan versi soal v${res.report.version_number} berhasil di-RETIRE.`
          : `Laporan #${res.report.id} berhasil diperbarui ke status ${res.report.report_status}.`,
      });
    },
    onError: (err) => {
      setDialogError(
        getApiErrorMessage(err, 'Gagal memperbarui laporan soal bermasalah.') ?? 'Gagal menyimpan.',
      );
    },
  });

  const rows = issuesQuery.data?.results ?? [];
  const totalCount = issuesQuery.data?.count ?? 0;

  const openResolveDialog = (report: QuestionIssueReport) => {
    setActiveReport(report);
    setNextStatus(report.report_status === 'OPEN' ? 'RESOLVED' : report.report_status);
    setResolutionNotes(report.resolution_notes || '');
    setRetireVersion(false);
    setDialogError(null);
  };

  return (
    <Box sx={{ mt: 2.5 }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={1.5}
        sx={{ alignItems: { xs: 'stretch', md: 'center' }, mb: 2.5, flexWrap: 'wrap' }}
      >
        <TextField
          select
          size="small"
          label="Status Laporan"
          value={reportStatusFilter}
          onChange={(e) => {
            setReportStatusFilter(e.target.value);
            setPage(1);
          }}
          sx={{ minWidth: 190 }}
        >
          {REPORT_STATUS_OPTIONS.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size="small"
          label="Kategori Masalah"
          value={issueTypeFilter}
          onChange={(e) => {
            setIssueTypeFilter(e.target.value);
            setPage(1);
          }}
          sx={{ minWidth: 210 }}
        >
          {ISSUE_TYPE_FILTER_OPTIONS.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          size="small"
          placeholder="Cari kode soal, deskripsi, pelapor..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          sx={{ flex: 1, minWidth: 220 }}
        />

        <FormControlLabel
          control={
            <Checkbox
              size="small"
              checked={inActiveRevisionOnly}
              onChange={(e) => {
                setInActiveRevisionOnly(e.target.checked);
                setPage(1);
              }}
            />
          }
          label={<Typography variant="body2">Hanya revisi aktif</Typography>}
        />
      </Stack>

      <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
        <Box sx={{ p: 2 }}>
          {issuesQuery.isLoading ? (
            <LoadingState message="Memuat antrean laporan soal bermasalah..." />
          ) : issuesQuery.isError ? (
            <Alert severity="error">Gagal memuat daftar laporan soal bermasalah.</Alert>
          ) : rows.length === 0 ? (
            <Alert severity="info">Tidak ada laporan soal bermasalah sesuai filter saat ini.</Alert>
          ) : (
            <Stack spacing={1.5}>
              {rows.map((report) => (
                <Card key={report.id} variant="outlined" sx={{ p: 2, borderRadius: 2.5 }}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 1, mb: 1 }}
                  >
                    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.75 }}>
                      <Chip
                        size="small"
                        icon={<FlagOutlinedIcon />}
                        label={`#${report.id} • ${report.question_code} (v${report.version_number})`}
                        sx={{ bgcolor: '#eff4ff', color: '#0037b0', fontWeight: 800 }}
                      />
                      <Chip
                        size="small"
                        color={reportStatusColor(report.report_status)}
                        label={report.report_status_label || report.report_status}
                      />
                      <Chip
                        size="small"
                        variant="outlined"
                        label={report.issue_type_label || report.issue_type}
                      />
                      <Chip
                        size="small"
                        variant="outlined"
                        color={report.version_workflow_status === 'RETIRED' ? 'error' : 'default'}
                        label={`Versi: ${report.version_workflow_status}`}
                      />
                    </Stack>

                    <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
                      <Button
                        size="small"
                        variant="outlined"
                        endIcon={<OpenInNewOutlinedIcon sx={{ fontSize: 15 }} />}
                        onClick={() => onInspectVersion(report.question_version)}
                      >
                        Lihat Soal
                      </Button>
                      {canReview && (
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => openResolveDialog(report)}
                        >
                          Tindak Lanjuti
                        </Button>
                      )}
                    </Stack>
                  </Stack>

                  <Typography variant="body2" sx={{ mb: 1, whiteSpace: 'pre-wrap' }}>
                    {report.description}
                  </Typography>

                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                    Dilaporkan oleh <strong>{report.reported_by_username || 'Peserta'}</strong> pada{' '}
                    {new Date(report.created_at).toLocaleString('id-ID')}
                    {report.attempt ? ` • Attempt #${report.attempt}` : ''}
                  </Typography>

                  {report.is_used_in_active_revision && report.active_revision_usages.length > 0 && (
                    <Alert
                      severity="warning"
                      icon={<WarningAmberOutlinedIcon fontSize="small" />}
                      sx={{ mt: 1.25, py: 0.5 }}
                    >
                      <Typography variant="caption" sx={{ fontWeight: 700, display: 'block' }}>
                        Versi soal ini sedang dipakai di {report.active_revision_usages.length} revisi ujian PUBLISHED:
                      </Typography>
                      <Typography variant="caption">
                        {report.active_revision_usages
                          .map((u) => `${u.exam_title} (Rev #${u.revision_number}, Soal #${u.question_order})`)
                          .join(' • ')}
                      </Typography>
                    </Alert>
                  )}

                  {report.resolution_notes && (
                    <Alert severity="info" sx={{ mt: 1.25, py: 0.5 }}>
                      <Typography variant="caption">
                        <strong>Catatan Resolusi ({report.resolved_by_username || 'Reviewer'}):</strong>{' '}
                        {report.resolution_notes}
                      </Typography>
                    </Alert>
                  )}
                </Card>
              ))}
            </Stack>
          )}
        </Box>

        {totalCount > 0 && (
          <ServerTablePagination
            count={totalCount}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(nextSize) => {
              setPageSize(nextSize);
              setPage(1);
            }}
            rowsPerPageOptions={[10, 20, 50]}
          />
        )}
      </Card>

      <Dialog
        open={Boolean(activeReport)}
        onClose={() => {
          if (!resolveMutation.isPending) {
            setActiveReport(null);
            setDialogError(null);
          }
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          Tindak Lanjuti Laporan #{activeReport?.id}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {activeReport && (
              <Alert severity="info">
                <strong>
                  {activeReport.question_code} (v{activeReport.version_number})
                </strong>{' '}
                — {activeReport.issue_type_label}: {activeReport.description}
              </Alert>
            )}

            {dialogError && <Alert severity="error">{dialogError}</Alert>}

            <TextField
              select
              size="small"
              label="Status Baru"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value as QuestionIssueReportStatus)}
              disabled={resolveMutation.isPending}
            >
              <MenuItem value="OPEN">OPEN (Menunggu)</MenuItem>
              <MenuItem value="IN_REVIEW">IN_REVIEW (Sedang Ditinjau)</MenuItem>
              <MenuItem value="RESOLVED">RESOLVED (Selesai Diperbaiki/Ditangani)</MenuItem>
              <MenuItem value="DISMISSED">DISMISSED (Tidak Valid / Ditolak)</MenuItem>
            </TextField>

            <TextField
              size="small"
              multiline
              minRows={3}
              label="Catatan Resolusi"
              placeholder="Catat hasil verifikasi, tindakan perbaikan, atau alasan penolakan laporan..."
              value={resolutionNotes}
              onChange={(e) => setResolutionNotes(e.target.value)}
              disabled={resolveMutation.isPending}
            />

            {activeReport && activeReport.version_workflow_status !== 'RETIRED' && (
              <Box>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={retireVersion}
                      onChange={(e) => setRetireVersion(e.target.checked)}
                      disabled={resolveMutation.isPending}
                      color="error"
                    />
                  }
                  label={
                    <Typography variant="body2" sx={{ fontWeight: 700, color: 'error.main' }}>
                      Retire versi soal v{activeReport.version_number} sekaligus
                    </Typography>
                  }
                />
                {retireVersion && activeReport.is_used_in_active_revision && (
                  <Alert severity="warning" sx={{ mt: 1 }}>
                    Versi soal ini masih dipakai pada revisi ujian PUBLISHED. Proses retire akan
                    mencegah soal terpilih di revisi mendatang, sedangkan snapshot revisi berjalan
                    tetap immutable — buat revisi pengganti bila diperlukan.
                  </Alert>
                )}
              </Box>
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setActiveReport(null);
              setDialogError(null);
            }}
            disabled={resolveMutation.isPending}
          >
            Batal
          </Button>
          <Button
            variant="contained"
            color={retireVersion ? 'error' : 'primary'}
            disabled={!activeReport || resolveMutation.isPending}
            onClick={() => {
              if (!activeReport) return;
              setDialogError(null);
              resolveMutation.mutate({
                reportId: activeReport.id,
                report_status: nextStatus,
                resolution_notes: resolutionNotes.trim(),
                retire_version: retireVersion,
              });
            }}
          >
            {resolveMutation.isPending ? 'Menyimpan...' : 'Simpan Keputusan'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
