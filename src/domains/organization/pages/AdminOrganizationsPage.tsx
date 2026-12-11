import { useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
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
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import PageHeader from '@/components/ui/PageHeader';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useDebouncedValue } from '@/core/hooks/useDebouncedValue';
import { useCatalogTaxonomy } from '@/domains/assessment/catalog/hooks/useCatalogTaxonomy';

import {
  createAdminOrgSubscription,
  createAdminSubscriptionPlan,
  createOrganization,
  listAdminOrgSubscriptions,
  listAdminSubscriptionPlans,
  listOrganizations,
  updateAdminOrgSubscription,
  updateAdminSubscriptionPlan,
  updateOrganization,
} from '../api/organizationApi';
import {
  BILLING_CYCLE_OPTIONS,
  ORG_TYPE_OPTIONS,
  SUBSCRIPTION_STATUS_OPTIONS,
  type BillingCycle,
  type OrganizationRecord,
  type OrganizationSubscriptionRecord,
  type OrgType,
  type SubscriptionPlanRecord,
  type SubscriptionStatus,
} from '../types/organization.types';
import { formatIdrCurrency } from '../utils/orgHelpers';

function toLocalDateTimeInput(isoString: string | null | undefined): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function fromLocalDateTimeInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

function parseOptionalInt(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : null;
}

export default function AdminOrganizationsPage() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <Box sx={{ pb: 6 }}>
      <PageHeader
        title="Institusi & Langganan B2B"
        description="Kelola tenant sekolah/bimbel, katalog paket lisensi B2B (SubscriptionPlan), dan langganan aktif beserta override kuota."
      />

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mt: 3, mb: 3 }}>
        <Tabs value={activeTab} onChange={(_, next: number) => setActiveTab(next)} variant="scrollable">
          <Tab label="Daftar Institusi (Tenant)" />
          <Tab label="Paket Langganan B2B" />
          <Tab label="Langganan Institusi" />
        </Tabs>
      </Box>

      {activeTab === 0 && <AdminOrganizationsTab />}
      {activeTab === 1 && <AdminSubscriptionPlansTab />}
      {activeTab === 2 && <AdminOrgSubscriptionsTab />}
    </Box>
  );
}

/* ==================== TAB 0: DAFTAR INSTITUSI ==================== */

