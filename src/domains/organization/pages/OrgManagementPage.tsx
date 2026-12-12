import { useEffect, useState, type FormEvent } from 'react';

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
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Select,
  Stack,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import CardMembershipOutlinedIcon from '@mui/icons-material/CardMembershipOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';

import OrgIntegrationsTab from '../components/OrgIntegrationsTab';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';
import { ADMIN_ROLES } from '@/core/auth/auth.types';
import { useAuthStore, userHasAnyRole } from '@/core/auth/authStore';
import { useDebouncedValue } from '@/core/hooks/useDebouncedValue';
import { useCatalogTaxonomy } from '@/domains/assessment/catalog/hooks/useCatalogTaxonomy';

import {
  addOrgMember,
  createOrgBranch,
  createOrgClass,
  listOrgBranches,
  listOrgClasses,
  listOrgMembers,
  updateOrganization,
  updateOrgBranch,
  updateOrgClass,
  updateOrgMember,
} from '../api/organizationApi';
import OrgClassMembersDialog from '../components/OrgClassMembersDialog';
import OrgMemberImportDialog from '../components/OrgMemberImportDialog';
import { useOrganizationDetail } from '../hooks/useOrganizations';
import { useOrgContextStore } from '../stores/orgContextStore';
import {
  CLASS_GROUP_TYPE_OPTIONS,
  getOrgRoleLabel,
  hasOrgRole,
  ORG_ADMIN_ROLES,
  ORG_ROLE_OPTIONS,
  ORG_STAFF_ROLES,
  ORG_TEACHING_ROLES,
  ORG_TYPE_OPTIONS,
  type ClassGroupRecord,
  type ClassGroupType,
  type OrganizationBranchRecord,
  type OrganizationMemberRecord,
  type OrganizationRecord,
  type OrgRole,
  type OrgType,
} from '../types/organization.types';

export default function OrgManagementPage() {
  const params = useParams();
  const orgId = Number(params.orgId);
  const validOrgId = Number.isInteger(orgId) && orgId > 0 ? orgId : null;
  const setActiveOrgId = useOrgContextStore((state) => state.setActiveOrgId);

  useEffect(() => {
    if (validOrgId) {
      setActiveOrgId(validOrgId);
    }
  }, [setActiveOrgId, validOrgId]);

  const orgQuery = useOrganizationDetail(validOrgId);

  if (!validOrgId) {
    return (
      <Alert severity="error" sx={{ borderRadius: 3 }}>
        ID organisasi pada URL tidak valid.
      </Alert>
    );
  }

  if (orgQuery.isLoading) {
    return <LoadingState message="Memuat portal manajemen institusi..." />;
  }

  if (orgQuery.isError || !orgQuery.data) {
    return (
      <ErrorState
        message={
          getApiErrorMessage(
            orgQuery.error,
            'Organisasi tidak ditemukan atau akun Anda tidak memiliki akses ke institusi ini.',
          ) ?? 'Gagal memuat data organisasi.'
        }
      />
    );
  }

  return <OrgManagementContent key={orgQuery.data.id} org={orgQuery.data} />;
}

