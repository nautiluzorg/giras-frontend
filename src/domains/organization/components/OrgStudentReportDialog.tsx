import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  LinearProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import { getApiErrorMessage } from '@/core/api/apiError';

import { getOrgStudentReport } from '../api/organizationApi';
import type { OrgStudentReportResponse } from '../types/organization.types';

export function StudentReportBody({ report }: { report: OrgStudentReportResponse }) {
  const { overview, history, subject_diagnostics, topic_diagnostics } = report;

  return (
    <Stack sx={{ gap: 2.5 }}>
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 800, color: '#0b1c30' }}>
          {report.full_name || report.username}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          @{report.username}
          {report.member_code ? ` • NIS/ID: ${report.member_code}` : ''}
          {report.branch_name ? ` • Cabang: ${report.branch_name}` : ''}
        </Typography>
      </Box>

      <Grid container spacing={2}>
        {[
          { label: 'Total Ujian Selesai', value: String(overview.attempt_count) },
          { label: 'Rata-rata Skor', value: `${overview.avg_percentage.toFixed(1)}%` },
          { label: 'Skor Tertinggi', value: `${overview.highest_percentage.toFixed(1)}%` },
          {
            label: 'Memenuhi Ambang Batas',
            value:
              overview.pass_rate_percentage !== null
                ? `${overview.pass_rate_percentage.toFixed(1)}%`
                : '-',
          },
        ].map((kpi) => (
          <Grid key={kpi.label} size={{ xs: 6, sm: 3 }}>
            <Card elevation={0} sx={{ borderRadius: 2.5, border: '1px solid #e5eeff' }}>
              <CardContent sx={{ p: 1.75 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                  {kpi.label}
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 900, color: '#1d4ed8', mt: 0.25 }}>
                  {kpi.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {subject_diagnostics.length > 0 && (
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
            Penguasaan per Mata Pelajaran
          </Typography>
          <Stack sx={{ gap: 1 }}>
            {subject_diagnostics.map((sub) => (
              <Box
                key={sub.subject_id}
                sx={{ p: 1.5, borderRadius: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}
              >
                <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {sub.subject_name}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 800 }}>
                    {sub.percentage.toFixed(1)}% ({sub.correct_items}/{sub.total_items} benar)
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(100, sub.percentage)}
                  color={sub.percentage >= 70 ? 'success' : sub.percentage >= 50 ? 'warning' : 'error'}
                  sx={{ height: 6, borderRadius: 99 }}
                />
              </Box>
            ))}
          </Stack>
        </Box>
      )}

      {topic_diagnostics.length > 0 && (
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
            Prioritas Perbaikan Topik (Terurut dari Terlemah)
          </Typography>
          <Box sx={{ overflowX: 'auto', border: '1px solid #e5eeff', borderRadius: 2 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Topik</TableCell>
                  <TableCell>Mapel</TableCell>
                  <TableCell align="center">Benar / Soal</TableCell>
                  <TableCell align="right">Penguasaan</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {topic_diagnostics.slice(0, 8).map((topic) => (
                  <TableRow key={topic.topic_id}>
                    <TableCell sx={{ fontWeight: 600 }}>{topic.topic_name}</TableCell>
                    <TableCell>{topic.subject_name || '-'}</TableCell>
                    <TableCell align="center">
                      {topic.correct_items} / {topic.total_items}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      {topic.percentage.toFixed(1)}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Box>
      )}

      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
          Riwayat Ujian Institusi ({history.length})
        </Typography>
        {history.length === 0 ? (
          <Alert severity="info">Belum ada riwayat ujian selesai untuk siswa ini.</Alert>
        ) : (
          <Box sx={{ overflowX: 'auto', border: '1px solid #e5eeff', borderRadius: 2 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Ujian &amp; Sesi</TableCell>
                  <TableCell>Kelas</TableCell>
                  <TableCell>Skor</TableCell>
                  <TableCell>Status Ambang Batas</TableCell>
                  <TableCell>Selesai</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {history.map((att) => (
                  <TableRow key={att.attempt_id}>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {att.exam_title}
                      </Typography>
                      {att.session_code && (
                        <Typography variant="caption" color="text.secondary">
                          Sesi: {att.session_code}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>{att.class_group_name || '-'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>
                      {att.percentage ? `${Number(att.percentage).toFixed(1)}%` : '-'}{' '}
                      {att.total_score && att.max_score ? (
                        <Typography component="span" variant="caption" color="text.secondary">
                          ({Number(att.total_score)}/{Number(att.max_score)})
                        </Typography>
                      ) : null}
                    </TableCell>
                    <TableCell>
                      {att.is_passed === true ? (
                        <Chip size="small" color="success" label="Memenuhi Batas" />
                      ) : att.is_passed === false ? (
                        <Chip size="small" color="warning" label="Belum Memenuhi" />
                      ) : (
                        <Chip size="small" label={att.status} />
                      )}
                    </TableCell>
                    <TableCell>
                      {att.finished_at
                        ? new Date(att.finished_at).toLocaleString('id-ID')
                        : '-'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        )}
      </Box>
    </Stack>
  );
}

interface OrgStudentReportDialogProps {
  open: boolean;
  orgId: number;
  studentUserId: number | null;
  examId?: number | null;
  onClose: () => void;
}

export default function OrgStudentReportDialog({
  open,
  orgId,
  studentUserId,
  examId,
  onClose,
}: OrgStudentReportDialogProps) {
  const reportQuery = useQuery({
    queryKey: ['org-student-report', orgId, studentUserId, examId ?? 'all'],
    queryFn: () =>
      getOrgStudentReport(orgId, studentUserId as number, {
        exam_id: examId ?? undefined,
      }),
    enabled: open && Boolean(studentUserId),
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 800 }}>Rapor Progres Akademik Siswa</DialogTitle>
      <DialogContent dividers>
        {reportQuery.isLoading ? (
          <LoadingState message="Memuat rapor progres siswa..." />
        ) : reportQuery.isError || !reportQuery.data ? (
          <ErrorState
            message={
              getApiErrorMessage(reportQuery.error, 'Gagal memuat rapor siswa.') ?? 'Error'
            }
          />
        ) : (
          <StudentReportBody report={reportQuery.data} />
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>Tutup</Button>
      </DialogActions>
    </Dialog>
  );
}
