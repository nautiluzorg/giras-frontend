import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import { getApiErrorMessage } from '@/core/api/apiError';

import { getMyAttemptHistory } from '../api/attemptApi';

export default function AttemptHistoryPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['my-attempt-history'],
    queryFn: getMyAttemptHistory,
  });

  return (
    <Box>
      <PageHeader
        title="Riwayat & Hasil Skor"
        description="Pantau seluruh sesi tryout yang pernah Anda kerjakan, skor akhir, dan status ambang batas."
      />

      <Card sx={{ p: 3, mt: 3, borderRadius: 3 }}>
        {isLoading ? (
          <LoadingState message="Memuat riwayat pengerjaan..." />
        ) : isError ? (
          <ErrorState
            message={
              getApiErrorMessage(error, 'Gagal mengambil riwayat pengerjaan.') ?? 'Gagal memuat.'
            }
          />
        ) : !data?.length ? (
          <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
            <Alert severity="info">
              Anda belum memiliki riwayat tryout. Mulai tryout pertama Anda dari katalog ujian!
            </Alert>
            <Button component={RouterLink} to="/exams" variant="contained">
              Buka Jadwal &amp; Ujian Aktif
            </Button>
          </Stack>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Tryout</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Skor</TableCell>
                <TableCell align="center">Kelulusan</TableCell>
                <TableCell align="right">Aksi</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {row.exam_title}
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ mt: 0.5, alignItems: 'center' }}>
                      {row.category_code && (
                        <Chip size="small" label={row.category_code} variant="outlined" />
                      )}
                      <Typography variant="caption" color="text.secondary">
                        Attempt #{row.id} • {new Date(row.started_at).toLocaleString('id-ID')}
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={row.status}
                      color={
                        row.status === 'SUBMITTED'
                          ? 'success'
                          : row.status === 'EXPIRED'
                            ? 'warning'
                            : 'info'
                      }
                    />
                  </TableCell>
                  <TableCell align="right">
                    {row.score ? (
                      <>
                        <strong>{row.score.total_score}</strong> / {row.score.max_score} (
                        {Number(row.score.percentage).toFixed(1)}%)
                      </>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell align="center">
                    {row.score?.is_passed === true ? (
                      <Chip size="small" color="success" label="Lulus" />
                    ) : row.score?.is_passed === false ? (
                      <Chip size="small" color="error" label="Belum Lulus" />
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell align="right">
                    {row.status === 'IN_PROGRESS' ? (
                      <Button
                        component={RouterLink}
                        to={`/attempts/${row.id}`}
                        size="small"
                        variant="contained"
                      >
                        Lanjutkan
                      </Button>
                    ) : (
                      <Button
                        component={RouterLink}
                        to={`/attempts/${row.id}/result`}
                        size="small"
                        variant="outlined"
                      >
                        Lihat Rapor
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </Box>
  );
}