function OrgManagementContent({ org }: { org: OrganizationRecord }) {
  const user = useAuthStore((state) => state.user);
  const isPlatformAdmin = userHasAnyRole(user, ADMIN_ROLES);
  const isStaff = hasOrgRole(org.my_role, ORG_STAFF_ROLES, isPlatformAdmin);
  const isOrgAdmin = hasOrgRole(org.my_role, ORG_ADMIN_ROLES, isPlatformAdmin);
  const isTeachingStaff = hasOrgRole(org.my_role, ORG_TEACHING_ROLES, isPlatformAdmin);

  const [activeTab, setActiveTab] = useState(0);

  if (!isStaff) {
    return (
      <Alert severity="warning" sx={{ borderRadius: 3 }}>
        Portal manajemen institusi hanya dapat diakses oleh staf institusi (Admin Institusi,
        Pimpinan, Guru/Tutor, atau Pengawas). Peran Anda saat ini:{' '}
        <strong>{getOrgRoleLabel(org.my_role)}</strong>.
      </Alert>
    );
  }

  return (
    <Box sx={{ pb: 6 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-start' }, gap: 2 }}
      >
        <PageHeader
          title={`${org.name} (${org.code})`}
          description={`${org.org_type_label} • Peran Anda: ${getOrgRoleLabel(org.my_role)} • ${org.branch_count} cabang, ${org.member_count} anggota aktif, ${org.class_count} kelas aktif.`}
        />
        <Button
          component={RouterLink}
          to={`/org/${org.id}/subscription`}
          variant="outlined"
          startIcon={<CardMembershipOutlinedIcon />}
          sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
        >
          Langganan &amp; Kuota
        </Button>
      </Stack>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mt: 3, mb: 3 }}>
        <Tabs value={activeTab} onChange={(_, next: number) => setActiveTab(next)} variant="scrollable">
          <Tab label="Profil Institusi" />
          <Tab label={`Cabang (${org.branch_count})`} />
          <Tab label={`Anggota (${org.member_count})`} />
          <Tab label={`Kelas & Batch (${org.class_count})`} />
          {isOrgAdmin && <Tab label="Integrasi & Webhook" />}
        </Tabs>
      </Box>

      {activeTab === 0 && <OrgProfileTab org={org} canEdit={isOrgAdmin} />}
      {activeTab === 1 && <OrgBranchesTab orgId={org.id} canEdit={isOrgAdmin} />}
      {activeTab === 2 && <OrgMembersTab org={org} canEdit={isOrgAdmin} />}
      {activeTab === 3 && <OrgClassesTab orgId={org.id} canEdit={isTeachingStaff} />}
      {activeTab === 4 && isOrgAdmin && <OrgIntegrationsTab orgId={org.id} canEdit={isOrgAdmin} />}
    </Box>
  );
}

/* ==================== TAB 0: PROFIL INSTITUSI ==================== */

