import { useState } from 'react';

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
  TextField,
  Typography,
} from '@mui/material';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useDebouncedValue } from '@/core/hooks/useDebouncedValue';

import { getMyAttemptHistory } from '../api/attemptApi';

export default function AttemptHistoryPage() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['my-attempt-history', page, pageSize, debouncedSearch],
    queryFn: () =>
      getMyAttemptHistory({
        page,
        page_size: pageSize,
        search: debouncedSearch || undefined,
      }),
    placeholderData: keepPreviousData,
  });

  const rows = data?.results ?? [];
  const totalCount = data?.count ?? 0;

  return (
    <Box>
      <PageHeader
        title="Riwayat & Hasil Skor"
        description="Pantau seluruh sesi tryout yang pernah Anda kerjakan, skor akhir, dan status ambang batas."
      />

      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2, mt: 3, mb: 2 }}>
        <TextField
          size="small"
          fullWidth
          placeholder="Cari nama tryout..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </Stack>

      <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
        {isLoading ? (
          <Box sx={{ p: 3 }}>
            <LoadingState message="Memuat riwayat pengerjaan..." />
          </Box>
        ) : isError ? (
          <Box sx={{ p: 3 }}>
            <ErrorState
              message={
                getApiErrorMessage(error, 'Gagal mengambil riwayat pengerjaan.') ?? 'Gagal memuat.'
              }
            />
          </Box>
        ) : !rows.length ? (
          <Box sx={{ p: 3 }}>
            <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
              <Alert severity="info">
                {debouncedSearch
                  ? 'Tidak ada riwayat tryout yang cocok dengan pencarian Anda.'
                  : 'Anda belum memiliki riwayat tryout. Mulai tryout pertama Anda dari katalog ujian!'}
              </Alert>
              {!debouncedSearch && (
                <Button component={RouterLink} to="/exams" variant="contained">
                  Buka Jadwal &amp; Ujian Aktif
                </Button>
              )}
            </Stack>
          </Box>
        ) : (
          <>
            <Box sx={{ overflowX: 'auto' }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: '#f8fafc' }}>
                    <TableCell sx={{ fontWeight: 800 }}>Tryout</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800 }}>
                      Skor
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 800 }}>
                      Kelulusan
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800 }}>
                      Aksi
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {row.exam_title}
                        </Typography>
                        <Stack direction="row" spacing={1} sx={{ mt: 0.5, alignItems: 'center' }}>
                          {row.category_code && (
                            <Chip size="small" label={row.category_code} variant="outlined" />
                          )}
                          <Typography variant="caption" color="text.secondary">
                            Sesi #{row.id} • {new Date(row.started_at).toLocaleString('id-ID')}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={
                            row.status === 'SUBMITTED'
                              ? 'Selesai'
                              : row.status === 'EXPIRED'
                                ? 'Waktu Habis'
                                : row.status === 'IN_PROGRESS'
                                  ? 'Sedang Berlangsung'
                                  : row.status
                          }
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
            </Box>
            <ServerTablePagination
              count={totalCount}
              page={page}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(1);
              }}
            />
          </>
        )}
      </Card>
    </Box>
  );
}
