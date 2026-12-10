import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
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
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useDebouncedValue } from '@/core/hooks/useDebouncedValue';

import { listAdminAuditLogs, type AuditLogItem } from '../api/staffApi';

const AUDIT_ACTION_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'Semua Aksi' },
  { value: 'GRADE_UPDATED', label: 'Manual Grade Updated' },
  { value: 'ORDER_APPROVED', label: 'Order Approved Manually' },
  { value: 'ORDER_CANCELLED', label: 'Order Cancelled' },
  { value: 'ORDER_REFUNDED', label: 'Order Refunded' },
  { value: 'PACKAGE_CREATED', label: 'Package Created' },
  { value: 'PACKAGE_UPDATED', label: 'Package Updated' },
  { value: 'VOUCHER_CREATED', label: 'Voucher Created' },
  { value: 'VOUCHER_BATCH_CREATED', label: 'Voucher Batch Created' },
  { value: 'EXAM_CREATED', label: 'Exam Created' },
  { value: 'EXAM_UPDATED', label: 'Exam Updated' },
  { value: 'REVISION_PUBLISHED', label: 'Assessment Revision Published' },
  { value: 'ROLE_ASSIGNED', label: 'Role Assigned' },
  { value: 'ACCOUNT_DEACTIVATED', label: 'Account Deactivated' },
];

const TARGET_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'Semua Target' },
  { value: 'Order', label: 'Order' },
  { value: 'TryoutPackage', label: 'TryoutPackage' },
  { value: 'Voucher', label: 'Voucher' },
  { value: 'Exam', label: 'Exam' },
  { value: 'AssessmentRevision', label: 'AssessmentRevision' },
  { value: 'AttemptResponse', label: 'AttemptResponse' },
  { value: 'User', label: 'User' },
];

export default function AdminAuditLogPage() {
  const [actionFilter, setActionFilter] = useState('');
  const [targetTypeFilter, setTargetTypeFilter] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);

  const logsQuery = useQuery({
    queryKey: ['admin-audit-logs', actionFilter, targetTypeFilter, debouncedSearch, page, pageSize],
    queryFn: () =>
      listAdminAuditLogs({
        action: actionFilter || undefined,
        target_type: targetTypeFilter || undefined,
        search: debouncedSearch || undefined,
        page,
        page_size: pageSize,
      }),
    placeholderData: keepPreviousData,
  });

  const rows = logsQuery.data?.results ?? [];
  const totalCount = logsQuery.data?.count ?? 0;

  return (
    <Box sx={{ pb: 6 }}>
      <PageHeader
        title="Audit Log Operasional (Read-Only)"
        description="Jejak audit tindakan sensitif admin: perubahan nilai, approval/refund order, publikasi revisi ujian, dan manajemen akun."
      />

      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={1.5}
        sx={{ mt: 3, mb: 2.5, alignItems: { xs: 'stretch', md: 'center' } }}
      >
        <TextField
          select
          size="small"
          label="Aksi Audit"
          value={actionFilter}
          onChange={(event) => {
            setActionFilter(event.target.value);
            setPage(1);
          }}
          sx={{ minWidth: 230 }}
        >
          {AUDIT_ACTION_OPTIONS.map((opt) => (
            <MenuItem key={opt.value || 'ALL'} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size="small"
          label="Tipe Target"
          value={targetTypeFilter}
          onChange={(event) => {
            setTargetTypeFilter(event.target.value);
            setPage(1);
          }}
          sx={{ minWidth: 190 }}
        >
          {TARGET_TYPE_OPTIONS.map((opt) => (
            <MenuItem key={opt.value || 'ALL'} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          size="small"
          fullWidth
          placeholder="Cari ringkasan, aktor, target ID, atau request ID..."
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
      </Stack>

      {logsQuery.isLoading ? (
        <LoadingState message="Memuat audit log..." />
      ) : logsQuery.isError ? (
        <ErrorState
          message={
            getApiErrorMessage(logsQuery.error, 'Gagal memuat audit log.') ??
            'Gagal memuat audit log.'
          }
        />
      ) : rows.length === 0 ? (
        <Alert severity="info">Belum ada catatan audit log sesuai filter saat ini.</Alert>
      ) : (
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff', overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: '#f8fafc' }}>
                <TableCell sx={{ fontWeight: 800 }}>Waktu</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Aktor</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Aksi</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Target</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Ringkasan</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>IP / Req ID</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>
                  Detail
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((log) => (
                <TableRow key={log.id} hover>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(log.created_at).toLocaleString('id-ID')}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {log.actor_username || 'System'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={log.action_label || log.action}
                      color={
                        log.action.includes('REFUND') || log.action.includes('CANCEL') || log.action.includes('DEACTIVATED')
                          ? 'warning'
                          : log.action.includes('PUBLISHED') || log.action.includes('APPROVED')
                            ? 'success'
                            : 'primary'
                      }
                      variant="outlined"
                      sx={{ fontWeight: 700 }}
                    />
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 700 }}>
                      {log.target_type}
                      {log.target_id ? `:${log.target_id}` : ''}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{log.summary || '-'}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      {log.ip_address || '-'}
                    </Typography>
                    {log.request_id && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}
                      >
                        {log.request_id.slice(0, 12)}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<VisibilityOutlinedIcon sx={{ fontSize: 15 }} />}
                      onClick={() => setSelectedLog(log)}
                    >
                      Diff
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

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
        </Card>
      )}

      <Dialog
        open={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          Detail Audit Log #{selectedLog?.id} • {selectedLog?.action_label || selectedLog?.action}
        </DialogTitle>
        <DialogContent dividers>
          {selectedLog && (
            <Stack spacing={2}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Typography variant="body2">
                  <strong>Aktor:</strong> {selectedLog.actor_username || 'System'}
                </Typography>
                <Typography variant="body2">
                  <strong>Target:</strong> {selectedLog.target_type}:{selectedLog.target_id || '-'}
                </Typography>
                <Typography variant="body2">
                  <strong>IP:</strong> {selectedLog.ip_address || '-'}
                </Typography>
              </Stack>
              <Typography variant="body2">
                <strong>Ringkasan:</strong> {selectedLog.summary || '-'}
              </Typography>
              {selectedLog.request_id && (
                <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                  Request ID: {selectedLog.request_id}
                </Typography>
              )}

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
                  gap: 2,
                }}
              >
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 800, display: 'block', mb: 0.75 }}>
                    BEFORE DATA
                  </Typography>
                  <Box
                    component="pre"
                    sx={{
                      m: 0,
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      fontSize: '0.75rem',
                      overflowX: 'auto',
                      maxHeight: 320,
                    }}
                  >
                    {JSON.stringify(selectedLog.before_data ?? {}, null, 2)}
                  </Box>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 800, display: 'block', mb: 0.75 }}>
                    AFTER DATA
                  </Typography>
                  <Box
                    component="pre"
                    sx={{
                      m: 0,
                      p: 1.5,
                      borderRadius: 2,
                      bgcolor: '#f0fdf4',
                      border: '1px solid #bbf7d0',
                      fontSize: '0.75rem',
                      overflowX: 'auto',
                      maxHeight: 320,
                    }}
                  >
                    {JSON.stringify(selectedLog.after_data ?? {}, null, 2)}
                  </Box>
                </Box>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedLog(null)}>Tutup</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
