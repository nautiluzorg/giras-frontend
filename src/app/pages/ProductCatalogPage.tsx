import { useMemo, useState } from 'react';

import {
  Box,
  Button,
  Checkbox,
  Chip,
  Collapse,
  Divider,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import ExpandMoreOutlinedIcon from '@mui/icons-material/ExpandMoreOutlined';
import FilterListOutlinedIcon from '@mui/icons-material/FilterListOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import SortOutlinedIcon from '@mui/icons-material/SortOutlined';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import { usePageMeta } from '@/components/ui/usePageMeta';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useAuthStore } from '@/core/auth/authStore';
import { useCatalogTaxonomy } from '@/domains/assessment/catalog/hooks/useCatalogTaxonomy';
import { listPackages } from '@/domains/billing/api/billingApi';
import {
  PackageCheckoutDialog,
  RedeemAccessCodeDialog,
} from '@/domains/billing/components/CatalogDialogs';
import PackageCatalogCard from '@/domains/billing/components/PackageCatalogCard';
import type { TryoutPackage } from '@/domains/billing/types/billing.types';
import {
  CATALOG_SORT_OPTIONS,
  computeFacetCounts,
  filterAndSortPackages,
  PRICE_BUCKET_OPTIONS,
  type CatalogFilterState,
  type CatalogSortKey,
  type PriceBucketKey,
} from '@/domains/billing/utils/catalogHelpers';
import { PUBLIC_CONTAINER_SX } from '@/layouts/publicNav';

interface FacetOption {
  value: string;
  label: string;
  count: number;
}

function FilterGroup({
  title,
  defaultOpen = true,
  options,
  selected,
  onToggle,
}: {
  title: string;
  defaultOpen?: boolean;
  options: FacetOption[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  const [open, setOpen] = useState(defaultOpen);

  if (options.length === 0) return null;

  return (
    <Box sx={{ borderTop: '1px solid #e2e8f0', py: 1.75 }}>
      <Box
        component="button"
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        sx={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          border: 0,
          bgcolor: 'transparent',
          p: 0,
          py: 0.25,
          cursor: 'pointer',
          textAlign: 'left',
          color: 'inherit',
        }}
      >
        <Typography
          sx={{
            fontSize: '0.72rem',
            fontWeight: 800,
            letterSpacing: '0.12em',
            color: '#64748b',
            textTransform: 'uppercase',
          }}
        >
          {title}
        </Typography>
        <ExpandMoreOutlinedIcon
          sx={{
            fontSize: 18,
            color: '#64748b',
            transform: open ? 'rotate(0deg)' : 'rotate(-90deg)',
            transition: 'transform 180ms ease',
          }}
        />
      </Box>

      <Collapse in={open}>
        <Stack sx={{ mt: 1, gap: 0.25 }}>
          {options.map((opt) => {
            const checked = selected.includes(opt.value);
            const disabled = opt.count === 0 && !checked;
            return (
              <Box
                key={opt.value}
                component="label"
                sx={{
                  mx: -0.75,
                  px: 0.75,
                  py: 0.45,
                  borderRadius: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  opacity: disabled ? 0.45 : 1,
                  bgcolor: checked ? '#eff6ff' : 'transparent',
                  transition: 'background-color 150ms ease',
                  '&:hover': disabled ? undefined : { bgcolor: checked ? '#dbeafe' : '#f8fafc' },
                }}
              >
                <Checkbox
                  size="small"
                  checked={checked}
                  disabled={disabled}
                  onChange={() => onToggle(opt.value)}
                  sx={{ p: 0.25 }}
                />
                <Typography
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    fontSize: '0.86rem',
                    fontWeight: checked ? 700 : 500,
                    color: checked ? '#1d4ed8' : '#334155',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {opt.label}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    color: checked ? '#1d4ed8' : '#94a3b8',
                    fontVariantNumeric: 'tabular-nums',
                    flexShrink: 0,
                  }}
                >
                  {opt.count}
                </Typography>
              </Box>
            );
          })}
        </Stack>
      </Collapse>
    </Box>
  );
}

