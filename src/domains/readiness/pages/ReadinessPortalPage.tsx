import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  FormControlLabel,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import FitnessCenterOutlinedIcon from '@mui/icons-material/FitnessCenterOutlined';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import ConfirmDialog from '@/components/ui/ConfirmDialog';
import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import { getApiErrorMessage } from '@/core/api/apiError';

import {
  createReadinessEntry,
  deleteReadinessEntry,
  getReadinessTrackSummary,
  listReadinessTracks,
} from '../api/readinessApi';
import type { ReadinessMetricSummary } from '../types/readiness.types';

export default function ReadinessPortalPage() {
  const queryClient = useQueryClient();
  const [selectedTrackId, setSelectedTrackId] = useState<number | null>(null);
  const [deleteEntryId, setDeleteEntryId] = useState<number | null>(null);
  const [numericInputs, setNumericInputs] = useState<Record<number, string>>({});
  const [periodInputs, setPeriodInputs] = useState<Record<number, string>>({});
  const [noteInputs, setNoteInputs] = useState<Record<number, string>>({});
  const [feedback, setFeedback] = useState<{ severity: 'success' | 'error'; text: string } | null>(
    null,
  );

  const tracksQuery = useQuery({
    queryKey: ['readiness-tracks'],
    queryFn: listReadinessTracks,
  });

  const tracks = tracksQuery.data?.results ?? [];
  const activeTrackId = selectedTrackId ?? tracks[0]?.id ?? null;

  const summaryQuery = useQuery({
    queryKey: ['readiness-track-summary', activeTrackId],
    queryFn: () => getReadinessTrackSummary(activeTrackId!),
    enabled: Boolean(activeTrackId),
  });

  const createEntryMutation = useMutation({
    mutationFn: createReadinessEntry,
    onSuccess: () => {
      setFeedback({ severity: 'success', text: 'Catatan progres kesiapan berhasil disimpan.' });
      if (activeTrackId) {
        queryClient.invalidateQueries({ queryKey: ['readiness-track-summary', activeTrackId] });
      }
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal menyimpan catatan progres.') ?? 'Gagal menyimpan.',
      });
    },
  });

  const deleteEntryMutation = useMutation({
    mutationFn: deleteReadinessEntry,
    onSuccess: () => {
      setFeedback({ severity: 'success', text: 'Entri progres dihapus.' });
      if (activeTrackId) {
        queryClient.invalidateQueries({ queryKey: ['readiness-track-summary', activeTrackId] });
      }
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal menghapus entri.') ?? 'Gagal menghapus.',
      });
    },
  });

  const handleSaveNumeric = (metric: ReadinessMetricSummary) => {
    const raw = (numericInputs[metric.metric_id] ?? '').trim();
    if (!raw) {
      setFeedback({ severity: 'error', text: `Masukkan nilai untuk "${metric.name}".` });
      return;
    }
    createEntryMutation.mutate(
      {
        metric: metric.metric_id,
        numeric_value: raw,
        period_label: (periodInputs[metric.metric_id] ?? '').trim(),
        notes: (noteInputs[metric.metric_id] ?? '').trim(),
      },
      {
        onSuccess: () => {
          setNumericInputs((prev) => ({ ...prev, [metric.metric_id]: '' }));
          setNoteInputs((prev) => ({ ...prev, [metric.metric_id]: '' }));
        },
      },
    );
  };

  const handleToggleChecklist = (metric: ReadinessMetricSummary, checked: boolean) => {
    createEntryMutation.mutate({
      metric: metric.metric_id,
      is_completed: checked,
      notes: checked ? 'Ditandai selesai' : 'Ditandai belum selesai',
    });
  };

  if (tracksQuery.isLoading) {
    return <LoadingState message="Memuat modul persiapan non-CBT..." />;
  }

  if (tracksQuery.isError) {
    return (
      <ErrorState
        message={
          getApiErrorMessage(tracksQuery.error, 'Gagal memuat daftar modul persiapan.') ??
          'Gagal memuat data.'
        }
      />
    );
  }

  const summary = summaryQuery.data;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <PageHeader
        title="Tracker Kesiapan Non-CBT"
        description="Logbook latihan kesamaptaan (TNI/POLRI/Kedinasan), checklist berkas & wawancara, serta pemetaan nilai rapor SNBP secara mandiri."
      />

      <Alert severity="info" sx={{ borderRadius: 2 }}>
        <strong>Modul Pendukung Non-CBT:</strong> Fitur ini adalah alat bantu pencatatan mandiri
        dan perencanaan persiapan — bukan pengganti tes fisik/kesehatan resmi dan bukan simulasi CBT
        untuk SNBP.
      </Alert>

      {feedback && (
        <Alert severity={feedback.severity} onClose={() => setFeedback(null)}>
          {feedback.text}
        </Alert>
      )}

      {tracks.length === 0 ? (
        <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
          <FitnessCenterOutlinedIcon sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Belum Ada Track Kesiapan Aktif
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Admin platform dapat menambahkan track kesamaptaan, checklist wawancara, atau pemetaan
            rapor SNBP melalui konfigurasi master.
          </Typography>
        </Paper>
      ) : (
        <>
          <Paper sx={{ borderRadius: 3, px: 1 }}>
            <Tabs
              value={activeTrackId ?? false}
              onChange={(_e, val: number) => setSelectedTrackId(val)}
              variant="scrollable"
              scrollButtons="auto"
            >
              {tracks.map((t) => (
                <Tab key={t.id} value={t.id} label={t.title} sx={{ fontWeight: 700 }} />
              ))}
            </Tabs>
          </Paper>

          {summaryQuery.isLoading ? (
            <LoadingState message="Memuat ringkasan progres..." />
          ) : summaryQuery.isError ? (
            <Alert severity="error" sx={{ borderRadius: 2 }}>
              Gagal memuat ringkasan progres tracker ini. Silakan muat ulang halaman.
            </Alert>
          ) : summary ? (
            <Stack spacing={2.5}>
              <Alert severity="warning" variant="outlined" sx={{ borderRadius: 2 }}>
                {summary.effective_disclaimer}
              </Alert>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
                  gap: 2,
                }}
              >
                <Card sx={{ p: 2.5, borderRadius: 3 }}>
                  <Typography variant="caption" color="text.secondary">
                    Kelengkapan Checklist
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 900, color: '#0037b0', mt: 0.5 }}>
                    {summary.checklist_pct != null ? `${summary.checklist_pct}%` : '-'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {summary.checklist_completed} / {summary.checklist_total} item selesai
                  </Typography>
                </Card>

                <Card sx={{ p: 2.5, borderRadius: 3 }}>
                  <Typography variant="caption" color="text.secondary">
                    Metrik Mencapai Target
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 900, color: '#15803d', mt: 0.5 }}>
                    {summary.numeric_on_target} / {summary.numeric_total}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Berdasarkan catatan terakhir
                  </Typography>
                </Card>

                <Card sx={{ p: 2.5, borderRadius: 3 }}>
                  <Typography variant="caption" color="text.secondary">
                    Rata-Rata Nilai Rapor (SNBP)
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 900, color: '#9a4200', mt: 0.5 }}>
                    {summary.grade_avg_mean != null ? summary.grade_avg_mean.toFixed(2) : '-'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Skala 0–100 (pemetaan mandiri)
                  </Typography>
                </Card>
              </Box>

              <Stack spacing={2}>
                {summary.metrics.map((metric) => (
                  <Card key={metric.metric_id} sx={{ p: 2.5, borderRadius: 3 }}>
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      spacing={1}
                      sx={{
                        justifyContent: 'space-between',
                        alignItems: { xs: 'flex-start', sm: 'center' },
                        mb: 1,
                      }}
                    >
                      <Box>
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.75 }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                            {metric.name}
                          </Typography>
                          <Chip
                            size="small"
                            variant="outlined"
                            label={
                              (
                                {
                                  NUMERIC: 'Angka / Target',
                                  CHECKLIST: 'Daftar Periksa',
                                  GRADE_AVG: 'Rata-rata Nilai',
                                } as Record<string, string>
                              )[metric.metric_type] ?? metric.metric_type
                            }
                          />
                          {metric.target_value && (
                            <Chip
                              size="small"
                              color="primary"
                              variant="outlined"
                              label={`Target: ${metric.target_value} ${metric.unit}`.trim()}
                            />
                          )}
                        </Stack>
                        {metric.guidance && (
                          <Typography variant="caption" color="text.secondary">
                            {metric.guidance}
                          </Typography>
                        )}
                      </Box>

                      {metric.metric_type === 'CHECKLIST' ? (
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={metric.is_completed === true}
                              disabled={createEntryMutation.isPending}
                              onChange={(e) => handleToggleChecklist(metric, e.target.checked)}
                            />
                          }
                          label={metric.is_completed ? 'Sudah Selesai' : 'Belum Selesai'}
                        />
                      ) : (
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                          {metric.latest_value && (
                            <Chip
                              size="small"
                              color="success"
                              icon={<CheckCircleOutlinedIcon />}
                              label={`Terakhir: ${metric.latest_value} ${metric.unit}`.trim()}
                            />
                          )}
                          {metric.delta_from_first && Number(metric.delta_from_first) !== 0 && (
                            <Chip
                              size="small"
                              variant="outlined"
                              label={`Delta: ${Number(metric.delta_from_first) > 0 ? '+' : ''}${metric.delta_from_first}`}
                            />
                          )}
                        </Stack>
                      )}
                    </Stack>

                    {metric.target_progress_pct != null && (
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(100, metric.target_progress_pct)}
                        sx={{ my: 1.25, height: 8, borderRadius: 99 }}
                      />
                    )}

                    {metric.metric_type !== 'CHECKLIST' && (
                      <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        spacing={1}
                        sx={{ mt: 1.5, alignItems: { sm: 'center' } }}
                      >
                        <TextField
                          size="small"
                          type="number"
                          label={`Nilai (${metric.unit || 'angka'})`}
                          value={numericInputs[metric.metric_id] ?? ''}
                          onChange={(e) =>
                            setNumericInputs((prev) => ({
                              ...prev,
                              [metric.metric_id]: e.target.value,
                            }))
                          }
                          sx={{ width: { xs: '100%', sm: 160 } }}
                        />
                        <TextField
                          size="small"
                          label="Periode (opsional)"
                          placeholder="mis. Semester 1 / Minggu 3"
                          value={periodInputs[metric.metric_id] ?? ''}
                          onChange={(e) =>
                            setPeriodInputs((prev) => ({
                              ...prev,
                              [metric.metric_id]: e.target.value,
                            }))
                          }
                          sx={{ width: { xs: '100%', sm: 190 } }}
                        />
                        <TextField
                          size="small"
                          fullWidth
                          label="Catatan (opsional)"
                          value={noteInputs[metric.metric_id] ?? ''}
                          onChange={(e) =>
                            setNoteInputs((prev) => ({
                              ...prev,
                              [metric.metric_id]: e.target.value,
                            }))
                          }
                        />
                        <Button
                          variant="contained"
                          size="small"
                          disabled={createEntryMutation.isPending}
                          onClick={() => handleSaveNumeric(metric)}
                          sx={{ flexShrink: 0 }}
                        >
                          Catat
                        </Button>
                      </Stack>
                    )}

                    {metric.history.length > 0 && (
                      <Stack direction="row" spacing={0.75} sx={{ mt: 1.5, flexWrap: 'wrap', gap: 0.75 }}>
                        {metric.history.map((h) => (
                          <Paper
                            key={h.id}
                            variant="outlined"
                            sx={{
                              px: 1,
                              py: 0.25,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 0.5,
                              borderRadius: 1.5,
                              bgcolor: '#f8fafc',
                            }}
                          >
                            <Typography variant="caption">
                              {h.period_label ? `${h.period_label} • ` : ''}
                              {h.recorded_date}:{' '}
                              <strong>
                                {metric.metric_type === 'CHECKLIST'
                                  ? h.is_completed
                                    ? 'Selesai'
                                    : 'Belum'
                                  : `${h.numeric_value ?? '-'} ${metric.unit}`.trim()}
                              </strong>
                            </Typography>
                            <IconButton
                              size="small"
                              aria-label="Hapus catatan"
                              onClick={() => setDeleteEntryId(h.id)}
                            >
                              <DeleteOutlinedIcon sx={{ fontSize: 14 }} />
                            </IconButton>
                          </Paper>
                        ))}
                      </Stack>
                    )}
                  </Card>
                ))}
              </Stack>
            </Stack>
          ) : null}
        </>
      )}

      <ConfirmDialog
        open={deleteEntryId !== null}
        title="Hapus Catatan Progres?"
        description="Catatan progres yang dihapus tidak dapat dikembalikan."
        confirmLabel="Hapus"
        loading={deleteEntryMutation.isPending}
        onClose={() => setDeleteEntryId(null)}
        onConfirm={() => {
          if (deleteEntryId !== null) {
            deleteEntryMutation.mutate(deleteEntryId, {
              onSettled: () => setDeleteEntryId(null),
            });
          }
        }}
      />
    </Box>
  );
}
