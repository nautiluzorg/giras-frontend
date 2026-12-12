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
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import GppMaybeOutlinedIcon from '@mui/icons-material/GppMaybeOutlined';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useDebouncedValue } from '@/core/hooks/useDebouncedValue';

import {
  createRequisitionCompetencyTarget,
  deleteRequisitionCompetencyTarget,
  exportRequisitionHRReportCsv,
  getRequisitionHRReport,
  listMasterCompetencies,
  listRequisitionCompetencyTargets,
} from '../api/corporateApi';
import {
  CANDIDATE_STATUS_OPTIONS,
  FIT_BAND_OPTIONS,
  getCandidateStatusColor,
  getFitBandColor,
  type CandidateStatus,
  type CompetencyFitBand,
  type JobRequisitionRecord,
} from '../types/corporate.types';

interface RequisitionHRReportTabProps {
  orgId: number;
  requisition: JobRequisitionRecord;
}

export default function RequisitionHRReportTab({
  orgId,
  requisition,
}: RequisitionHRReportTabProps) {
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState<CandidateStatus | ''>('');
  const [fitBandFilter, setFitBandFilter] = useState<CompetencyFitBand | ''>('');
  const [sortBy, setSortBy] = useState<
    'competency_fit_score' | 'average_cbt_percentage' | 'applied_at' | 'full_name'
  >('competency_fit_score');
  const [searchText, setSearchText] = useState('');
  const debouncedSearch = useDebouncedValue(searchText, 300);

  const [exporting, setExporting] = useState(false);
  const [actionError, setActionError] = useState('');

  // Competency Target Dialog
  const [targetDialogOpen, setTargetDialogOpen] = useState(false);
  const [selectedCompId, setSelectedCompId] = useState<number | ''>('');
  const [targetPct, setTargetPct] = useState('75');
  const [weight, setWeight] = useState('1.0');
  const [isMandatory, setIsMandatory] = useState(true);
  const [targetNotes, setTargetNotes] = useState('');
  const [savingTarget, setSavingTarget] = useState(false);

  const targetsQuery = useQuery({
    queryKey: ['corporate', orgId, 'req', requisition.id, 'competencies'],
    queryFn: () => listRequisitionCompetencyTargets(orgId, requisition.id),
  });

  const masterCompsQuery = useQuery({
    queryKey: ['master', 'competencies'],
    queryFn: listMasterCompetencies,
    staleTime: 5 * 60 * 1000,
  });

  const reportFilters = {
    status: statusFilter || undefined,
    fit_band: fitBandFilter || undefined,
    search: debouncedSearch || undefined,
    sort_by: sortBy,
  };

  const reportQuery = useQuery({
    queryKey: ['corporate', orgId, 'req', requisition.id, 'hr-report', reportFilters],
    queryFn: () => getRequisitionHRReport(orgId, requisition.id, reportFilters),
  });

  const refreshAll = () => {
    void queryClient.invalidateQueries({
      queryKey: ['corporate', orgId, 'req', requisition.id, 'competencies'],
    });
    void queryClient.invalidateQueries({
      queryKey: ['corporate', orgId, 'req', requisition.id, 'hr-report'],
    });
    void queryClient.invalidateQueries({ queryKey: ['corporate', orgId, 'requisitions'] });
  };

  const handleAddTarget = async () => {
    if (!selectedCompId) {
      setActionError('Pilih kompetensi terlebih dahulu.');
      return;
    }
    setSavingTarget(true);
    setActionError('');
    try {
      await createRequisitionCompetencyTarget(orgId, requisition.id, {
        competency: Number(selectedCompId),
        target_percentage: Number(targetPct),
        weight: Number(weight),
        is_mandatory: isMandatory,
        notes: targetNotes.trim(),
      });
      setTargetDialogOpen(false);
      setSelectedCompId('');
      setTargetNotes('');
      refreshAll();
    } catch (err) {
      setActionError(
        getApiErrorMessage(err, 'Gagal menambahkan target kompetensi.') ??
          'Gagal menambahkan target kompetensi.',
      );
    } finally {
      setSavingTarget(false);
    }
  };

  const handleDeleteTarget = async (targetId: number) => {
    setActionError('');
    try {
      await deleteRequisitionCompetencyTarget(orgId, requisition.id, targetId);
      refreshAll();
    } catch (err) {
      setActionError(
        getApiErrorMessage(err, 'Gagal menghapus target kompetensi.') ??
          'Gagal menghapus target kompetensi.',
      );
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    setActionError('');
    try {
      await exportRequisitionHRReportCsv(orgId, requisition.id, requisition.code, reportFilters);
    } catch (err) {
      setActionError(
        getApiErrorMessage(err, 'Gagal mengunduh CSV laporan HR.') ??
          'Gagal mengunduh CSV laporan HR.',
      );
    } finally {
      setExporting(false);
    }
  };

  const existingCompIds = new Set((targetsQuery.data ?? []).map((t) => t.competency));
  const availableComps = (masterCompsQuery.data ?? []).filter((c) => !existingCompIds.has(c.id));

  return (
    <Stack spacing={3}>
      {actionError && (
        <Alert severity="error" onClose={() => setActionError('')}>
          {actionError}
        </Alert>
      )}

      {/* Competency Framework Card */}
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
                Competency Framework Jabatan
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tetapkan ambang target (%) dan bobot kompetensi untuk menghitung{' '}
                <strong>Competency Fit Score</strong> indikatif kandidat.
              </Typography>
            </Box>
            <Button
              variant="contained"
              size="small"
              startIcon={<AddOutlinedIcon />}
              onClick={() => setTargetDialogOpen(true)}
            >
              Tambah Target Kompetensi
            </Button>
          </Stack>

          {targetsQuery.isLoading ? (
            <LoadingState message="Memuat target kompetensi..." />
          ) : targetsQuery.isError ? (
            <ErrorState message={getApiErrorMessage(targetsQuery.error)} />
          ) : (targetsQuery.data?.length ?? 0) === 0 ? (
            <Alert severity="info">
              Belum ada target kompetensi berbobot pada lowongan ini. Tambahkan kompetensi agar
              matriks <strong>Competency Fit Score</strong> aktif.
            </Alert>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Kompetensi</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Target (%)</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Bobot</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Sifat</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Catatan</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      Aksi
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(targetsQuery.data ?? []).map((target) => (
                    <TableRow key={target.id}>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {target.competency_name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {target.competency_code}
                        </Typography>
                      </TableCell>
                      <TableCell>{target.target_percentage}%</TableCell>
                      <TableCell>{target.weight}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={target.is_mandatory ? 'Wajib (Mandatory)' : 'Pendukung'}
                          color={target.is_mandatory ? 'primary' : 'default'}
                          variant={target.is_mandatory ? 'filled' : 'outlined'}
                        />
                      </TableCell>
                      <TableCell>{target.notes || '-'}</TableCell>
                      <TableCell align="right">
                        <Tooltip title="Hapus target kompetensi">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDeleteTarget(target.id)}
                          >
                            <DeleteOutlineOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* HR Report & Matrix */}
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
                Laporan Perbandingan Kandidat &amp; Matriks Kompetensi
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Rekap skor seluruh tahapan CBT, status tahapan non-CBT, dan kecocokan kompetensi.
              </Typography>
            </Box>
            <Button
              variant="outlined"
              startIcon={<DownloadOutlinedIcon />}
              onClick={handleExportCsv}
              disabled={exporting}
            >
              {exporting ? 'Mengekspor...' : 'Export CSV Rekap HR'}
            </Button>
          </Stack>

          {/* Filter Toolbar */}
          <Grid container spacing={1.5} sx={{ mb: 2 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                size="small"
                label="Cari kandidat"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                size="small"
                label="Status Pipeline"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as CandidateStatus | '')}
                fullWidth
              >
                <MenuItem value="">Semua Status</MenuItem>
                {CANDIDATE_STATUS_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                size="small"
                label="Indikasi Fit"
                value={fitBandFilter}
                onChange={(e) => setFitBandFilter(e.target.value as CompetencyFitBand | '')}
                fullWidth
              >
                <MenuItem value="">Semua Indikasi</MenuItem>
                {FIT_BAND_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                size="small"
                label="Urutkan"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as
                      | 'competency_fit_score'
                      | 'average_cbt_percentage'
                      | 'applied_at'
                      | 'full_name',
                  )
                }
                fullWidth
              >
                <MenuItem value="competency_fit_score">Competency Fit Score</MenuItem>
                <MenuItem value="average_cbt_percentage">Rata-rata CBT (%)</MenuItem>
                <MenuItem value="applied_at">Tanggal Melamar Terbaru</MenuItem>
                <MenuItem value="full_name">Nama Kandidat (A-Z)</MenuItem>
              </TextField>
            </Grid>
          </Grid>

          {reportQuery.isLoading ? (
            <LoadingState message="Menyusun laporan perbandingan HR..." />
          ) : reportQuery.isError ? (
            <ErrorState message={getApiErrorMessage(reportQuery.error)} />
          ) : reportQuery.data ? (
            <Stack spacing={2}>
              {/* Governance Disclaimer (Bagian 11 & 14) */}
              <Alert severity="warning" icon={<GppMaybeOutlinedIcon />}>
                <strong>Catatan Tata Kelola (Human-in-the-Loop):</strong>{' '}
                {reportQuery.data.governance_disclaimer}
              </Alert>

              {/* KPI Strip */}
              <Grid container spacing={1.5}>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Box sx={{ p: 1.75, borderRadius: 2.5, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <Typography variant="caption" color="text.secondary">
                      Total Kandidat
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      {reportQuery.data.summary.total_candidates}
                    </Typography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Box sx={{ p: 1.75, borderRadius: 2.5, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <Typography variant="caption" color="text.secondary">
                      Selesai CBT
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      {reportQuery.data.summary.completed_any_cbt_count}
                    </Typography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Box sx={{ p: 1.75, borderRadius: 2.5, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <Typography variant="caption" color="text.secondary">
                      Rata-rata CBT
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      {reportQuery.data.summary.average_cbt_percentage !== null
                        ? `${reportQuery.data.summary.average_cbt_percentage.toFixed(1)}%`
                        : '-'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 6, md: 3 }}>
                  <Box sx={{ p: 1.75, borderRadius: 2.5, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <Typography variant="caption" color="text.secondary">
                      Rata-rata Fit Score
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      {reportQuery.data.summary.average_competency_fit_score !== null
                        ? `${reportQuery.data.summary.average_competency_fit_score.toFixed(1)}%`
                        : '-'}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>

              {/* Matrix Table */}
              {reportQuery.data.candidates.length === 0 ? (
                <Alert severity="info">
                  Tidak ada kandidat yang cocok dengan filter laporan saat ini.
                </Alert>
              ) : (
                <TableContainer sx={{ overflowX: 'auto' }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>#</TableCell>
                        <TableCell sx={{ fontWeight: 700, minWidth: 180 }}>Kandidat</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Pipeline</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Rata-rata CBT</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Fit Score</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Indikasi Fit</TableCell>
                        {reportQuery.data.stages.map((st) => (
                          <TableCell key={st.stage_id} sx={{ fontWeight: 700, minWidth: 130 }}>
                            T{st.stage_order}: {st.name}
                          </TableCell>
                        ))}
                        {reportQuery.data.competency_targets.map((ct) => (
                          <TableCell key={ct.competency_id} sx={{ fontWeight: 700, minWidth: 120 }}>
                            {ct.competency_code} (≥{ct.target_percentage}%)
                          </TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {reportQuery.data.candidates.map((cand) => {
                        const stageById = new Map(cand.stage_results.map((sr) => [sr.stage_id, sr]));
                        const compById = new Map(
                          cand.competency_scores.map((cs) => [cs.competency_id, cs]),
                        );
                        return (
                          <TableRow key={cand.application_id} hover>
                            <TableCell sx={{ fontWeight: 700 }}>{cand.indicative_rank}</TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                {cand.full_name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {cand.email}
                                {cand.candidate_code ? ` • ${cand.candidate_code}` : ''}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                size="small"
                                label={cand.status_label}
                                color={getCandidateStatusColor(cand.status)}
                              />
                            </TableCell>
                            <TableCell>
                              {cand.average_cbt_percentage !== null
                                ? `${cand.average_cbt_percentage.toFixed(1)}%`
                                : '-'}
                            </TableCell>
                            <TableCell sx={{ fontWeight: 700 }}>
                              {cand.competency_fit_score !== null
                                ? `${cand.competency_fit_score.toFixed(1)}%`
                                : '-'}
                            </TableCell>
                            <TableCell>
                              <Chip
                                size="small"
                                label={cand.fit_band_label}
                                color={getFitBandColor(cand.fit_band)}
                              />
                            </TableCell>
                            {reportQuery.data.stages.map((st) => {
                              const sr = stageById.get(st.stage_id);
                              if (!sr) return <TableCell key={st.stage_id}>-</TableCell>;
                              if (sr.is_non_cbt) {
                                return (
                                  <TableCell key={st.stage_id}>
                                    <Chip size="small" variant="outlined" label="Non-CBT (HR)" />
                                  </TableCell>
                                );
                              }
                              return (
                                <TableCell key={st.stage_id}>
                                  {sr.percentage !== null ? (
                                    <Chip
                                      size="small"
                                      label={`${sr.percentage.toFixed(1)}%`}
                                      color={
                                        sr.meets_stage_threshold === true
                                          ? 'success'
                                          : sr.meets_stage_threshold === false
                                            ? 'error'
                                            : 'default'
                                      }
                                      variant="outlined"
                                    />
                                  ) : (
                                    <Typography variant="caption" color="text.secondary">
                                      {sr.invitation_status ?? 'Belum diundang'}
                                    </Typography>
                                  )}
                                </TableCell>
                              );
                            })}
                            {reportQuery.data.competency_targets.map((ct) => {
                              const cs = compById.get(ct.competency_id);
                              return (
                                <TableCell key={ct.competency_id}>
                                  {cs && cs.achieved_percentage !== null ? (
                                    <Typography
                                      variant="body2"
                                      sx={{
                                        fontWeight: 700,
                                        color: cs.meets_target ? 'success.main' : 'warning.main',
                                      }}
                                    >
                                      {cs.achieved_percentage.toFixed(1)}%
                                    </Typography>
                                  ) : (
                                    '-'
                                  )}
                                </TableCell>
                              );
                            })}
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Stack>
          ) : null}
        </CardContent>
      </Card>

      {/* Dialog Tambah Target Kompetensi */}
      <Dialog
        open={targetDialogOpen}
        onClose={() => setTargetDialogOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Tambah Target Kompetensi</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ mt: 0.5 }}>
            <TextField
              select
              label="Kompetensi Master"
              value={selectedCompId}
              onChange={(e) => setSelectedCompId(Number(e.target.value))}
              fullWidth
              required
            >
              {availableComps.length === 0 ? (
                <MenuItem value="" disabled>
                  Tidak ada kompetensi master tersisa
                </MenuItem>
              ) : (
                availableComps.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.code} — {c.name}
                  </MenuItem>
                ))
              )}
            </TextField>

            <Stack direction="row" spacing={1.5}>
              <TextField
                label="Target (%)"
                type="number"
                value={targetPct}
                onChange={(e) => setTargetPct(e.target.value)}
                fullWidth
                slotProps={{ htmlInput: { min: 0, max: 100, step: 1 } }}
              />
              <TextField
                label="Bobot"
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                fullWidth
                slotProps={{ htmlInput: { min: 0.1, step: 0.5 } }}
              />
            </Stack>

            <FormControlLabel
              control={
                <Checkbox
                  checked={isMandatory}
                  onChange={(e) => setIsMandatory(e.target.checked)}
                />
              }
              label="Kompetensi Wajib (Mandatory)"
            />

            <TextField
              label="Catatan (Opsional)"
              value={targetNotes}
              onChange={(e) => setTargetNotes(e.target.value)}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setTargetDialogOpen(false)} color="inherit">
            Batal
          </Button>
          <Button
            variant="contained"
            onClick={handleAddTarget}
            disabled={savingTarget || !selectedCompId}
          >
            {savingTarget ? 'Menyimpan...' : 'Simpan Target'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