export default function ProductCatalogPage() {
  usePageMeta({
    title: 'Katalog Paket Tryout & Kode Akses',
    description:
      'Pilih paket simulasi persiapan gratis & berbayar lintas jenjang dan kategori ujian, atau klaim kode akses institusi mitra GIRAS.',
  });

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get('search') ?? '';
  const urlCategory = (searchParams.get('category') ?? '').trim().toUpperCase();
  const isAuthenticated = Boolean(useAuthStore((state) => state.accessToken));

  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  const [prevUrlCategory, setPrevUrlCategory] = useState(urlCategory);

  const [search, setSearch] = useState(urlSearch);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    urlCategory ? [urlCategory] : [],
  );
  const [selectedLevels, setSelectedLevels] = useState<string[]>([]);
  const [selectedPriceBuckets, setSelectedPriceBuckets] = useState<PriceBucketKey[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<CatalogSortKey>('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [selectedPackage, setSelectedPackage] = useState<TryoutPackage | null>(null);
  const [redeemOpen, setRedeemOpen] = useState(false);

  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearch(urlSearch);
  }
  if (urlCategory !== prevUrlCategory) {
    setPrevUrlCategory(urlCategory);
    setSelectedCategories(urlCategory ? [urlCategory] : []);
  }

  const taxonomyQuery = useCatalogTaxonomy();
  const packagesQuery = useQuery({
    queryKey: ['billing-packages'],
    queryFn: () => listPackages(),
  });

  const allPackages = useMemo(() => packagesQuery.data ?? [], [packagesQuery.data]);

  const filterState: CatalogFilterState = useMemo(
    () => ({
      search,
      categories: selectedCategories,
      educationLevels: selectedLevels,
      priceBuckets: selectedPriceBuckets,
      assessmentStatuses: selectedStatuses,
      sortBy,
    }),
    [search, selectedCategories, selectedLevels, selectedPriceBuckets, selectedStatuses, sortBy],
  );

  const filteredPackages = useMemo(
    () => filterAndSortPackages(allPackages, filterState),
    [allPackages, filterState],
  );

  const facetCounts = useMemo(
    () => computeFacetCounts(allPackages, filterState),
    [allPackages, filterState],
  );

  const categoryOptions: FacetOption[] = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of taxonomyQuery.data?.exam_categories ?? []) {
      map.set(cat.code.toUpperCase(), cat.name);
    }
    for (const pkg of allPackages) {
      const code = (pkg.category_code || '').toUpperCase();
      if (code && !map.has(code)) {
        map.set(code, pkg.category_name || code);
      }
    }
    return Array.from(map.entries()).map(([code, label]) => ({
      value: code,
      label,
      count: facetCounts.categories[code] ?? 0,
    }));
  }, [allPackages, facetCounts, taxonomyQuery.data?.exam_categories]);

  const educationLevelOptions: FacetOption[] = useMemo(() => {
    const map = new Map<string, string>();
    for (const lvl of taxonomyQuery.data?.education_levels ?? []) {
      map.set(lvl.code.toUpperCase(), lvl.name);
    }
    for (const pkg of allPackages) {
      const code = (pkg.education_level_code || '').toUpperCase();
      if (code && !map.has(code)) {
        map.set(code, pkg.education_level_name || code);
      }
    }
    return Array.from(map.entries()).map(([code, label]) => ({
      value: code,
      label,
      count: facetCounts.educationLevels[code] ?? 0,
    }));
  }, [allPackages, facetCounts, taxonomyQuery.data?.education_levels]);

  const priceOptions: FacetOption[] = useMemo(
    () =>
      PRICE_BUCKET_OPTIONS.map((opt) => ({
        value: opt.key,
        label: opt.label,
        count: facetCounts.priceBuckets[opt.key] ?? 0,
      })),
    [facetCounts],
  );

  const statusOptions: FacetOption[] = useMemo(() => {
    const map = new Map<string, string>();
    for (const pkg of allPackages) {
      const code = (pkg.assessment_status || '').toUpperCase();
      if (code && !map.has(code)) {
        map.set(code, pkg.assessment_status_label || code);
      }
    }
    return Array.from(map.entries()).map(([code, label]) => ({
      value: code,
      label,
      count: facetCounts.assessmentStatuses[code] ?? 0,
    }));
  }, [allPackages, facetCounts]);

  const toggleItem = <T extends string>(
    value: T,
    setter: React.Dispatch<React.SetStateAction<T[]>>,
  ) => {
    setter((prev) => (prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]));
  };

  const activeFilterCount =
    selectedCategories.length +
    selectedLevels.length +
    selectedPriceBuckets.length +
    selectedStatuses.length +
    (search.trim() ? 1 : 0);

  const resetAllFilters = () => {
    setSearch('');
    setSelectedCategories([]);
    setSelectedLevels([]);
    setSelectedPriceBuckets([]);
    setSelectedStatuses([]);
    setSortBy('featured');
  };

  const handleOpenCheckout = (pkg: TryoutPackage) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/packages' } });
      return;
    }
    setSelectedPackage(pkg);
  };

  const handleOpenRedeem = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/packages' } });
      return;
    }
    setRedeemOpen(true);
  };

  const activeChips: { key: string; label: string; onDelete: () => void }[] = [
    ...(search.trim()
      ? [{ key: 'search', label: `Cari: "${search.trim()}"`, onDelete: () => setSearch('') }]
      : []),
    ...selectedCategories.map((code) => ({
      key: `cat-${code}`,
      label: categoryOptions.find((c) => c.value === code)?.label ?? code,
      onDelete: () => toggleItem(code, setSelectedCategories),
    })),
    ...selectedLevels.map((code) => ({
      key: `lvl-${code}`,
      label: educationLevelOptions.find((l) => l.value === code)?.label ?? code,
      onDelete: () => toggleItem(code, setSelectedLevels),
    })),
    ...selectedPriceBuckets.map((bucket) => ({
      key: `price-${bucket}`,
      label: PRICE_BUCKET_OPTIONS.find((p) => p.key === bucket)?.label ?? bucket,
      onDelete: () => toggleItem(bucket, setSelectedPriceBuckets),
    })),
    ...selectedStatuses.map((status) => ({
      key: `status-${status}`,
      label: statusOptions.find((s) => s.value === status)?.label ?? status,
      onDelete: () => toggleItem(status, setSelectedStatuses),
    })),
  ];

  const filterSidebarContent = (
    <Paper
      component="aside"
      aria-label="Filter paket tryout"
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 3.5,
        border: '1px solid #e2e8f0',
        bgcolor: '#ffffff',
        boxShadow: '0 12px 32px -24px rgba(15, 23, 42, 0.25)',
      }}
    >
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', pb: 1.5 }}>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
          <FilterListOutlinedIcon sx={{ fontSize: 19, color: '#2563eb' }} />
          <Typography sx={{ fontWeight: 800, fontSize: '0.98rem', letterSpacing: '-0.02em' }}>
            Filter
          </Typography>
          {activeFilterCount > 0 && (
            <Chip
              size="small"
              label={activeFilterCount}
              color="primary"
              sx={{ height: 20, fontSize: '0.7rem', fontWeight: 800 }}
            />
          )}
        </Stack>
        {activeFilterCount > 0 && (
          <Button
            size="small"
            onClick={resetAllFilters}
            startIcon={<RestartAltOutlinedIcon sx={{ fontSize: 15 }} />}
            sx={{ fontSize: '0.74rem', fontWeight: 700, minWidth: 0, px: 1 }}
          >
            Reset
          </Button>
        )}
      </Stack>

      <FilterGroup
        title="Kategori Ujian"
        options={categoryOptions}
        selected={selectedCategories}
        onToggle={(val) => toggleItem(val, setSelectedCategories)}
      />

      <FilterGroup
        title="Jenjang Pendidikan"
        options={educationLevelOptions}
        selected={selectedLevels}
        onToggle={(val) => toggleItem(val, setSelectedLevels)}
      />

      <FilterGroup
        title="Harga"
        options={priceOptions}
        selected={selectedPriceBuckets}
        onToggle={(val) => toggleItem(val as PriceBucketKey, setSelectedPriceBuckets)}
      />

      <FilterGroup
        title="Status Asesmen"
        defaultOpen={false}
        options={statusOptions}
        selected={selectedStatuses}
        onToggle={(val) => toggleItem(val, setSelectedStatuses)}
      />

      <Divider sx={{ my: 1.75 }} />

      {/* Compact Access Code Redemption Card inside Sidebar */}
      <Box
        sx={{
          p: 1.75,
          borderRadius: 2.5,
          bgcolor: '#eff6ff',
          border: '1px solid #dbeafe',
        }}
      >
        <Stack direction="row" sx={{ alignItems: 'center', gap: 0.75, mb: 0.5 }}>
          <ConfirmationNumberOutlinedIcon sx={{ fontSize: 17, color: '#1d4ed8' }} />
          <Typography sx={{ fontSize: '0.82rem', fontWeight: 800, color: '#1e3a8a' }}>
            Punya Kode Akses?
          </Typography>
        </Stack>
        <Typography variant="caption" sx={{ display: 'block', color: '#475569', lineHeight: 1.5, mb: 1.25 }}>
          Tukarkan kode akses dari sekolah, bimbel, atau voucher promo untuk langsung mengaktifkan paket.
        </Typography>
        <Button
          fullWidth
          size="small"
          variant="contained"
          onClick={handleOpenRedeem}
          sx={{
            borderRadius: 2,
            fontWeight: 800,
            fontSize: '0.76rem',
            py: 0.75,
            background: 'linear-gradient(180deg, #2563eb, #1d4ed8)',
          }}
        >
          Klaim Kode Akses
        </Button>
      </Box>
    </Paper>
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8fafc', pb: 9 }}>
      <Box sx={{ ...PUBLIC_CONTAINER_SX, pt: { xs: 2.5, md: 4 } }}>
        {/* Main 2-Column Layout (Zenko /paket-inspired) */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '276px minmax(0, 1fr)' },
            gap: { xs: 2.5, md: 4 },
            alignItems: 'start',
          }}
        >
          {/* Left Column: Sticky Filter Sidebar on Desktop, Collapsible Button on Mobile */}
          <Box>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => setMobileFilterOpen((prev) => !prev)}
              aria-expanded={mobileFilterOpen}
              aria-controls="catalog-mobile-filters"
              startIcon={<FilterListOutlinedIcon />}
              endIcon={
                <ExpandMoreOutlinedIcon
                  sx={{
                    transform: mobileFilterOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 180ms ease',
                  }}
                />
              }
              sx={{
                display: { xs: 'flex', md: 'none' },
                justifyContent: 'space-between',
                py: 1.25,
                px: 2,
                borderRadius: 2.5,
                bgcolor: '#ffffff',
                borderColor: '#cbd5e1',
                color: '#0f172a',
                fontWeight: 700,
              }}
            >
              <span>
                Filter Paket{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </span>
            </Button>

            {/* Mobile collapsible sidebar */}
            <Box id="catalog-mobile-filters" sx={{ display: { xs: 'block', md: 'none' }, mt: mobileFilterOpen ? 1.5 : 0 }}>
              <Collapse in={mobileFilterOpen}>{filterSidebarContent}</Collapse>
            </Box>

            {/* Desktop sticky sidebar */}
            <Box
              sx={{
                display: { xs: 'none', md: 'block' },
                position: 'sticky',
                top: 96,
                maxHeight: 'calc(100vh - 112px)',
                overflowY: 'auto',
              }}
            >
              {filterSidebarContent}
            </Box>
          </Box>

          {/* Right Column: Compact Toolbar + Active Chips + Card Grid */}
          <Box sx={{ minWidth: 0 }}>
            {/* Top Toolbar */}
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
                mb: 2.5,
              }}
            >
              <Box>
                <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
                  <AutoAwesomeOutlinedIcon sx={{ fontSize: 22, color: '#2563eb' }} />
                  <Typography
                    component="h1"
                    sx={{
                      fontSize: { xs: '1.25rem', sm: '1.45rem' },
                      fontWeight: 900,
                      letterSpacing: '-0.03em',
                      color: '#0f172a',
                    }}
                  >
                    Temukan Paket Tryoutmu{' '}
                    <Box
                      component="span"
                      aria-live="polite"
                      sx={{ fontWeight: 600, color: '#64748b', fontSize: '1.05rem' }}
                    >
                      ({filteredPackages.length})
                    </Box>
                  </Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                  Simulasi persiapan gratis &amp; berbayar lintas jenjang dengan diagnostik topik lengkap.
                </Typography>
              </Box>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                sx={{ gap: 1.25, width: { xs: '100%', lg: 'auto' }, alignItems: { sm: 'center' } }}
              >
                <TextField
                  size="small"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Cari paket tryout..."
                  sx={{
                    minWidth: { xs: '100%', sm: 240, lg: 260 },
                    '& .MuiOutlinedInput-root': {
                      bgcolor: '#ffffff',
                      borderRadius: 2.5,
                      height: 42,
                    },
                  }}
                  slotProps={{
                    htmlInput: { 'aria-label': 'Cari paket tryout' },
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchOutlinedIcon sx={{ color: '#64748b', fontSize: 19 }} />
                        </InputAdornment>
                      ),
                      endAdornment: search ? (
                        <InputAdornment position="end">
                          <Box
                            component="button"
                            type="button"
                            aria-label="Hapus pencarian"
                            onClick={() => setSearch('')}
                            sx={{
                              border: 0,
                              bgcolor: 'transparent',
                              cursor: 'pointer',
                              display: 'grid',
                              placeItems: 'center',
                              color: '#64748b',
                              p: 0.25,
                            }}
                          >
                            <CloseOutlinedIcon sx={{ fontSize: 16 }} />
                          </Box>
                        </InputAdornment>
                      ) : undefined,
                    },
                  }}
                />

                <TextField
                  select
                  size="small"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value as CatalogSortKey)}
                  sx={{
                    minWidth: { xs: '100%', sm: 205 },
                    '& .MuiOutlinedInput-root': {
                      bgcolor: '#ffffff',
                      borderRadius: 2.5,
                      height: 42,
                      fontWeight: 600,
                      fontSize: '0.86rem',
                    },
                  }}
                  slotProps={{
                    htmlInput: { 'aria-label': 'Urutkan paket' },
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SortOutlinedIcon sx={{ color: '#64748b', fontSize: 18 }} />
                        </InputAdornment>
                      ),
                    },
                  }}
                >
                  {CATALOG_SORT_OPTIONS.map((opt) => (
                    <MenuItem key={opt.key} value={opt.key}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </TextField>

                {isAuthenticated && (
                  <Button
                    component={RouterLink}
                    to="/orders"
                    variant="outlined"
                    size="small"
                    startIcon={<ReceiptLongOutlinedIcon />}
                    sx={{
                      height: 42,
                      px: 1.75,
                      borderRadius: 2.5,
                      bgcolor: '#ffffff',
                      borderColor: '#cbd5e1',
                      color: '#1e293b',
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      '&:hover': { borderColor: '#2563eb', bgcolor: '#eff6ff', color: '#1d4ed8' },
                    }}
                  >
                    Pesanan Saya
                  </Button>
                )}
              </Stack>
            </Box>

            {/* Active Filter Chips Bar */}
            {activeChips.length > 0 && (
              <Stack
                direction="row"
                sx={{
                  gap: 1,
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  mb: 2.5,
                  pb: 2,
                  borderBottom: '1px solid #e2e8f0',
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 700, color: '#64748b', mr: 0.5 }}>
                  Filter aktif:
                </Typography>
                {activeChips.map((chip) => (
                  <Chip
                    key={chip.key}
                    size="small"
                    label={chip.label}
                    onDelete={chip.onDelete}
                    color="primary"
                    variant="outlined"
                    sx={{ bgcolor: '#eff6ff', fontWeight: 700, fontSize: '0.75rem' }}
                  />
                ))}
                <Button
                  size="small"
                  onClick={resetAllFilters}
                  sx={{ fontSize: '0.75rem', fontWeight: 700, ml: 0.5 }}
                >
                  Hapus Semua
                </Button>
              </Stack>
            )}

            {/* Catalog Content Grid */}
            {packagesQuery.isLoading ? (
              <LoadingState message="Memuat katalog paket tryout..." />
            ) : packagesQuery.isError ? (
              <ErrorState
                message={
                  getApiErrorMessage(packagesQuery.error, 'Gagal memuat daftar paket tryout.') ??
                  'Gagal memuat katalog.'
                }
              />
            ) : filteredPackages.length === 0 ? (
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 4, sm: 6 },
                  borderRadius: 3.5,
                  border: '1px dashed #cbd5e1',
                  bgcolor: '#ffffff',
                  textAlign: 'center',
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a' }}>
                  Belum ada paket yang cocok
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, maxWidth: 460, mx: 'auto' }}>
                  Coba ubah kata kunci pencarian atau kurangi filter kategori, jenjang, dan harga
                  yang sedang aktif.
                </Typography>
                {activeFilterCount > 0 && (
                  <Button
                    variant="contained"
                    onClick={resetAllFilters}
                    startIcon={<RestartAltOutlinedIcon />}
                    sx={{ mt: 2.5, borderRadius: 2.5, fontWeight: 800 }}
                  >
                    Tampilkan Semua Paket
                  </Button>
                )}
              </Paper>
            ) : (
              <Box
                component="section"
                aria-label="Daftar paket tryout"
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, minmax(0, 1fr))',
                    lg: 'repeat(3, minmax(0, 1fr))',
                  },
                  gap: 2.5,
                }}
              >
                {filteredPackages.map((pkg) => (
                  <PackageCatalogCard
                    key={pkg.id}
                    pkg={pkg}
                    onSelect={handleOpenCheckout}
                  />
                ))}
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      <PackageCheckoutDialog
        key={selectedPackage?.id ?? 'closed'}
        selectedPackage={selectedPackage}
        onClose={() => setSelectedPackage(null)}
      />

      <RedeemAccessCodeDialog open={redeemOpen} onClose={() => setRedeemOpen(false)} />
    </Box>
  );
}