function OrgProfileTab({ org, canEdit }: { org: OrganizationRecord; canEdit: boolean }) {
  const queryClient = useQueryClient();
  const taxonomyQuery = useCatalogTaxonomy();

  const [name, setName] = useState(org.name);
  const [orgType, setOrgType] = useState<OrgType>(org.org_type);
  const [educationLevels, setEducationLevels] = useState<number[]>(org.education_levels ?? []);
  const [email, setEmail] = useState(org.email);
  const [phone, setPhone] = useState(org.phone);
  const [city, setCity] = useState(org.city);
  const [province, setProvince] = useState(org.province);
  const [address, setAddress] = useState(org.address);
  const [feedback, setFeedback] = useState<{ severity: 'success' | 'error'; text: string } | null>(
    null,
  );

  const updateMutation = useMutation({
    mutationFn: () =>
      updateOrganization(org.id, {
        name: name.trim(),
        org_type: orgType,
        education_levels: educationLevels,
        email: email.trim(),
        phone: phone.trim(),
        city: city.trim(),
        province: province.trim(),
        address: address.trim(),
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(['organization-detail', org.id], updated);
      void queryClient.invalidateQueries({ queryKey: ['my-organizations'] });
      setFeedback({ severity: 'success', text: 'Profil institusi berhasil diperbarui.' });
    },
    onError: (err) => {
      setFeedback({
        severity: 'error',
        text: getApiErrorMessage(err, 'Gagal memperbarui profil institusi.') ?? 'Update gagal.',
      });
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    updateMutation.mutate();
  };

  const levelOptions = taxonomyQuery.data?.education_levels ?? [];

  return (
    <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, color: '#0b1c30', mb: 0.5 }}>
          Identitas &amp; Profil Institusi
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
          {canEdit
            ? 'Perbarui data identitas, jenjang layanan, dan kontak institusi Anda.'
            : 'Mode lihat saja. Perubahan profil hanya dapat dilakukan oleh Admin Institusi.'}
        </Typography>

        {feedback && (
          <Alert severity={feedback.severity} sx={{ mb: 2 }}>
            {feedback.text}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField fullWidth label="Kode Institusi" value={org.code} disabled />
            </Grid>
            <Grid size={{ xs: 12, sm: 8 }}>
              <TextField
                fullWidth
                required
                label="Nama Institusi"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={!canEdit || updateMutation.isPending}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                label="Jenis Institusi"
                value={orgType}
                onChange={(event) => setOrgType(event.target.value as OrgType)}
                disabled={!canEdit || updateMutation.isPending}
              >
                {ORG_TYPE_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth disabled={!canEdit || updateMutation.isPending}>
                <InputLabel id="org-education-levels-label">Jenjang Layanan (Dinamis)</InputLabel>
                <Select
                  labelId="org-education-levels-label"
                  multiple
                  value={educationLevels}
                  onChange={(event) => {
                    const val = event.target.value;
                    setEducationLevels(
                      typeof val === 'string' ? val.split(',').map(Number) : (val as number[]),
                    );
                  }}
                  input={<OutlinedInput label="Jenjang Layanan (Dinamis)" />}
                  renderValue={(selected) =>
                    levelOptions
                      .filter((lvl) => selected.includes(lvl.id))
                      .map((lvl) => lvl.name)
                      .join(', ') || 'Belum dipilih'
                  }
                >
                  {levelOptions.map((lvl) => (
                    <MenuItem key={lvl.id} value={lvl.id}>
                      <Checkbox checked={educationLevels.includes(lvl.id)} size="small" />
                      <ListItemText primary={lvl.name} secondary={lvl.code} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Email Resmi Institusi"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={!canEdit || updateMutation.isPending}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Telepon / WhatsApp"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                disabled={!canEdit || updateMutation.isPending}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Kota / Kabupaten"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                disabled={!canEdit || updateMutation.isPending}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Provinsi"
                value={province}
                onChange={(event) => setProvince(event.target.value)}
                disabled={!canEdit || updateMutation.isPending}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                minRows={2}
                label="Alamat"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                disabled={!canEdit || updateMutation.isPending}
              />
            </Grid>
          </Grid>

          {canEdit && (
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                startIcon={<SaveOutlinedIcon />}
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending ? 'Menyimpan...' : 'Simpan Profil Institusi'}
              </Button>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}

/* ==================== TAB 1: CABANG ==================== */

function OrgBranchesTab({ orgId, canEdit }: { orgId: number; canEdit: boolean }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<OrganizationBranchRecord | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState('');

  const branchesQuery = useQuery({
    queryKey: ['org-branches', orgId, debouncedSearch, statusFilter, page, pageSize],
    queryFn: () =>
      listOrgBranches(orgId, {
        search: debouncedSearch || undefined,
        is_active:
          statusFilter === 'all' ? undefined : statusFilter === 'active',
        page,
        page_size: pageSize,
      }),
    placeholderData: keepPreviousData,
  });

  const saveMutation = useMutation({
    mutationFn: () =>
      editing
        ? updateOrgBranch(orgId, editing.id, {
            code: code.trim().toUpperCase(),
            name: name.trim(),
            city: city.trim(),
            address: address.trim(),
            is_active: isActive,
          })
        : createOrgBranch(orgId, {
            code: code.trim().toUpperCase(),
            name: name.trim(),
            city: city.trim(),
            address: address.trim(),
            is_active: isActive,
          }),
    onSuccess: () => {
      setDialogOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['org-branches', orgId] });
      void queryClient.invalidateQueries({ queryKey: ['organization-detail', orgId] });
    },
    onError: (err) => {
      setFormError(getApiErrorMessage(err, 'Gagal menyimpan data cabang.') ?? 'Gagal menyimpan.');
    },
  });

  const openCreate = () => {
    setEditing(null);
    setCode('');
    setName('');
    setCity('');
    setAddress('');
    setIsActive(true);
    setFormError('');
    setDialogOpen(true);
  };

  const openEdit = (branch: OrganizationBranchRecord) => {
    setEditing(branch);
    setCode(branch.code);
    setName(branch.name);
    setCity(branch.city);
    setAddress(branch.address);
    setIsActive(branch.is_active);
    setFormError('');
    setDialogOpen(true);
  };

  const rows = branchesQuery.data?.results ?? [];
  const totalCount = branchesQuery.data?.count ?? 0;

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ mb: 2, justifyContent: 'space-between', alignItems: { sm: 'center' } }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ flex: 1 }}>
          <TextField
            size="small"
            placeholder="Cari kode, nama cabang, atau kota..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            sx={{ minWidth: 260 }}
          />
          <TextField
            select
            size="small"
            label="Status"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as 'all' | 'active' | 'inactive');
              setPage(1);
            }}
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="all">Semua</MenuItem>
            <MenuItem value="active">Aktif</MenuItem>
            <MenuItem value="inactive">Nonaktif</MenuItem>
          </TextField>
        </Stack>

        {canEdit && (
          <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={openCreate}>
            Tambah Cabang
          </Button>
        )}
      </Stack>

      {branchesQuery.isLoading ? (
        <LoadingState message="Memuat daftar cabang..." />
      ) : branchesQuery.isError ? (
        <ErrorState
          message={getApiErrorMessage(branchesQuery.error, 'Gagal memuat cabang.') ?? 'Error'}
        />
      ) : (
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Kode</TableCell>
                  <TableCell>Nama Cabang</TableCell>
                  <TableCell>Kota</TableCell>
                  <TableCell>Alamat</TableCell>
                  <TableCell>Status</TableCell>
                  {canEdit && <TableCell align="right">Aksi</TableCell>}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={canEdit ? 6 : 5} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        Belum ada cabang terdaftar.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700 }}>
                        {row.code}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{row.name}</TableCell>
                      <TableCell>{row.city || '-'}</TableCell>
                      <TableCell>{row.address || '-'}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={row.is_active ? 'Aktif' : 'Nonaktif'}
                          color={row.is_active ? 'success' : 'default'}
                        />
                      </TableCell>
                      {canEdit && (
                        <TableCell align="right">
                          <Tooltip title="Edit cabang">
                            <IconButton size="small" onClick={() => openEdit(row)}>
                              <EditOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Box>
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
        </Card>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editing ? `Edit Cabang ${editing.code}` : 'Tambah Cabang Baru'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack sx={{ gap: 2, pt: 0.5 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField
              required
              label="Kode Cabang"
              placeholder="mis. BDG-UTARA"
              value={code}
              onChange={(event) => setCode(event.target.value)}
            />
            <TextField
              required
              label="Nama Cabang"
              placeholder="mis. Cabang Bandung Utara"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <TextField
              label="Kota / Kabupaten"
              value={city}
              onChange={(event) => setCity(event.target.value)}
            />
            <TextField
              multiline
              minRows={2}
              label="Alamat"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
            />
            {editing && (
              <FormControlLabel
                control={
                  <Switch
                    checked={isActive}
                    onChange={(event) => setIsActive(event.target.checked)}
                  />
                }
                label="Cabang aktif"
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDialogOpen(false)} disabled={saveMutation.isPending}>
            Batal
          </Button>
          <Button
            variant="contained"
            disabled={!code.trim() || !name.trim() || saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            {saveMutation.isPending ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

/* ==================== TAB 2: ANGGOTA & IMPORT CSV ==================== */

function OrgMembersTab({ org, canEdit }: { org: OrganizationRecord; canEdit: boolean }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const [roleFilter, setRoleFilter] = useState<OrgRole | ''>('');
  const [branchFilter, setBranchFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [importOpen, setImportOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<OrganizationMemberRecord | null>(null);
  const [identifier, setIdentifier] = useState('');
  const [role, setRole] = useState<OrgRole>('STUDENT');
  const [branchId, setBranchId] = useState<string>('');
  const [memberCode, setMemberCode] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState('');

  const branchesQuery = useQuery({
    queryKey: ['org-branches-options', org.id],
    queryFn: () => listOrgBranches(org.id, { page: 1, page_size: 100 }),
    staleTime: 60_000,
  });

  const classesQuery = useQuery({
    queryKey: ['org-classes-options', org.id],
    queryFn: () => listOrgClasses(org.id, { page: 1, page_size: 100, is_active: true }),
    staleTime: 60_000,
  });

  const membersQuery = useQuery({
    queryKey: [
      'org-members',
      org.id,
      debouncedSearch,
      roleFilter,
      branchFilter,
      statusFilter,
      page,
      pageSize,
    ],
    queryFn: () =>
      listOrgMembers(org.id, {
        search: debouncedSearch || undefined,
        role: roleFilter || undefined,
        branch_id: branchFilter ? Number(branchFilter) : undefined,
        is_active: statusFilter === 'all' ? undefined : statusFilter === 'active',
        page,
        page_size: pageSize,
      }),
    placeholderData: keepPreviousData,
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      if (editing) {
        return updateOrgMember(org.id, editing.id, {
          role,
          branch_id: branchId ? Number(branchId) : null,
          member_code: memberCode.trim(),
          is_active: isActive,
        });
      }
      const trimmed = identifier.trim();
      const isEmail = trimmed.includes('@');
      return addOrgMember(org.id, {
        ...(isEmail ? { email: trimmed } : { username: trimmed }),
        role,
        branch_id: branchId ? Number(branchId) : null,
        member_code: memberCode.trim(),
        is_active: true,
      });
    },
    onSuccess: () => {
      setDialogOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['org-members', org.id] });
      void queryClient.invalidateQueries({ queryKey: ['organization-detail', org.id] });
    },
    onError: (err) => {
      setFormError(getApiErrorMessage(err, 'Gagal menyimpan data anggota.') ?? 'Gagal menyimpan.');
    },
  });

  const openAdd = () => {
    setEditing(null);
    setIdentifier('');
    setRole('STUDENT');
    setBranchId('');
    setMemberCode('');
    setIsActive(true);
    setFormError('');
    setDialogOpen(true);
  };

  const openEdit = (member: OrganizationMemberRecord) => {
    setEditing(member);
    setIdentifier(member.username);
    setRole(member.role);
    setBranchId(member.branch ? String(member.branch) : '');
    setMemberCode(member.member_code);
    setIsActive(member.is_active);
    setFormError('');
    setDialogOpen(true);
  };

  const branches = branchesQuery.data?.results ?? [];
  const rows = membersQuery.data?.results ?? [];
  const totalCount = membersQuery.data?.count ?? 0;

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', lg: 'row' }}
        spacing={1.5}
        sx={{ mb: 2, justifyContent: 'space-between', alignItems: { lg: 'center' } }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ flexWrap: 'wrap' }}>
          <TextField
            size="small"
            placeholder="Cari nama, username, email, NIS/NIP..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            sx={{ minWidth: 250 }}
          />
          <TextField
            select
            size="small"
            label="Role"
            value={roleFilter}
            onChange={(event) => {
              setRoleFilter(event.target.value as OrgRole | '');
              setPage(1);
            }}
            sx={{ minWidth: 170 }}
          >
            <MenuItem value="">Semua Role</MenuItem>
            {ORG_ROLE_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Cabang"
            value={branchFilter}
            onChange={(event) => {
              setBranchFilter(event.target.value);
              setPage(1);
            }}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="">Semua Cabang</MenuItem>
            {branches.map((br) => (
              <MenuItem key={br.id} value={String(br.id)}>
                {br.code} &mdash; {br.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Status"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as 'all' | 'active' | 'inactive');
              setPage(1);
            }}
            sx={{ minWidth: 130 }}
          >
            <MenuItem value="all">Semua</MenuItem>
            <MenuItem value="active">Aktif</MenuItem>
            <MenuItem value="inactive">Nonaktif</MenuItem>
          </TextField>
        </Stack>

        {canEdit && (
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<UploadFileOutlinedIcon />}
              onClick={() => setImportOpen(true)}
            >
              Import CSV
            </Button>
            <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={openAdd}>
              Tambah Anggota
            </Button>
          </Stack>
        )}
      </Stack>

      {membersQuery.isLoading ? (
        <LoadingState message="Memuat daftar anggota institusi..." />
      ) : membersQuery.isError ? (
        <ErrorState
          message={getApiErrorMessage(membersQuery.error, 'Gagal memuat anggota.') ?? 'Error'}
        />
      ) : (
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nama Lengkap</TableCell>
                  <TableCell>Username / Email</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Cabang</TableCell>
                  <TableCell>NIS / NIP</TableCell>
                  <TableCell>Status</TableCell>
                  {canEdit && <TableCell align="right">Aksi</TableCell>}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={canEdit ? 7 : 6} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        Belum ada anggota sesuai filter.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell sx={{ fontWeight: 600 }}>{row.full_name}</TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                          {row.username}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {row.email || '-'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={row.role_label}
                          color={row.role === 'ORG_ADMIN' ? 'primary' : 'default'}
                        />
                      </TableCell>
                      <TableCell>{row.branch_name ? `${row.branch_code} (${row.branch_name})` : '-'}</TableCell>
                      <TableCell>{row.member_code || '-'}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={row.is_active ? 'Aktif' : 'Nonaktif'}
                          color={row.is_active ? 'success' : 'default'}
                        />
                      </TableCell>
                      {canEdit && (
                        <TableCell align="right">
                          <Tooltip title="Edit role / cabang / status">
                            <IconButton size="small" onClick={() => openEdit(row)}>
                              <EditOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Box>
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
        </Card>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editing ? `Edit Anggota: ${editing.full_name}` : 'Tautkan Anggota Existing ke Institusi'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack sx={{ gap: 2, pt: 0.5 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            {!editing && (
              <>
                <Alert severity="info">
                  Masukkan <strong>username atau email</strong> akun GIRAS yang sudah ada. Untuk
                  membuat banyak akun siswa baru sekaligus, gunakan tombol{' '}
                  <strong>Import CSV</strong>.
                </Alert>
                <TextField
                  required
                  label="Username atau Email Akun"
                  placeholder="mis. budi@sekolah.sch.id atau budi_sman1"
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                />
              </>
            )}
            <TextField
              select
              label="Role di Institusi"
              value={role}
              onChange={(event) => setRole(event.target.value as OrgRole)}
            >
              {ORG_ROLE_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Cabang (Opsional)"
              value={branchId}
              onChange={(event) => setBranchId(event.target.value)}
            >
              <MenuItem value="">Pusat / Tanpa Cabang</MenuItem>
              {branches.map((br) => (
                <MenuItem key={br.id} value={String(br.id)}>
                  {br.code} &mdash; {br.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Nomor Induk Anggota (NIS / NIP / ID)"
              value={memberCode}
              onChange={(event) => setMemberCode(event.target.value)}
            />
            {editing && (
              <FormControlLabel
                control={
                  <Switch
                    checked={isActive}
                    onChange={(event) => setIsActive(event.target.checked)}
                  />
                }
                label="Keanggotaan aktif"
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDialogOpen(false)} disabled={saveMutation.isPending}>
            Batal
          </Button>
          <Button
            variant="contained"
            disabled={(!editing && !identifier.trim()) || saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            {saveMutation.isPending ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </DialogActions>
      </Dialog>

      <OrgMemberImportDialog
        open={importOpen}
        orgId={org.id}
        orgCode={org.code}
        classes={classesQuery.data?.results ?? []}
        onClose={() => setImportOpen(false)}
        onImported={() => {
          void queryClient.invalidateQueries({ queryKey: ['org-members', org.id] });
          void queryClient.invalidateQueries({ queryKey: ['org-classes', org.id] });
          void queryClient.invalidateQueries({ queryKey: ['organization-detail', org.id] });
        }}
      />
    </Box>
  );
}

/* ==================== TAB 3: KELAS / BATCH ==================== */

function OrgClassesTab({ orgId, canEdit }: { orgId: number; canEdit: boolean }) {
  const queryClient = useQueryClient();
  const taxonomyQuery = useCatalogTaxonomy();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const [branchFilter, setBranchFilter] = useState('');
  const [groupTypeFilter, setGroupTypeFilter] = useState<ClassGroupType | ''>('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [membersDialogClass, setMembersDialogClass] = useState<ClassGroupRecord | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ClassGroupRecord | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [groupType, setGroupType] = useState<ClassGroupType>('CLASS');
  const [branchId, setBranchId] = useState('');
  const [educationLevelId, setEducationLevelId] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState('');

  const branchesQuery = useQuery({
    queryKey: ['org-branches-options', orgId],
    queryFn: () => listOrgBranches(orgId, { page: 1, page_size: 100 }),
    staleTime: 60_000,
  });

  const classesQuery = useQuery({
    queryKey: ['org-classes', orgId, debouncedSearch, branchFilter, groupTypeFilter, page, pageSize],
    queryFn: () =>
      listOrgClasses(orgId, {
        search: debouncedSearch || undefined,
        branch_id: branchFilter ? Number(branchFilter) : undefined,
        group_type: groupTypeFilter || undefined,
        page,
        page_size: pageSize,
      }),
    placeholderData: keepPreviousData,
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        code: code.trim().toUpperCase(),
        name: name.trim(),
        academic_year: academicYear.trim(),
        group_type: groupType,
        branch: branchId ? Number(branchId) : null,
        education_level: educationLevelId ? Number(educationLevelId) : null,
        is_active: isActive,
      };
      return editing
        ? updateOrgClass(orgId, editing.id, payload)
        : createOrgClass(orgId, payload);
    },
    onSuccess: () => {
      setDialogOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['org-classes', orgId] });
      void queryClient.invalidateQueries({ queryKey: ['org-classes-options', orgId] });
      void queryClient.invalidateQueries({ queryKey: ['organization-detail', orgId] });
    },
    onError: (err) => {
      setFormError(getApiErrorMessage(err, 'Gagal menyimpan data kelas/batch.') ?? 'Gagal menyimpan.');
    },
  });

  const openCreate = () => {
    setEditing(null);
    setCode('');
    setName('');
    setAcademicYear('2026/2027');
    setGroupType('CLASS');
    setBranchId('');
    setEducationLevelId('');
    setIsActive(true);
    setFormError('');
    setDialogOpen(true);
  };

  const openEdit = (cls: ClassGroupRecord) => {
    setEditing(cls);
    setCode(cls.code);
    setName(cls.name);
    setAcademicYear(cls.academic_year);
    setGroupType(cls.group_type);
    setBranchId(cls.branch ? String(cls.branch) : '');
    setEducationLevelId(cls.education_level ? String(cls.education_level) : '');
    setIsActive(cls.is_active);
    setFormError('');
    setDialogOpen(true);
  };

  const branches = branchesQuery.data?.results ?? [];
  const levels = taxonomyQuery.data?.education_levels ?? [];
  const rows = classesQuery.data?.results ?? [];
  const totalCount = classesQuery.data?.count ?? 0;

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={1.5}
        sx={{ mb: 2, justifyContent: 'space-between', alignItems: { md: 'center' } }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <TextField
            size="small"
            placeholder="Cari kode atau nama kelas/batch..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            sx={{ minWidth: 240 }}
          />
          <TextField
            select
            size="small"
            label="Tipe Grup"
            value={groupTypeFilter}
            onChange={(event) => {
              setGroupTypeFilter(event.target.value as ClassGroupType | '');
              setPage(1);
            }}
            sx={{ minWidth: 170 }}
          >
            <MenuItem value="">Semua Tipe</MenuItem>
            {CLASS_GROUP_TYPE_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Cabang"
            value={branchFilter}
            onChange={(event) => {
              setBranchFilter(event.target.value);
              setPage(1);
            }}
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="">Semua Cabang</MenuItem>
            {branches.map((br) => (
              <MenuItem key={br.id} value={String(br.id)}>
                {br.code} &mdash; {br.name}
              </MenuItem>
            ))}
          </TextField>
        </Stack>

        {canEdit && (
          <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={openCreate}>
            Tambah Kelas / Batch
          </Button>
        )}
      </Stack>

      {classesQuery.isLoading ? (
        <LoadingState message="Memuat daftar kelas & batch..." />
      ) : classesQuery.isError ? (
        <ErrorState
          message={getApiErrorMessage(classesQuery.error, 'Gagal memuat kelas.') ?? 'Error'}
        />
      ) : (
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Kode</TableCell>
                  <TableCell>Nama Kelas / Batch</TableCell>
                  <TableCell>Tipe</TableCell>
                  <TableCell>Tahun Ajaran</TableCell>
                  <TableCell>Cabang</TableCell>
                  <TableCell>Jenjang</TableCell>
                  <TableCell align="center">Anggota</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Aksi</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        Belum ada kelas atau batch terdaftar.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700 }}>
                        {row.code}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{row.name}</TableCell>
                      <TableCell>{row.group_type_label}</TableCell>
                      <TableCell>{row.academic_year || '-'}</TableCell>
                      <TableCell>{row.branch_code || '-'}</TableCell>
                      <TableCell>{row.education_level_code || '-'}</TableCell>
                      <TableCell align="center">
                        <Chip size="small" label={row.member_count} />
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={row.is_active ? 'Aktif' : 'Nonaktif'}
                          color={row.is_active ? 'success' : 'default'}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
                          <Tooltip title="Kelola anggota kelas">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => setMembersDialogClass(row)}
                            >
                              <GroupsOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          {canEdit && (
                            <Tooltip title="Edit kelas">
                              <IconButton size="small" onClick={() => openEdit(row)}>
                                <EditOutlinedIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Box>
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
        </Card>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editing ? `Edit Kelas: ${editing.code}` : 'Tambah Kelas / Batch Baru'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack sx={{ gap: 2, pt: 0.5 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                required
                fullWidth
                label="Kode Kelas / Batch"
                placeholder="mis. XII-IPA-1"
                value={code}
                onChange={(event) => setCode(event.target.value)}
              />
              <TextField
                fullWidth
                label="Tahun Ajaran / Periode"
                placeholder="mis. 2026/2027"
                value={academicYear}
                onChange={(event) => setAcademicYear(event.target.value)}
              />
            </Stack>
            <TextField
              required
              label="Nama Kelas / Batch"
              placeholder="mis. Kelas XII IPA 1"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                select
                fullWidth
                label="Tipe Grup"
                value={groupType}
                onChange={(event) => setGroupType(event.target.value as ClassGroupType)}
              >
                {CLASS_GROUP_TYPE_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                fullWidth
                label="Jenjang (Opsional)"
                value={educationLevelId}
                onChange={(event) => setEducationLevelId(event.target.value)}
              >
                <MenuItem value="">Tidak ditentukan</MenuItem>
                {levels.map((lvl) => (
                  <MenuItem key={lvl.id} value={String(lvl.id)}>
                    {lvl.name}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <TextField
              select
              label="Cabang (Opsional)"
              value={branchId}
              onChange={(event) => setBranchId(event.target.value)}
            >
              <MenuItem value="">Pusat / Tanpa Cabang</MenuItem>
              {branches.map((br) => (
                <MenuItem key={br.id} value={String(br.id)}>
                  {br.code} &mdash; {br.name}
                </MenuItem>
              ))}
            </TextField>
            {editing && (
              <FormControlLabel
                control={
                  <Switch
                    checked={isActive}
                    onChange={(event) => setIsActive(event.target.checked)}
                  />
                }
                label="Kelas aktif"
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDialogOpen(false)} disabled={saveMutation.isPending}>
            Batal
          </Button>
          <Button
            variant="contained"
            disabled={!code.trim() || !name.trim() || saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            {saveMutation.isPending ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </DialogActions>
      </Dialog>

      <OrgClassMembersDialog
        open={Boolean(membersDialogClass)}
        orgId={orgId}
        classGroup={membersDialogClass}
        canEdit={canEdit}
        onClose={() => setMembersDialogClass(null)}
      />
    </Box>
  );
}
