import { useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import { useMutation } from '@tanstack/react-query';

import { getApiErrorMessage } from '@/core/api/apiError';

import {
  bulkImportOrgMembers,
  downloadOrgMemberImportTemplate,
} from '../api/organizationApi';
import {
  ORG_ROLE_OPTIONS,
  type ClassGroupRecord,
  type MemberBulkImportResult,
  type OrgRole,
} from '../types/organization.types';
import { buildTempCredentialsCsv } from '../utils/orgHelpers';

interface OrgMemberImportDialogProps {
  open: boolean;
  orgId: number;
  orgCode?: string;
  classes: ClassGroupRecord[];
  onClose: () => void;
  onImported: (result: MemberBulkImportResult) => void;
}

export default function OrgMemberImportDialog({
  open,
  orgId,
  orgCode,
  classes,
  onClose,
  onImported,
}: OrgMemberImportDialogProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [defaultRole, setDefaultRole] = useState<OrgRole>('STUDENT');
  const [defaultClassId, setDefaultClassId] = useState<string>('');
  const [result, setResult] = useState<MemberBulkImportResult | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  const importMutation = useMutation({
    mutationFn: ({ file, dryRun }: { file: File; dryRun: boolean }) =>
      bulkImportOrgMembers(orgId, file, {
        default_role: defaultRole,
        default_class_group_id: defaultClassId ? Number(defaultClassId) : null,
        dry_run: dryRun,
      }),
    onSuccess: (data) => {
      setResult(data);
      setErrorMessage('');
      setCopiedFeedback(false);
      if (!data.dry_run && data.valid_rows > 0) {
        onImported(data);
      }
    },
    onError: (err) => {
      setErrorMessage(
        getApiErrorMessage(err, 'Gagal memproses file CSV import anggota.') ?? 'Import CSV gagal.',
      );
    },
  });

  const handleDownloadTemplate = async () => {
    setDownloadingTemplate(true);
    setErrorMessage('');
    try {
      await downloadOrgMemberImportTemplate(orgId, orgCode);
    } catch (err) {
      setErrorMessage(
        getApiErrorMessage(err, 'Gagal mengunduh template CSV anggota.') ??
          'Gagal mengunduh template.',
      );
    } finally {
      setDownloadingTemplate(false);
    }
  };

  const handleDownloadTempCredentials = () => {
    if (!result || result.created_accounts.length === 0) return;
    const csv = buildTempCredentialsCsv(result.created_accounts);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kredensial_sementara_${(orgCode || `org_${orgId}`).toLowerCase()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  const handleCopyCredentials = async () => {
    if (!result || result.created_accounts.length === 0) return;
    const lines = result.created_accounts.map(
      (acc) =>
        `${acc.full_name} | username: ${acc.username} | password sementara: ${acc.temporary_password}`,
    );
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedFeedback(true);
    } catch {
      setErrorMessage('Clipboard tidak tersedia di browser ini. Gunakan tombol Unduh CSV.');
    }
  };

  const handleClose = () => {
    if (importMutation.isPending) return;
    setSelectedFile(null);
    setDefaultRole('STUDENT');
    setDefaultClassId('');
    setResult(null);
    setErrorMessage('');
    setCopiedFeedback(false);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 800 }}>Import Massal Anggota / Siswa (CSV)</DialogTitle>
      <DialogContent dividers>
        <Stack sx={{ gap: 2 }}>
          <Alert severity="info">
            Mendukung <strong>2 mode sekaligus dalam 1 file</strong>: menautkan akun GIRAS yang
            sudah terdaftar (tanpa mengubah password) <strong>dan</strong> membuat akun baru
            otomatis dengan password acak sementara (wajib ganti password saat login pertama).
          </Alert>

          <Box>
            <Button
              variant="outlined"
              size="small"
              startIcon={<DownloadOutlinedIcon />}
              disabled={downloadingTemplate}
              onClick={() => void handleDownloadTemplate()}
            >
              {downloadingTemplate ? 'Mengunduh Template...' : 'Unduh Template CSV Anggota'}
            </Button>
          </Box>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              select
              fullWidth
              size="small"
              label="Role Default (jika kolom role kosong)"
              value={defaultRole}
              onChange={(event) => setDefaultRole(event.target.value as OrgRole)}
              disabled={importMutation.isPending}
            >
              {ORG_ROLE_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              fullWidth
              size="small"
              label="Kelas / Batch Default (Opsional)"
              value={defaultClassId}
              onChange={(event) => setDefaultClassId(event.target.value)}
              disabled={importMutation.isPending}
            >
              <MenuItem value="">Tidak ada kelas default</MenuItem>
              {classes
                .filter((cls) => cls.is_active)
                .map((cls) => (
                  <MenuItem key={cls.id} value={String(cls.id)}>
                    {cls.code} &mdash; {cls.name}
                  </MenuItem>
                ))}
            </TextField>
          </Stack>

          <Box
            sx={{
              p: 2.5,
              borderRadius: 2.5,
              border: '1px dashed #94a3b8',
              bgcolor: '#f8fafc',
            }}
          >
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ alignItems: 'center' }}>
              <Button
                component="label"
                variant="contained"
                size="small"
                startIcon={<UploadFileOutlinedIcon />}
                disabled={importMutation.isPending}
              >
                Pilih File CSV
                <input
                  type="file"
                  hidden
                  accept=".csv,text/csv"
                  onChange={(event) => {
                    const file = event.target.files?.[0] ?? null;
                    setSelectedFile(file);
                    setResult(null);
                    setErrorMessage('');
                  }}
                />
              </Button>
              <Typography variant="body2" color="text.secondary">
                {selectedFile
                  ? `${selectedFile.name} (${Math.max(1, Math.round(selectedFile.size / 1024))} KB)`
                  : 'Belum ada file dipilih (.csv UTF-8)'}
              </Typography>
            </Stack>
          </Box>

          {errorMessage && <Alert severity="error">{errorMessage}</Alert>}

          {result && (
            <Stack sx={{ gap: 2 }}>
              <Alert severity={result.failed_count > 0 ? 'warning' : 'success'}>
                {result.dry_run
                  ? `Hasil Validasi (Dry Run): ${result.valid_rows} dari ${result.total_rows} baris valid.`
                  : `Import selesai: ${result.created_users_count} akun baru dibuat, ${result.linked_existing_count} akun lama ditautkan, ${result.enrolled_class_count} masuk kelas.`}
              </Alert>

              <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
                <Chip size="small" label={`Total Baris: ${result.total_rows}`} />
                <Chip size="small" color="success" label={`Valid: ${result.valid_rows}`} />
                <Chip
                  size="small"
                  color="primary"
                  label={`Akun Baru: ${result.created_users_count}`}
                />
                <Chip
                  size="small"
                  color="info"
                  label={`Akun Lama Ditautkan: ${result.linked_existing_count}`}
                />
                <Chip size="small" label={`Masuk Kelas: ${result.enrolled_class_count}`} />
                {result.failed_count > 0 && (
                  <Chip size="small" color="error" label={`Gagal: ${result.failed_count}`} />
                )}
              </Stack>

              {result.errors.length > 0 && (
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: '#fef2f2',
                    border: '1px solid #fecaca',
                    maxHeight: 180,
                    overflowY: 'auto',
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#991b1b', mb: 0.75 }}>
                    Daftar Baris Bermasalah ({result.errors.length})
                  </Typography>
                  {result.errors.map((errItem, idx) => (
                    <Typography key={`${errItem.row}-${idx}`} variant="caption" sx={{ display: 'block', color: '#7f1d1d' }}>
                      Baris {errItem.row}: {errItem.message}
                    </Typography>
                  ))}
                </Box>
              )}

              {!result.dry_run && result.created_accounts.length > 0 && (
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2.5,
                    bgcolor: '#fffbeb',
                    border: '1px solid #f59e0b',
                  }}
                >
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 1.5, mb: 1.5 }}
                  >
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#92400e' }}>
                        Kredensial Akun Baru &mdash; Ditampilkan SATU KALI Saja
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#78350f' }}>
                        Password sementara tidak disimpan plaintext di server dan tidak bisa dilihat
                        ulang setelah jendela ini ditutup. Segera unduh atau salin untuk dibagikan
                        kepada siswa/staf.
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={1}>
                      <Button
                        size="small"
                        variant="outlined"
                        color="warning"
                        startIcon={<ContentCopyOutlinedIcon />}
                        onClick={() => void handleCopyCredentials()}
                      >
                        {copiedFeedback ? 'Tersalin!' : 'Salin'}
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        color="warning"
                        startIcon={<DownloadOutlinedIcon />}
                        onClick={handleDownloadTempCredentials}
                      >
                        Unduh CSV
                      </Button>
                    </Stack>
                  </Stack>

                  <Box sx={{ overflowX: 'auto', maxHeight: 240, bgcolor: '#fff', borderRadius: 1.5 }}>
                    <Table size="small" stickyHeader>
                      <TableHead>
                        <TableRow>
                          <TableCell>Baris</TableCell>
                          <TableCell>Nama</TableCell>
                          <TableCell>Username</TableCell>
                          <TableCell>Role</TableCell>
                          <TableCell>Password Sementara</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {result.created_accounts.map((acc) => (
                          <TableRow key={`${acc.row}-${acc.username}`}>
                            <TableCell>{acc.row}</TableCell>
                            <TableCell>{acc.full_name || '-'}</TableCell>
                            <TableCell sx={{ fontFamily: 'monospace' }}>{acc.username}</TableCell>
                            <TableCell>{acc.role}</TableCell>
                            <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700, color: '#b45309' }}>
                              {acc.temporary_password}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Box>
                </Box>
              )}
            </Stack>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} disabled={importMutation.isPending}>
          Tutup
        </Button>
        <Button
          variant="outlined"
          disabled={!selectedFile || importMutation.isPending}
          onClick={() => {
            if (selectedFile) {
              importMutation.mutate({ file: selectedFile, dryRun: true });
            }
          }}
        >
          {importMutation.isPending ? 'Memproses...' : 'Validasi (Dry Run)'}
        </Button>
        <Button
          variant="contained"
          disabled={!selectedFile || importMutation.isPending}
          onClick={() => {
            if (selectedFile) {
              importMutation.mutate({ file: selectedFile, dryRun: false });
            }
          }}
        >
          {importMutation.isPending ? 'Mengimpor...' : 'Jalankan Import'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
