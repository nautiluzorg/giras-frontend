import { useMemo, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useNavigate } from 'react-router-dom';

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
import { formatRupiah, type TryoutPackage } from '@/domains/billing/types/billing.types';

export default function ProductCatalogPage() {
  usePageMeta({
    title: 'Katalog Paket Tryout & Kode Akses',
    description:
      'Pilih paket simulasi persiapan gratis & berbayar lintas jenjang dan kategori ujian, atau klaim kode akses institusi mitra GIRAS.',
  });

  const navigate = useNavigate();
  const isAuthenticated = Boolean(useAuthStore((state) => state.accessToken));

  const [search, setSearch] = useState('');
  const [categoryCode, setCategoryCode] = useState('');
  const [educationLevelCode, setEducationLevelCode] = useState('');
  const [pricingFilter, setPricingFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [selectedPackage, setSelectedPackage] = useState<TryoutPackage | null>(null);
  const [redeemOpen, setRedeemOpen] = useState(false);

  const taxonomyQuery = useCatalogTaxonomy();
  const packagesQuery = useQuery({
    queryKey: ['billing-packages'],
    queryFn: () => listPackages(),
  });

  const categoryFilters = useMemo(() => {
    const dynamicCategories = taxonomyQuery.data?.exam_categories ?? [];
    return [
      { code: '', label: 'Semua Kategori' },
      ...dynamicCategories.map((cat) => ({ code: cat.code.toUpperCase(), label: cat.name })),
    ];
  }, [taxonomyQuery.data?.exam_categories]);

  const educationLevelFilters = useMemo(() => {
    const dynamicLevels = taxonomyQuery.data?.education_levels ?? [];
    return [
      { code: '', label: 'Semua Jenjang' },
      ...dynamicLevels.map((lvl) => ({ code: lvl.code.toUpperCase(), label: lvl.name })),
    ];
  }, [taxonomyQuery.data?.education_levels]);

  const filteredPackages = useMemo(() => {
    const list = packagesQuery.data ?? [];
    const q = search.trim().toLowerCase();
    return list.filter((pkg) => {
      const matchCategory =
        !categoryCode || (pkg.category_code || '').toUpperCase() === categoryCode;
      const matchLevel =
        !educationLevelCode ||
        (pkg.education_level_code || '').toUpperCase() === educationLevelCode;
      const matchPricing =
        pricingFilter === 'all' ||
        (pricingFilter === 'free' && pkg.is_free) ||
        (pricingFilter === 'paid' && !pkg.is_free);
      const matchSearch =
        !q ||
        `${pkg.title} ${pkg.subtitle} ${pkg.category_name} ${pkg.education_level_name ?? ''} ${pkg.code}`
          .toLowerCase()
          .includes(q);
      return matchCategory && matchLevel && matchPricing && matchSearch;
    });
  }, [categoryCode, educationLevelCode, packagesQuery.data, pricingFilter, search]);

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

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8f9ff', pb: 8 }}>
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 55%, #0284c7 100%)',
          color: '#ffffff',
          py: { xs: 4, md: 5.5 },
          borderBottom: '1px solid rgba(255,255,255,0.18)',
          boxShadow: '0 10px 30px -12px rgba(29, 78, 216, 0.4)',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            right: -60,
            top: -60,
            width: 280,
            height: 280,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.12)',
            filter: 'blur(32px)',
            pointerEvents: 'none',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            left: '28%',
            bottom: -90,
            width: 240,
            height: 240,
            borderRadius: '50%',
            bgcolor: 'rgba(250,204,21,0.18)',
            filter: 'blur(36px)',
            pointerEvents: 'none',
          }}
        />
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            sx={{
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
              gap: 2,
              mb: 3,
            }}
          >
            <Button
              component={RouterLink}
              to={isAuthenticated ? '/app' : '/'}
              startIcon={<ArrowBackOutlinedIcon />}
              sx={{
                color: '#ffffff',
                fontWeight: 700,
                bgcolor: 'rgba(255,255,255,0.12)',
                px: 1.75,
                '&:hover': { bgcolor: 'rgba(255,255,255,0.22)' },
              }}
            >
              {isAuthenticated ? 'Kembali ke Dashboard' : 'Kembali ke Beranda'}
            </Button>
            <Stack direction="row" sx={{ gap: 1.5, flexWrap: 'wrap' }}>
              <Button
                variant="outlined"
                startIcon={<ConfirmationNumberOutlinedIcon />}
                onClick={handleOpenRedeem}
                sx={{
                  borderColor: 'rgba(255,255,255,0.7)',
                  color: '#ffffff',
                  bgcolor: 'rgba(255,255,255,0.1)',
                  fontWeight: 700,
                  '&:hover': {
                    borderColor: '#ffffff',
                    bgcolor: 'rgba(255,255,255,0.22)',
                  },
                }}
              >
                Punya Kode Akses Sekolah/Bimbel?
              </Button>
              {isAuthenticated ? (
                <Button
                  component={RouterLink}
                  to="/orders"
                  variant="contained"
                  startIcon={<ReceiptLongOutlinedIcon />}
                  sx={{
                    bgcolor: '#ffffff',
                    color: '#1d4ed8',
                    fontWeight: 800,
                    '&:hover': { bgcolor: '#eff6ff' },
                  }}
                >
                  Riwayat Pesanan
                </Button>
              ) : (
                <Button
                  component={RouterLink}
                  to="/login"
                  variant="contained"
                  sx={{
                    bgcolor: '#ffffff',
                    color: '#1d4ed8',
                    fontWeight: 800,
                    '&:hover': { bgcolor: '#eff6ff' },
                  }}
                >
                  Masuk / Daftar
                </Button>
              )}
            </Stack>
          </Stack>

          <Chip
            label="KATALOG PAKET TRYOUT GIRAS"
            size="small"
            sx={{
              bgcolor: 'rgba(255,255,255,0.16)',
              color: '#fef08a',
              border: '1px solid rgba(254,240,138,0.4)',
              fontWeight: 800,
              letterSpacing: '.08em',
              mb: 1.5,
            }}
          />
          <Typography
            component="h1"
            variant="h3"
            sx={{
              color: '#ffffff',
              fontWeight: 900,
              letterSpacing: '-.025em',
              lineHeight: 1.2,
              fontSize: { xs: '1.75rem', md: '2.45rem' },
            }}
          >
            Pilih Paket Tryout CPNS, UTBK, Kedinasan &amp; Sekolah
          </Typography>
          <Typography
            sx={{
              color: '#eff6ff',
              maxWidth: 680,
              mt: 1.25,
              lineHeight: 1.7,
              fontSize: { xs: '0.95rem', md: '1.05rem' },
            }}
          >
            Mulai langsung dengan paket gratis, tukarkan kode akses sekolah/bimbel, atau aktifkan
            paket intensif dengan voucher diskon dan konfirmasi transfer yang transparan.
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            borderRadius: 3,
            border: '1px solid #e2e8f0',
            mb: 3,
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            sx={{ gap: 2, alignItems: { xs: 'stretch', md: 'center' } }}
          >
            <TextField
              fullWidth
              size="small"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari paket tryout (mis. CPNS, UTBK, Gratis)..."
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchOutlinedIcon color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <TextField
              select
              size="small"
              label="Tipe Harga"
              value={pricingFilter}
              onChange={(event) => setPricingFilter(event.target.value as 'all' | 'free' | 'paid')}
              sx={{ minWidth: 180 }}
            >
              <MenuItem value="all">Semua Harga</MenuItem>
              <MenuItem value="free">Gratis</MenuItem>
              <MenuItem value="paid">Berbayar</MenuItem>
            </TextField>
          </Stack>

          <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap', mt: 2 }}>
            {categoryFilters.map((item) => {
              const active = categoryCode === item.code;
              return (
                <Chip
                  key={`cat-${item.code || 'ALL'}`}
                  label={item.label}
                  clickable
                  color={active ? 'primary' : 'default'}
                  variant={active ? 'filled' : 'outlined'}
                  onClick={() => setCategoryCode(item.code)}
                  sx={{ fontWeight: 700 }}
                />
              );
            })}
          </Stack>

          {educationLevelFilters.length > 1 && (
            <Stack direction="row" sx={{ gap: 0.75, flexWrap: 'wrap', mt: 1.25 }}>
              {educationLevelFilters.map((item) => {
                const active = educationLevelCode === item.code;
                return (
                  <Chip
                    key={`lvl-${item.code || 'ALL'}`}
                    size="small"
                    label={item.label}
                    clickable
                    color={active ? 'secondary' : 'default'}
                    variant={active ? 'filled' : 'outlined'}
                    onClick={() => setEducationLevelCode(item.code)}
                    sx={{ fontWeight: 700 }}
                  />
                );
              })}
            </Stack>
          )}
        </Paper>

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
          <Alert severity="info" sx={{ borderRadius: 3 }}>
            Belum ada paket yang cocok dengan filter pencarian Anda.
          </Alert>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
              gap: 3,
            }}
          >
            {filteredPackages.map((pkg) => (
              <Card
                key={pkg.id}
                elevation={0}
                sx={{
                  borderRadius: 4,
                  border: '1px solid',
                  borderColor: pkg.is_featured ? '#2563eb' : '#e2e8f0',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'transform 160ms ease, box-shadow 160ms ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 12px 28px rgba(15, 23, 42, .08)',
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Stack
                    direction="row"
                    sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1.5 }}
                  >
                    <Stack direction="row" sx={{ gap: 0.75, flexWrap: 'wrap' }}>
                      {pkg.badge && (
                        <Chip
                          size="small"
                          label={pkg.badge}
                          color={pkg.is_free ? 'success' : 'primary'}
                          sx={{ fontWeight: 800, fontSize: 11 }}
                        />
                      )}
                      {pkg.category_code && (
                        <Chip
                          size="small"
                          label={pkg.category_code}
                          variant="outlined"
                          sx={{ fontWeight: 700, fontSize: 11 }}
                        />
                      )}
                      {pkg.assessment_status_label && (
                        <Chip
                          size="small"
                          label={pkg.assessment_status_label}
                          color="info"
                          variant="outlined"
                          sx={{ fontWeight: 700, fontSize: 11 }}
                        />
                      )}
                    </Stack>
                    {pkg.is_owned && (
                      <Chip
                        size="small"
                        icon={<CheckCircleOutlinedIcon />}
                        label="Sudah Aktif"
                        color="success"
                        variant="outlined"
                        sx={{ fontWeight: 700 }}
                      />
                    )}
                  </Stack>

                  <Typography variant="h6" sx={{ fontWeight: 900, color: '#0f172a', lineHeight: 1.3 }}>
                    {pkg.title}
                  </Typography>
                  {pkg.subtitle && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mt: 0.75, lineHeight: 1.55 }}
                    >
                      {pkg.subtitle}
                    </Typography>
                  )}

                  <Divider sx={{ my: 2 }} />

                  <Stack sx={{ gap: 0.85 }}>
                    {(pkg.highlights?.length ? pkg.highlights : [pkg.description])
                      .filter(Boolean)
                      .map((item, idx) => (
                        <Stack key={idx} direction="row" sx={{ gap: 1, alignItems: 'flex-start' }}>
                          <CheckCircleOutlinedIcon
                            sx={{ fontSize: 17, color: '#16a34a', mt: 0.25 }}
                          />
                          <Typography variant="body2" sx={{ color: '#334155', lineHeight: 1.45 }}>
                            {item}
                          </Typography>
                        </Stack>
                      ))}
                  </Stack>

                  <Box sx={{ mt: 2, p: 1.25, borderRadius: 2, bgcolor: '#eff4ff' }}>
                    <Typography
                      variant="caption"
                      sx={{ fontWeight: 700, color: '#1e40af', display: 'block' }}
                    >
                      Termasuk {pkg.exam_count} modul ujian • Masa aktif{' '}
                      {pkg.duration_days > 0 ? `${pkg.duration_days} hari` : 'Selamanya'}
                    </Typography>
                    {pkg.effective_disclaimer && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: 'block', mt: 0.5, lineHeight: 1.4 }}
                      >
                        {pkg.effective_disclaimer}
                      </Typography>
                    )}
                  </Box>
                </CardContent>

                <Box sx={{ px: 3, pb: 3, pt: 0 }}>
                  <Divider sx={{ mb: 2 }} />
                  <Stack
                    direction="row"
                    sx={{ justifyContent: 'space-between', alignItems: 'flex-end', gap: 1.5 }}
                  >
                    <Box>
                      {pkg.original_price_idr && pkg.original_price_idr > pkg.price_idr && (
                        <Typography
                          variant="caption"
                          sx={{
                            textDecoration: 'line-through',
                            color: 'text.secondary',
                            display: 'block',
                          }}
                        >
                          {formatRupiah(pkg.original_price_idr)}
                        </Typography>
                      )}
                      <Typography
                        variant="h5"
                        sx={{ fontWeight: 900, color: pkg.is_free ? '#15803d' : '#0037b0' }}
                      >
                        {formatRupiah(pkg.price_idr)}
                      </Typography>
                    </Box>

                    {pkg.is_owned ? (
                      <Button
                        component={RouterLink}
                        to="/exams"
                        variant="outlined"
                        color="success"
                        endIcon={<ArrowForwardOutlinedIcon />}
                      >
                        Buka Ujian
                      </Button>
                    ) : (
                      <Button
                        variant="contained"
                        onClick={() => handleOpenCheckout(pkg)}
                        endIcon={<ArrowForwardOutlinedIcon />}
                      >
                        {pkg.is_free ? 'Ambil Gratis' : 'Pilih Paket'}
                      </Button>
                    )}
                  </Stack>
                </Box>
              </Card>
            ))}
          </Box>
        )}
      </Container>

      <PackageCheckoutDialog
        key={selectedPackage?.id ?? 'closed'}
        selectedPackage={selectedPackage}
        onClose={() => setSelectedPackage(null)}
      />

      <RedeemAccessCodeDialog open={redeemOpen} onClose={() => setRedeemOpen(false)} />
    </Box>
  );
}
