import { useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Stack,
  Typography,
} from '@mui/material';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import { useMutation } from '@tanstack/react-query';

import { getApiErrorMessage } from '@/core/api/apiError';

import {
  downloadQuestionImportTemplate,
  importQuestionsFile,
  type BulkImportResult,
} from '../api/staffApi';

interface QuestionBulkImportDialogProps {
  open: boolean;
  canAutoPublish: boolean;
  onClose: () => void;
  onImported: (result: BulkImportResult) => void;
}

export default function QuestionBulkImportDialog({
  open,
  canAutoPublish,
  onClose,
  onImported,
}: QuestionBulkImportDialogProps) {
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importAutoPublish, setImportAutoPublish] = useState(false);
  const [importResult, setImportResult] = useState<BulkImportResult | null>(null);
  const [importError, setImportError] = useState('');
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);

  const bulkImportMutation = useMutation({
    mutationFn: ({
      file,
      auto_publish,
      dry_run,
    }: {
      file: File;
      auto_publish: boolean;
      dry_run: boolean;
    }) => importQuestionsFile(file, { auto_publish, dry_run }),
    onSuccess: (result) => {
      setImportResult(result);
      setImportError('');
      if (!result.dry_run && result.created_count > 0) {
        onImported(result);
      }
    },
    onError: (err) => {
      setImportError(
        getApiErrorMessage(err, 'Gagal memproses file import soal.') ?? 'Import gagal.',
      );
    },
  });

  const handleDownloadTemplate = async () => {
    setDownloadingTemplate(true);
    try {
      await downloadQuestionImportTemplate();
    } catch (err) {
      setImportError(
        getApiErrorMessage(err, 'Gagal mengunduh template CSV.') ?? 'Gagal unduh template.',
      );
    } finally {
      setDownloadingTemplate(false);
    }
  };

  const handleClose = () => {
    if (bulkImportMutation.isPending) return;
    setImportFile(null);
    setImportResult(null);
    setImportError('');
    setImportAutoPublish(false);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 800 }}>Import Massal Soal (CSV / Excel .xlsx)</DialogTitle>
      <DialogContent dividers>
        <Stack sx={{ gap: 2 }}>
          <Alert severity="info">
            Mendukung soal Pilihan Ganda, Pilihan Ganda Kompleks (`A,C`), TKP bobot 1–5
            (`score_a..score_e`), Numerik, Isian Singkat, Essay, serta rumus matematika KaTeX
            (`$...$`).
          </Alert>

          <Box>
            <Button
              variant="outlined"
              size="small"
              startIcon={<DownloadOutlinedIcon />}
              disabled={downloadingTemplate}
              onClick={() => void handleDownloadTemplate()}
            >
              {downloadingTemplate ? 'Mengunduh...' : 'Unduh Template CSV (Buka di Excel)'}
            </Button>
          </Box>

          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              border: '1px dashed #94a3b8',
              bgcolor: '#f8fafc',
            }}
          >
            <input
              type="file"
              accept=".csv,.xlsx"
              onChange={(event) => {
                const picked = event.target.files?.[0] ?? null;
                setImportFile(picked);
                setImportResult(null);
                setImportError('');
              }}
            />
            {importFile && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                File dipilih: <strong>{importFile.name}</strong> (
                {(importFile.size / 1024).toFixed(1)} KB)
              </Typography>
            )}
          </Box>

          {canAutoPublish && (
            <FormControlLabel
              control={
                <Checkbox
                  checked={importAutoPublish}
                  onChange={(event) => setImportAutoPublish(event.target.checked)}
                  disabled={bulkImportMutation.isPending}
                />
              }
              label="Langsung publikasikan (PUBLISHED) tanpa lewat draft"
            />
          )}

          {importError && <Alert severity="error">{importError}</Alert>}

          {importResult && (
            <Stack sx={{ gap: 1.25 }}>
              <Alert severity={importResult.failed_count > 0 ? 'warning' : 'success'}>
                {importResult.dry_run ? (
                  <>
                    Hasil cek format (Dry Run): <strong>{importResult.valid_rows}</strong> dari{' '}
                    <strong>{importResult.total_rows}</strong> baris siap diimpor (
                    <strong>{importResult.failed_count}</strong> error).
                  </>
                ) : (
                  <>
                    Import selesai: <strong>{importResult.created_count}</strong> soal dibuat
                    sebagai <strong>{importResult.workflow_status}</strong> (
                    <strong>{importResult.failed_count}</strong> gagal).
                  </>
                )}
              </Alert>

              {importResult.errors.length > 0 && (
                <Box
                  sx={{
                    maxHeight: 180,
                    overflowY: 'auto',
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: '#fef2f2',
                    border: '1px solid #fecaca',
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 800, color: '#991b1b' }}>
                    Detail Baris Bermasalah:
                  </Typography>
                  {importResult.errors.map((errItem, idx) => (
                    <Typography
                      key={idx}
                      variant="caption"
                      sx={{ display: 'block', color: '#7f1d1d' }}
                    >
                      • Baris {errItem.row}: {errItem.message}
                    </Typography>
                  ))}
                </Box>
              )}
            </Stack>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} disabled={bulkImportMutation.isPending}>
          Tutup
        </Button>
        <Button
          variant="outlined"
          disabled={!importFile || bulkImportMutation.isPending}
          onClick={() =>
            importFile &&
            bulkImportMutation.mutate({
              file: importFile,
              auto_publish: importAutoPublish,
              dry_run: true,
            })
          }
        >
          Cek Format (Dry Run)
        </Button>
        <Button
          variant="contained"
          disabled={!importFile || bulkImportMutation.isPending}
          onClick={() =>
            importFile &&
            bulkImportMutation.mutate({
              file: importFile,
              auto_publish: importAutoPublish,
              dry_run: false,
            })
          }
        >
          {bulkImportMutation.isPending ? 'Memproses...' : 'Import Sekarang'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