function AdminOrganizationsTab() {
  const queryClient = useQueryClient();
  const taxonomyQuery = useCatalogTaxonomy();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const [orgTypeFilter, setOrgTypeFilter] = useState<OrgType | ''>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<OrganizationRecord | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [orgType, setOrgType] = useState<OrgType>('SCHOOL');
  const [educationLevels, setEducationLevels] = useState<number[]>([]);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [ownerUserId, setOwnerUserId] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState('');

  const orgsQuery = useQuery({
    queryKey: ['admin-organizations', debouncedSearch, orgTypeFilter, statusFilter, page, pageSize],
    queryFn: () =>
      listOrganizations({
        search: debouncedSearch || undefined,
        org_type: orgTypeFilter || undefined,
        is_active: statusFilter === 'all' ? undefined : statusFilter === 'active',
        page,
        page_size: pageSize,
      }),
    placeholderData: keepPreviousData,
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      if (editing) {
        return updateOrganization(editing.id, {
          name: name.trim(),
          org_type: orgType,
          education_levels: educationLevels,
          email: email.trim(),
          phone: phone.trim(),
          city: city.trim(),
          province: province.trim(),
          is_active: isActive,
        });
      }
      const parsedOwner = ownerUserId.trim() ? Number(ownerUserId.trim()) : null;
      return createOrganization({
        code: code.trim().toUpperCase(),
        name: name.trim(),
        org_type: orgType,
        education_levels: educationLevels,
        email: email.trim(),
        phone: phone.trim(),
        city: city.trim(),
        province: province.trim(),
        owner_user_id: parsedOwner && parsedOwner > 0 ? parsedOwner : null,
      });
    },
    onSuccess: () => {
      setDialogOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['admin-organizations'] });
      void queryClient.invalidateQueries({ queryKey: ['my-organizations'] });
    },
    onError: (err) => {
      setFormError(getApiErrorMessage(err, 'Gagal menyimpan institusi.') ?? 'Gagal menyimpan.');
    },
  });

  const openCreate = () => {
    setEditing(null);
    setCode('');
    setName('');
    setOrgType('SCHOOL');
    setEducationLevels([]);
    setEmail('');
    setPhone('');
    setCity('');
    setProvince('');
    setOwnerUserId('');
    setIsActive(true);
    setFormError('');
    setDialogOpen(true);
  };

  const openEdit = (org: OrganizationRecord) => {
    setEditing(org);
    setCode(org.code);
    setName(org.name);
    setOrgType(org.org_type);
    setEducationLevels(org.education_levels ?? []);
    setEmail(org.email);
    setPhone(org.phone);
    setCity(org.city);
    setProvince(org.province);
    setOwnerUserId('');
    setIsActive(org.is_active);
    setFormError('');
    setDialogOpen(true);
  };

  const levels = taxonomyQuery.data?.education_levels ?? [];
  const rows = orgsQuery.data?.results ?? [];
  const totalCount = orgsQuery.data?.count ?? 0;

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
            placeholder="Cari kode, nama institusi, atau kota..."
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
            label="Jenis"
            value={orgTypeFilter}
            onChange={(event) => {
              setOrgTypeFilter(event.target.value as OrgType | '');
              setPage(1);
            }}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="">Semua Jenis</MenuItem>
            {ORG_TYPE_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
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
            sx={{ minWidth: 140 }}
          >
            <MenuItem value="all">Semua</MenuItem>
            <MenuItem value="active">Aktif</MenuItem>
            <MenuItem value="inactive">Nonaktif</MenuItem>
          </TextField>
        </Stack>

        <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={openCreate}>
          Buat Institusi Baru
        </Button>
      </Stack>

      {orgsQuery.isLoading ? (
        <LoadingState message="Memuat daftar institusi..." />
      ) : orgsQuery.isError ? (
        <ErrorState
          message={getApiErrorMessage(orgsQuery.error, 'Gagal memuat institusi.') ?? 'Error'}
        />
      ) : (
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Kode</TableCell>
                  <TableCell>Nama Institusi</TableCell>
                  <TableCell>Jenis</TableCell>
                  <TableCell>Kota / Provinsi</TableCell>
                  <TableCell align="center">Cabang / Anggota / Kelas</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Aksi</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        Belum ada institusi terdaftar.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((org) => (
                    <TableRow key={org.id} hover>
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700 }}>
                        {org.code}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{org.name}</TableCell>
                      <TableCell>{org.org_type_label}</TableCell>
                      <TableCell>
                        {[org.city, org.province].filter(Boolean).join(', ') || '-'}
                      </TableCell>
                      <TableCell align="center">
                        {org.branch_count} / {org.member_count} / {org.class_count}
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={org.is_active ? 'Aktif' : 'Nonaktif'}
                          color={org.is_active ? 'success' : 'default'}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
                          <Tooltip title="Buka Portal Institusi">
                            <IconButton
                              size="small"
                              color="primary"
                              component={RouterLink}
                              to={`/org/${org.id}/manage`}
                            >
                              <OpenInNewOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Lihat Langganan & Kuota">
                            <IconButton
                              size="small"
                              component={RouterLink}
                              to={`/org/${org.id}/subscription`}
                            >
                              <CardMembershipOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Edit Institusi">
                            <IconButton size="small" onClick={() => openEdit(org)}>
                              <EditOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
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
          {editing ? `Edit Institusi ${editing.code}` : 'Buat Institusi Baru'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack sx={{ gap: 2, pt: 0.5 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                required
                fullWidth
                label="Kode Unik"
                placeholder="mis. SMAN1-BDG"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                disabled={Boolean(editing)}
              />
              <TextField
                select
                fullWidth
                label="Jenis Institusi"
                value={orgType}
                onChange={(event) => setOrgType(event.target.value as OrgType)}
              >
                {ORG_TYPE_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <TextField
              required
              label="Nama Institusi"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <FormControl fullWidth>
              <InputLabel id="admin-org-levels-label">Jenjang Layanan (Dinamis)</InputLabel>
              <Select
                labelId="admin-org-levels-label"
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
                  levels
                    .filter((lvl) => selected.includes(lvl.id))
                    .map((lvl) => lvl.name)
                    .join(', ') || 'Belum dipilih'
                }
              >
                {levels.map((lvl) => (
                  <MenuItem key={lvl.id} value={lvl.id}>
                    <Checkbox checked={educationLevels.includes(lvl.id)} size="small" />
                    <ListItemText primary={lvl.name} secondary={lvl.code} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                fullWidth
                label="Email Institusi"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <TextField
                fullWidth
                label="Telepon"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
              />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                fullWidth
                label="Kota"
                value={city}
                onChange={(event) => setCity(event.target.value)}
              />
              <TextField
                fullWidth
                label="Provinsi"
                value={province}
                onChange={(event) => setProvince(event.target.value)}
              />
            </Stack>
            {!editing && (
              <TextField
                type="number"
                label="ID User Admin Awal (Opsional)"
                helperText="Jika diisi, user tersebut otomatis ditautkan sebagai ORG_ADMIN."
                value={ownerUserId}
                onChange={(event) => setOwnerUserId(event.target.value)}
              />
            )}
            {editing && (
              <FormControlLabel
                control={
                  <Switch
                    checked={isActive}
                    onChange={(event) => setIsActive(event.target.checked)}
                  />
                }
                label="Institusi aktif"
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
            disabled={(!editing && !code.trim()) || !name.trim() || saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            {saveMutation.isPending ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

/* ==================== TAB 1: PAKET LANGGANAN B2B ==================== */

function AdminSubscriptionPlansTab() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<SubscriptionPlanRecord | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('ANNUAL');
  const [priceIdr, setPriceIdr] = useState('0');
  const [maxParticipants, setMaxParticipants] = useState('100');
  const [maxStaff, setMaxStaff] = useState('5');
  const [maxExams, setMaxExams] = useState('0');
  const [storageMb, setStorageMb] = useState('500');
  const [canUsePlatformBank, setCanUsePlatformBank] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [displayOrder, setDisplayOrder] = useState('0');
  const [formError, setFormError] = useState('');

  const plansQuery = useQuery({
    queryKey: ['admin-subscription-plans'],
    queryFn: () => listAdminSubscriptionPlans(),
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        code: code.trim().toUpperCase(),
        name: name.trim(),
        description: description.trim(),
        billing_cycle: billingCycle,
        price_idr: Math.max(0, Number(priceIdr) || 0),
        max_active_participants: Math.max(0, Number(maxParticipants) || 0),
        max_staff_admins: Math.max(0, Number(maxStaff) || 0),
        max_exams: Math.max(0, Number(maxExams) || 0),
        storage_quota_mb: Math.max(0, Number(storageMb) || 0),
        can_use_platform_bank: canUsePlatformBank,
        is_active: isActive,
        display_order: Math.max(0, Number(displayOrder) || 0),
      };
      return editing
        ? updateAdminSubscriptionPlan(editing.id, payload)
        : createAdminSubscriptionPlan(payload);
    },
    onSuccess: () => {
      setDialogOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['admin-subscription-plans'] });
      void queryClient.invalidateQueries({ queryKey: ['public-subscription-plans'] });
    },
    onError: (err) => {
      setFormError(getApiErrorMessage(err, 'Gagal menyimpan paket langganan.') ?? 'Gagal menyimpan.');
    },
  });

  const openCreate = () => {
    setEditing(null);
    setCode('');
    setName('');
    setDescription('');
    setBillingCycle('ANNUAL');
    setPriceIdr('2500000');
    setMaxParticipants('200');
    setMaxStaff('10');
    setMaxExams('0');
    setStorageMb('1024');
    setCanUsePlatformBank(true);
    setIsActive(true);
    setDisplayOrder('0');
    setFormError('');
    setDialogOpen(true);
  };

  const openEdit = (plan: SubscriptionPlanRecord) => {
    setEditing(plan);
    setCode(plan.code);
    setName(plan.name);
    setDescription(plan.description);
    setBillingCycle(plan.billing_cycle);
    setPriceIdr(String(plan.price_idr));
    setMaxParticipants(String(plan.max_active_participants));
    setMaxStaff(String(plan.max_staff_admins));
    setMaxExams(String(plan.max_exams));
    setStorageMb(String(plan.storage_quota_mb));
    setCanUsePlatformBank(plan.can_use_platform_bank);
    setIsActive(plan.is_active);
    setDisplayOrder(String(plan.display_order));
    setFormError('');
    setDialogOpen(true);
  };

  const plans = plansQuery.data ?? [];

  return (
    <Box>
      <Stack direction="row" sx={{ justifyContent: 'flex-end', mb: 2 }}>
        <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={openCreate}>
          Tambah Paket B2B
        </Button>
      </Stack>

      {plansQuery.isLoading ? (
        <LoadingState message="Memuat paket langganan B2B..." />
      ) : plansQuery.isError ? (
        <ErrorState
          message={getApiErrorMessage(plansQuery.error, 'Gagal memuat paket B2B.') ?? 'Error'}
        />
      ) : (
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Kode</TableCell>
                  <TableCell>Nama Paket</TableCell>
                  <TableCell>Siklus</TableCell>
                  <TableCell>Harga</TableCell>
                  <TableCell>Kuota (Peserta / Staf / Ujian)</TableCell>
                  <TableCell>Bank Global</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Aksi</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {plans.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        Belum ada paket langganan B2B.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  plans.map((plan) => (
                    <TableRow key={plan.id} hover>
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700 }}>
                        {plan.code}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{plan.name}</TableCell>
                      <TableCell>{plan.billing_cycle_label}</TableCell>
                      <TableCell>{formatIdrCurrency(plan.price_idr)}</TableCell>
                      <TableCell>
                        {plan.max_active_participants || '∞'} / {plan.max_staff_admins || '∞'} /{' '}
                        {plan.max_exams || '∞'}
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={plan.can_use_platform_bank ? 'Ya' : 'Tidak'}
                          color={plan.can_use_platform_bank ? 'success' : 'default'}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={plan.is_active ? 'Aktif' : 'Nonaktif'}
                          color={plan.is_active ? 'success' : 'default'}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Edit paket">
                          <IconButton size="small" onClick={() => openEdit(plan)}>
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Box>
        </Card>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editing ? `Edit Paket ${editing.code}` : 'Tambah Paket Langganan B2B'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack sx={{ gap: 2, pt: 0.5 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                required
                fullWidth
                label="Kode Paket"
                placeholder="mis. SCHOOL-PRO"
                value={code}
                onChange={(event) => setCode(event.target.value)}
              />
              <TextField
                select
                fullWidth
                label="Siklus Tagihan"
                value={billingCycle}
                onChange={(event) => setBillingCycle(event.target.value as BillingCycle)}
              >
                {BILLING_CYCLE_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <TextField
              required
              label="Nama Paket"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <TextField
              multiline
              minRows={2}
              label="Deskripsi"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                type="number"
                fullWidth
                label="Harga (IDR)"
                value={priceIdr}
                onChange={(event) => setPriceIdr(event.target.value)}
              />
              <TextField
                type="number"
                fullWidth
                label="Urutan Tampil"
                value={displayOrder}
                onChange={(event) => setDisplayOrder(event.target.value)}
              />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                type="number"
                fullWidth
                label="Maks. Peserta (0 = ∞)"
                value={maxParticipants}
                onChange={(event) => setMaxParticipants(event.target.value)}
              />
              <TextField
                type="number"
                fullWidth
                label="Maks. Staf (0 = ∞)"
                value={maxStaff}
                onChange={(event) => setMaxStaff(event.target.value)}
              />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                type="number"
                fullWidth
                label="Maks. Ujian (0 = ∞)"
                value={maxExams}
                onChange={(event) => setMaxExams(event.target.value)}
              />
              <TextField
                type="number"
                fullWidth
                label="Storage MB (0 = ∞)"
                value={storageMb}
                onChange={(event) => setStorageMb(event.target.value)}
              />
            </Stack>
            <FormControlLabel
              control={
                <Switch
                  checked={canUsePlatformBank}
                  onChange={(event) => setCanUsePlatformBank(event.target.checked)}
                />
              }
              label="Izinkan akses baca Bank Soal Global (PLATFORM_PUBLIC)"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={isActive}
                  onChange={(event) => setIsActive(event.target.checked)}
                />
              }
              label="Paket aktif di katalog"
            />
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
            {saveMutation.isPending ? 'Menyimpan...' : 'Simpan Paket'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

/* ==================== TAB 2: LANGGANAN INSTITUSI ==================== */

function AdminOrgSubscriptionsTab() {
  const queryClient = useQueryClient();
  const [orgFilter, setOrgFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<SubscriptionStatus | ''>('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<OrganizationSubscriptionRecord | null>(null);
  const [organizationId, setOrganizationId] = useState('');
  const [planId, setPlanId] = useState('');
  const [subStatus, setSubStatus] = useState<SubscriptionStatus>('ACTIVE');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [seatOverride, setSeatOverride] = useState('');
  const [staffOverride, setStaffOverride] = useState('');
  const [examOverride, setExamOverride] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const orgsOptionsQuery = useQuery({
    queryKey: ['admin-orgs-options'],
    queryFn: () => listOrganizations({ page: 1, page_size: 100 }),
    staleTime: 60_000,
  });

  const plansOptionsQuery = useQuery({
    queryKey: ['admin-subscription-plans'],
    queryFn: () => listAdminSubscriptionPlans(),
    staleTime: 60_000,
  });

  const subsQuery = useQuery({
    queryKey: ['admin-org-subscriptions', orgFilter, statusFilter, page, pageSize],
    queryFn: () =>
      listAdminOrgSubscriptions({
        organization_id: orgFilter ? Number(orgFilter) : undefined,
        status: statusFilter || undefined,
        page,
        page_size: pageSize,
      }),
    placeholderData: keepPreviousData,
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        organization: Number(organizationId),
        plan: Number(planId),
        status: subStatus,
        ...(startsAt ? { starts_at: fromLocalDateTimeInput(startsAt) ?? undefined } : {}),
        ends_at: fromLocalDateTimeInput(endsAt),
        seat_limit_override: parseOptionalInt(seatOverride),
        staff_limit_override: parseOptionalInt(staffOverride),
        exam_limit_override: parseOptionalInt(examOverride),
        notes: notes.trim(),
      };
      return editing
        ? updateAdminOrgSubscription(editing.id, payload)
        : createAdminOrgSubscription(payload);
    },
    onSuccess: () => {
      setDialogOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['admin-org-subscriptions'] });
      void queryClient.invalidateQueries({ queryKey: ['org-subscription-status'] });
    },
    onError: (err) => {
      setFormError(
        getApiErrorMessage(err, 'Gagal menyimpan langganan institusi.') ?? 'Gagal menyimpan.',
      );
    },
  });

  const openCreate = () => {
    setEditing(null);
    setOrganizationId('');
    setPlanId('');
    setSubStatus('ACTIVE');
    setStartsAt(toLocalDateTimeInput(new Date().toISOString()));
    setEndsAt('');
    setSeatOverride('');
    setStaffOverride('');
    setExamOverride('');
    setNotes('');
    setFormError('');
    setDialogOpen(true);
  };

  const openEdit = (sub: OrganizationSubscriptionRecord) => {
    setEditing(sub);
    setOrganizationId(String(sub.organization));
    setPlanId(String(sub.plan));
    setSubStatus(sub.status);
    setStartsAt(toLocalDateTimeInput(sub.starts_at));
    setEndsAt(toLocalDateTimeInput(sub.ends_at));
    setSeatOverride(sub.seat_limit_override !== null ? String(sub.seat_limit_override) : '');
    setStaffOverride(sub.staff_limit_override !== null ? String(sub.staff_limit_override) : '');
    setExamOverride(sub.exam_limit_override !== null ? String(sub.exam_limit_override) : '');
    setNotes(sub.notes);
    setFormError('');
    setDialogOpen(true);
  };

  const orgOptions = orgsOptionsQuery.data?.results ?? [];
  const planOptions = plansOptionsQuery.data ?? [];
  const rows = subsQuery.data?.results ?? [];
  const totalCount = subsQuery.data?.count ?? 0;

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={1.5}
        sx={{ mb: 2, justifyContent: 'space-between', alignItems: { md: 'center' } }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <TextField
            select
            size="small"
            label="Institusi"
            value={orgFilter}
            onChange={(event) => {
              setOrgFilter(event.target.value);
              setPage(1);
            }}
            sx={{ minWidth: 220 }}
          >
            <MenuItem value="">Semua Institusi</MenuItem>
            {orgOptions.map((org) => (
              <MenuItem key={org.id} value={String(org.id)}>
                {org.code} &mdash; {org.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Status"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as SubscriptionStatus | '');
              setPage(1);
            }}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="">Semua Status</MenuItem>
            {SUBSCRIPTION_STATUS_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </TextField>
        </Stack>

        <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={openCreate}>
          Tetapkan Langganan
        </Button>
      </Stack>

      {subsQuery.isLoading ? (
        <LoadingState message="Memuat daftar langganan institusi..." />
      ) : subsQuery.isError ? (
        <ErrorState
          message={getApiErrorMessage(subsQuery.error, 'Gagal memuat langganan.') ?? 'Error'}
        />
      ) : (
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Institusi</TableCell>
                  <TableCell>Paket</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Berlaku</TableCell>
                  <TableCell>Kuota Efektif (Peserta / Staf / Ujian)</TableCell>
                  <TableCell>Valid Sekarang</TableCell>
                  <TableCell align="right">Aksi</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        Belum ada langganan institusi tercatat.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((sub) => (
                    <TableRow key={sub.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {sub.organization_name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {sub.organization_code}
                        </Typography>
                      </TableCell>
                      <TableCell>{sub.plan_detail.name}</TableCell>
                      <TableCell>
                        <Chip size="small" label={sub.status_label} />
                      </TableCell>
                      <TableCell>
                        {new Date(sub.starts_at).toLocaleDateString('id-ID')} &mdash;{' '}
                        {sub.ends_at
                          ? new Date(sub.ends_at).toLocaleDateString('id-ID')
                          : 'Tanpa batas'}
                      </TableCell>
                      <TableCell>
                        {sub.effective_max_participants || '∞'} /{' '}
                        {sub.effective_max_staff || '∞'} / {sub.effective_max_exams || '∞'}
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={sub.is_currently_valid ? 'Ya' : 'Tidak'}
                          color={sub.is_currently_valid ? 'success' : 'default'}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Edit langganan / override kuota">
                          <IconButton size="small" onClick={() => openEdit(sub)}>
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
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
          {editing
            ? `Edit Langganan: ${editing.organization_name}`
            : 'Tetapkan Langganan B2B Institusi'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack sx={{ gap: 2, pt: 0.5 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField
              select
              required
              label="Institusi"
              value={organizationId}
              onChange={(event) => setOrganizationId(event.target.value)}
              disabled={Boolean(editing)}
            >
              {orgOptions.map((org) => (
                <MenuItem key={org.id} value={String(org.id)}>
                  {org.code} &mdash; {org.name}
                </MenuItem>
              ))}
            </TextField>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                select
                required
                fullWidth
                label="Paket Langganan"
                value={planId}
                onChange={(event) => setPlanId(event.target.value)}
              >
                {planOptions.map((plan) => (
                  <MenuItem key={plan.id} value={String(plan.id)}>
                    {plan.code} &mdash; {plan.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                required
                fullWidth
                label="Status"
                value={subStatus}
                onChange={(event) => setSubStatus(event.target.value as SubscriptionStatus)}
              >
                {SUBSCRIPTION_STATUS_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                type="datetime-local"
                fullWidth
                label="Mulai Berlaku"
                slotProps={{ inputLabel: { shrink: true } }}
                value={startsAt}
                onChange={(event) => setStartsAt(event.target.value)}
              />
              <TextField
                type="datetime-local"
                fullWidth
                label="Berakhir (Kosong = Tanpa Batas)"
                slotProps={{ inputLabel: { shrink: true } }}
                value={endsAt}
                onChange={(event) => setEndsAt(event.target.value)}
              />
            </Stack>
            <Typography variant="caption" color="text.secondary">
              Override kuota bersifat opsional. Kosongkan untuk mengikuti batas bawaan paket (isi 0
              untuk tidak dibatasi).
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField
                type="number"
                fullWidth
                label="Override Peserta"
                value={seatOverride}
                onChange={(event) => setSeatOverride(event.target.value)}
              />
              <TextField
                type="number"
                fullWidth
                label="Override Staf"
                value={staffOverride}
                onChange={(event) => setStaffOverride(event.target.value)}
              />
              <TextField
                type="number"
                fullWidth
                label="Override Ujian"
                value={examOverride}
                onChange={(event) => setExamOverride(event.target.value)}
              />
            </Stack>
            <TextField
              multiline
              minRows={2}
              label="Catatan Admin"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDialogOpen(false)} disabled={saveMutation.isPending}>
            Batal
          </Button>
          <Button
            variant="contained"
            disabled={!organizationId || !planId || saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            {saveMutation.isPending ? 'Menyimpan...' : 'Simpan Langganan'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
