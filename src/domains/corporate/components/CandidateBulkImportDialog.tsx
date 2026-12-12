import { useState, type ChangeEvent } from 'react';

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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';

import { getApiErrorMessage } from '@/core/api/apiError';

import {
  bulkImportCandidatesCsv,
  downloadCandidateImportTemplate,
} from '../api/corporateApi';
import type { CandidateBulkImportResult } from '../types/corporate.types';

interface CandidateBulkImportDialogProps {
  open: boolean;
  orgId: number;
  requisitionId: number;
  requisitionCode: string;
  onClose: () => void;
  onImported: () => void;
}

export default function CandidateBulkImportDialog({
  open,
  orgId,
  requisitionId,
  requisitionCode,
  onClose,
  onImported,
}: CandidateBulkImportDialogProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dryRun, setDryRun] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<CandidateBulkImportResult | null>(null);

  const handleClose = () => {
    setSelectedFile(null);
    setDryRun(true);
    setError('');
    setResult(null);
    onClose();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);
    setError('');
    setResult(null);
  };

  const handleDownloadTemplate = async () => {
    setDownloading(true);
    setError('');
    try {
      await downloadCandidateImportTemplate(orgId, requisitionId, requisitionCode);
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Gagal mengunduh template CSV kandidat.') ??
          'Gagal mengunduh template CSV kandidat.',
      );
    } finally {
      setDownloading(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      setError('Pilih file CSV kandidat terlebih dahulu.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const importResult = await bulkImportCandidatesCsv(
        orgId,
        requisitionId,
        selectedFile,
        dryRun,
      );
      setResult(importResult);
      if (!dryRun && (importResult.created_count > 0 || importResult.updated_count > 0)) {
        onImported();
      }
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Gagal memproses import CSV kandidat.') ??
          'Gagal memproses import CSV kandidat.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ fontWeight: 800 }}>
        Import Kandidat Massal (CSV) &bull; {requisitionCode}
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <Alert severity="info">
            Kolom wajib: <strong>full_name, email</strong>. Kolom opsional:{' '}
            <strong>phone_number, candidate_code, source, notes</strong>. Kandidat dengan email yang
            sudah ada pada lowongan ini akan diperbarui otomatis.
          </Alert>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
            <Button
              variant="outlined"
              startIcon={<DownloadOutlinedIcon />}
              onClick={handleDownloadTemplate}
              disabled={downloading}
            >
              {downloading ? 'Mengunduh...' : 'Unduh Template CSV'}
            </Button>

            <Button
              variant="contained"
              component="label"
              startIcon={<UploadFileOutlinedIcon />}
            >
              {selectedFile ? selectedFile.name : 'Pilih File CSV'}
              <input type="file" hidden accept=".csv,text/csv" onChange={handleFileChange} />
            </Button>
          </Box>

          <FormControlLabel
            control={
              <Checkbox checked={dryRun} onChange={(e) => setDryRun(e.target.checked)} />
            }
            label="Mode Simulasi (Dry Run — validasi baris tanpa menyimpan ke database)"
          />

          {error && <Alert severity="error">{error}</Alert>}

          {result && (
            <Stack spacing={1.5}>
              <Alert severity={result.failed_count > 0 ? 'warning' : 'success'}>
                {result.dry_run ? '[Simulasi] ' : ''}
                Total baris: <strong>{result.total_rows}</strong> &bull; Valid:{' '}
                <strong>{result.valid_rows}</strong> &bull; Baru:{' '}
                <strong>{result.created_count}</strong> &bull; Diperbarui:{' '}
                <strong>{result.updated_count}</strong> &bull; Gagal:{' '}
                <strong>{result.failed_count}</strong>
              </Alert>

              {result.errors.length > 0 && (
                <Box sx={{ maxHeight: 220, overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: 2 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700, width: 90 }}>Baris</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Pesan Error</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {result.errors.map((item, idx) => (
                        <TableRow key={`${item.row}-${idx}`}>
                          <TableCell>{item.row}</TableCell>
                          <TableCell>{item.message}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              )}

              {result.dry_run && result.valid_rows > 0 && (
                <Typography variant="caption" color="text.secondary">
                  Hilangkan centang Mode Simulasi lalu klik Proses Import untuk menyimpan kandidat.
                </Typography>
              )}
            </Stack>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} color="inherit">
          Tutup
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={submitting || !selectedFile}
        >
          {submitting
            ? 'Memproses...'
            : dryRun
              ? 'Validasi CSV (Dry Run)'
              : 'Proses Import Kandidat'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
