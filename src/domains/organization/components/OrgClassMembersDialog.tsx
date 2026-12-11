import { useMemo, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import GroupAddOutlinedIcon from '@mui/icons-material/GroupAddOutlined';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import LoadingState from '@/components/ui/LoadingState';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useDebouncedValue } from '@/core/hooks/useDebouncedValue';

import {
  addOrgClassMembers,
  listOrgClassMembers,
  listOrgMembers,
  removeOrgClassMember,
} from '../api/organizationApi';
import type { ClassGroupRecord } from '../types/organization.types';

interface OrgClassMembersDialogProps {
  open: boolean;
  orgId: number;
  classGroup: ClassGroupRecord | null;
  canEdit: boolean;
  onClose: () => void;
}

export default function OrgClassMembersDialog({
  open,
  orgId,
  classGroup,
  canEdit,
  onClose,
}: OrgClassMembersDialogProps) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [candidateSearch, setCandidateSearch] = useState('');
  const debouncedCandidateSearch = useDebouncedValue(candidateSearch.trim());
  const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ severity: 'success' | 'error'; text: string } | null>(
    null,
  );

  const classMembersQuery = useQuery({
    queryKey: ['org-class-members', orgId, classGroup?.id, page, pageSize],
    queryFn: () =>
      listOrgClassMembers(orgId, classGroup!.id, {
        page,
        page_size: pageSize,
      }),
    enabled: open && Boolean(classGroup?.id),
    placeholderData: keepPreviousData,
  });

  const candidateMembersQuery = useQuery({
    queryKey: ['org-class-member-candidates', orgId, debouncedCandidateSearch],
    queryFn: () =>
      listOrgMembers(orgId, {
        is_active: true,
        search: debouncedCandidateSearch || undefined,
        page: 1,
        page_size: 50,
      }),
    enabled: open && canEdit && Boolean(classGroup?.id),
  });

  const existingMemberIds = useMemo(
    () => new Set((classMembersQuery.data?.results ?? []).map((item) => item.member)),
    [classMembersQuery.data?.results],
  );

  const availableCandidates = useMemo(
    () =>
      (candidateMembersQuery.data?.results ?? []).filter(
        (member) => !existingMemberIds.has(member.id),
      ),
    [candidateMembersQuery.data?.results, existingMemberIds],
  );

  const addMutation = useMutation({
    mutationFn: (memberIds: number[]) => addOrgClassMembers(orgId, classGroup!.id, memberIds),
    onSuccess: (added) => {
      setSelectedMemberIds([]);
      setFeedback({
        severity: 'success',
        text: `${added.length} anggota berhasil ditambahkan ke kelas.`,
      });
      void queryClient.invalidateQueries({ queryKey: ['org-class-members', orgId, classGroup?.id] });
      void queryClient.invalidateQueries({ queryKey: ['org-classes', orgId] });
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal menambahkan anggota kelas.') ?? 'Gagal menambahkan anggota.',
      });
    },
  });

  const removeMutation = useMutation({
    mutationFn: (memberId: number) => removeOrgClassMember(orgId, classGroup!.id, memberId),
    onSuccess: () => {
      setFeedback({ severity: 'success', text: 'Anggota berhasil dikeluarkan dari kelas.' });
      void queryClient.invalidateQueries({ queryKey: ['org-class-members', orgId, classGroup?.id] });
      void queryClient.invalidateQueries({ queryKey: ['org-classes', orgId] });
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal mengeluarkan anggota dari kelas.') ?? 'Gagal menghapus.',
      });
    },
  });

  const toggleCandidate = (memberId: number) => {
    setSelectedMemberIds((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId],
    );
  };

  const handleClose = () => {
    setSelectedMemberIds([]);
    setCandidateSearch('');
    setFeedback(null);
    setPage(1);
    onClose();
  };

  const members = classMembersQuery.data?.results ?? [];
  const totalCount = classMembersQuery.data?.count ?? 0;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 800 }}>
        Anggota Kelas: {classGroup?.name} ({classGroup?.code})
      </DialogTitle>
      <DialogContent dividers>
        <Stack sx={{ gap: 2.5 }}>
          {feedback && <Alert severity={feedback.severity}>{feedback.text}</Alert>}

          {canEdit && (
            <Box
              sx={{
                p: 2,
                borderRadius: 2.5,
                bgcolor: '#f8fafc',
                border: '1px solid #e2e8f0',
              }}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
                Tambah Anggota ke Kelas
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 1.5 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Cari nama, username, email, atau NIS/NIP anggota aktif..."
                  value={candidateSearch}
                  onChange={(event) => setCandidateSearch(event.target.value)}
                />
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<GroupAddOutlinedIcon />}
                  disabled={selectedMemberIds.length === 0 || addMutation.isPending}
                  onClick={() => addMutation.mutate(selectedMemberIds)}
                  sx={{ whiteSpace: 'nowrap' }}
                >
                  {addMutation.isPending
                    ? 'Menambahkan...'
                    : `Tambah (${selectedMemberIds.length})`}
                </Button>
              </Stack>

              <Box
                sx={{
                  maxHeight: 170,
                  overflowY: 'auto',
                  bgcolor: '#fff',
                  borderRadius: 2,
                  border: '1px solid #e2e8f0',
                }}
              >
                {candidateMembersQuery.isLoading ? (
                  <Box sx={{ p: 2 }}>
                    <Typography variant="caption" color="text.secondary">
                      Memuat daftar anggota organisasi...
                    </Typography>
                  </Box>
                ) : availableCandidates.length === 0 ? (
                  <Box sx={{ p: 2 }}>
                    <Typography variant="caption" color="text.secondary">
                      Tidak ada anggota aktif lain yang cocok untuk ditambahkan.
                    </Typography>
                  </Box>
                ) : (
                  <List dense disablePadding>
                    {availableCandidates.map((candidate) => {
                      const checked = selectedMemberIds.includes(candidate.id);
                      return (
                        <ListItem key={candidate.id} disablePadding divider>
                          <ListItemButton onClick={() => toggleCandidate(candidate.id)} dense>
                            <ListItemIcon sx={{ minWidth: 34 }}>
                              <Checkbox edge="start" checked={checked} tabIndex={-1} size="small" />
                            </ListItemIcon>
                            <ListItemText
                              primary={`${candidate.full_name} (@${candidate.username})`}
                              secondary={`${candidate.role_label}${candidate.member_code ? ` • ${candidate.member_code}` : ''}`}
                            />
                          </ListItemButton>
                        </ListItem>
                      );
                    })}
                  </List>
                )}
              </Box>
            </Box>
          )}

          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
              Daftar Anggota Terdaftar ({totalCount})
            </Typography>
            {classMembersQuery.isLoading ? (
              <LoadingState message="Memuat anggota kelas..." />
            ) : members.length === 0 ? (
              <Alert severity="info">Belum ada anggota terdaftar pada kelas/batch ini.</Alert>
            ) : (
              <Box sx={{ overflowX: 'auto', border: '1px solid #e5eeff', borderRadius: 2 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Nama</TableCell>
                      <TableCell>Username / Email</TableCell>
                      <TableCell>Kode Anggota</TableCell>
                      <TableCell>Role</TableCell>
                      {canEdit && <TableCell align="right">Aksi</TableCell>}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {members.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell sx={{ fontWeight: 600 }}>{row.member_detail.full_name}</TableCell>
                        <TableCell>
                          <Typography variant="body2">{row.member_detail.username}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {row.member_detail.email || '-'}
                          </Typography>
                        </TableCell>
                        <TableCell>{row.member_detail.member_code || '-'}</TableCell>
                        <TableCell>
                          <Chip size="small" label={row.member_detail.role_label} />
                        </TableCell>
                        {canEdit && (
                          <TableCell align="right">
                            <Tooltip title="Keluarkan dari kelas">
                              <IconButton
                                size="small"
                                color="error"
                                disabled={removeMutation.isPending}
                                onClick={() => removeMutation.mutate(row.member)}
                              >
                                <DeleteOutlineOutlinedIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <ServerTablePagination
                  count={totalCount}
                  page={page}
                  pageSize={pageSize}
                  onPageChange={setPage}
                  onPageSizeChange={(next) => {
                    setPageSize(next);
                    setPage(1);
                  }}
                />
              </Box>
            )}
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose}>Tutup</Button>
      </DialogActions>
    </Dialog>
  );
}
