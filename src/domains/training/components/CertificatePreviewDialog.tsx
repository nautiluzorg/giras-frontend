import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';

import {
  buildPublicCertificateVerifyUrl,
  formatGainDelta,
  type InternalCertificateRecord,
} from '../types/training.types';

interface CertificatePreviewDialogProps {
  certificate: InternalCertificateRecord | null;
  onClose: () => void;
  onCopyLink?: (url: string) => void;
}

export default function CertificatePreviewDialog({
  certificate,
  onClose,
  onCopyLink,
}: CertificatePreviewDialogProps) {
  if (!certificate) return null;

  const verifyUrl = buildPublicCertificateVerifyUrl(certificate.certificate_code);
  const prePct =
    certificate.pre_test_percentage !== null ? Number(certificate.pre_test_percentage) : null;
  const postPct =
    certificate.post_test_percentage !== null ? Number(certificate.post_test_percentage) : null;
  const deltaPct =
    certificate.learning_gain_delta !== null ? Number(certificate.learning_gain_delta) : null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl);
    } catch {
      // Ignore clipboard permission errors in restricted browsers
    }
    onCopyLink?.(verifyUrl);
  };

  return (
    <Dialog open={Boolean(certificate)} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ fontWeight: 800 }}>
        Pratinjau Sertifikat Penyelesaian Internal (Non-Resmi)
      </DialogTitle>
      <DialogContent dividers>
        <Box
          sx={{
            p: { xs: 3, sm: 5 },
            borderRadius: 3,
            border: '2px solid #1d4ed8',
            bgcolor: '#ffffff',
            backgroundImage:
              'radial-gradient(circle at top right, rgba(37,99,235,0.06), transparent 55%)',
          }}
        >
          <Stack spacing={2.5} sx={{ alignItems: 'center', textAlign: 'center' }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <WorkspacePremiumOutlinedIcon color="primary" sx={{ fontSize: 32 }} />
              <Chip
                size="small"
                label="Sertifikat Internal Lembaga Pelatihan • Non-Resmi"
                color="primary"
                variant="outlined"
              />
            </Stack>

            <Typography
              variant="overline"
              sx={{ fontWeight: 800, letterSpacing: '.14em', color: '#1d4ed8' }}
            >
              {certificate.organization_name}
            </Typography>

            <Typography variant="h4" sx={{ fontWeight: 800, color: '#0f172a' }}>
              SERTIFIKAT PENYELESAIAN PELATIHAN
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Diberikan kepada:
            </Typography>

            <Typography variant="h5" sx={{ fontWeight: 800, color: '#1e3a8a' }}>
              {certificate.recipient_name}
            </Typography>

            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 560 }}>
              Telah menyelesaikan program pelatihan internal{' '}
              <strong>{certificate.program_title}</strong> ({certificate.program_code})
              {certificate.category_label ? ` • Bidang ${certificate.category_label}` : ''}
              {certificate.level_label ? ` • ${certificate.level_label}` : ''}.
            </Typography>

            {(prePct !== null || postPct !== null) && (
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{
                  px: 3,
                  py: 1.5,
                  borderRadius: 2.5,
                  bgcolor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                }}
              >
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Pre-Test
                  </Typography>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                    {prePct !== null ? `${prePct.toFixed(1)}%` : '-'}
                  </Typography>
                </Box>
                <Divider orientation="vertical" flexItem />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Post-Test
                  </Typography>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                    {postPct !== null ? `${postPct.toFixed(1)}%` : '-'}
                  </Typography>
                </Box>
                <Divider orientation="vertical" flexItem />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Learning Gain
                  </Typography>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'success.main' }}>
                    {formatGainDelta(deltaPct)}
                  </Typography>
                </Box>
              </Stack>
            )}

            <Divider flexItem />

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              sx={{
                width: '100%',
                justifyContent: 'space-between',
                alignItems: { xs: 'center', sm: 'flex-end' },
              }}
            >
              <Box sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  Kode Verifikasi: <strong>{certificate.certificate_code}</strong>
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  Tanggal Terbit: {new Date(certificate.issued_at).toLocaleDateString('id-ID')}
                </Typography>
                <Chip
                  size="small"
                  label={certificate.status_label}
                  color={certificate.status === 'ACTIVE' ? 'success' : 'error'}
                  sx={{ mt: 0.75 }}
                />
              </Box>

              {certificate.signatory_name && (
                <Box sx={{ textAlign: { xs: 'center', sm: 'right' } }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                    {certificate.signatory_name}
                  </Typography>
                  {certificate.signatory_title && (
                    <Typography variant="caption" color="text.secondary">
                      {certificate.signatory_title}
                    </Typography>
                  )}
                </Box>
              )}
            </Stack>

            <Alert severity="info" sx={{ width: '100%', textAlign: 'left', borderRadius: 2 }}>
              <strong>Catatan Kepatuhan:</strong> {certificate.effective_disclaimer}
            </Alert>
          </Stack>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} color="inherit">
          Tutup
        </Button>
        <Button variant="outlined" startIcon={<ContentCopyOutlinedIcon />} onClick={handleCopy}>
          Salin Link Verifikasi
        </Button>
        <Button variant="contained" startIcon={<PrintOutlinedIcon />} onClick={() => window.print()}>
          Cetak / Simpan PDF
        </Button>
      </DialogActions>
    </Dialog>
  );
}
