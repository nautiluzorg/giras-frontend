import { Box, Button, Chip, Stack, Tooltip, Typography } from '@mui/material';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { Link as RouterLink } from 'react-router-dom';

import cpnsPembekalan from '@/assets/carousel/cpns-pembekalan.webp';
import instansiLan from '@/assets/carousel/instansi-lan.webp';
import kedinasanBimbel from '@/assets/carousel/kedinasan-bimbel.webp';
import mahasiswaLab from '@/assets/carousel/mahasiswa-lab.webp';
import sdBelajarKelompok from '@/assets/carousel/sd-belajar-kelompok.webp';
import smaUjian from '@/assets/carousel/sma-ujian.webp';
import smpKelas from '@/assets/carousel/smp-kelas.webp';

import { formatRupiah, type TryoutPackage } from '../types/billing.types';
import { computeDiscountPercent, getPackageFooterTag } from '../utils/catalogHelpers';

interface VisualCoverTheme {
  image: string;
  gradient: string;
  accent: string;
}

const COVER_THEMES: VisualCoverTheme[] = [
  {
    image: cpnsPembekalan,
    gradient: 'linear-gradient(135deg, rgba(15, 23, 42, 0.78) 0%, rgba(29, 78, 216, 0.58) 100%)',
    accent: '#2563eb',
  },
  {
    image: smaUjian,
    gradient: 'linear-gradient(135deg, rgba(30, 58, 138, 0.76) 0%, rgba(2, 132, 199, 0.56) 100%)',
    accent: '#0284c7',
  },
  {
    image: kedinasanBimbel,
    gradient: 'linear-gradient(135deg, rgba(15, 23, 42, 0.80) 0%, rgba(79, 70, 229, 0.56) 100%)',
    accent: '#4f46e5',
  },
  {
    image: mahasiswaLab,
    gradient: 'linear-gradient(135deg, rgba(15, 23, 42, 0.76) 0%, rgba(15, 118, 110, 0.56) 100%)',
    accent: '#0f766e',
  },
  {
    image: sdBelajarKelompok,
    gradient: 'linear-gradient(135deg, rgba(30, 64, 175, 0.75) 0%, rgba(5, 150, 105, 0.54) 100%)',
    accent: '#059669',
  },
  {
    image: smpKelas,
    gradient: 'linear-gradient(135deg, rgba(30, 41, 59, 0.78) 0%, rgba(37, 99, 235, 0.54) 100%)',
    accent: '#2563eb',
  },
  {
    image: instansiLan,
    gradient: 'linear-gradient(135deg, rgba(15, 23, 42, 0.80) 0%, rgba(14, 116, 144, 0.58) 100%)',
    accent: '#0e7490',
  },
];

function resolveVisualCover(pkg: TryoutPackage): VisualCoverTheme {
  const key = `${pkg.category_code || ''} ${pkg.education_level_code || ''} ${pkg.slug || pkg.code || ''}`.toLowerCase();
  if (key.includes('sd')) return COVER_THEMES[4];
  if (key.includes('smp')) return COVER_THEMES[5];
  if (key.includes('sma') || key.includes('utbk') || key.includes('tka')) return COVER_THEMES[1];
  if (key.includes('kedinasan')) return COVER_THEMES[2];
  if (key.includes('cpns') || key.includes('pppk') || key.includes('skd')) return COVER_THEMES[0];
  if (key.includes('corp') || key.includes('hr') || key.includes('train')) return COVER_THEMES[6];

  let hash = 0;
  const seed = pkg.slug || pkg.code || String(pkg.id);
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return COVER_THEMES[hash % COVER_THEMES.length];
}

export interface PackageCatalogCardProps {
  pkg: TryoutPackage;
  onSelect: (pkg: TryoutPackage) => void;
  compact?: boolean;
}

export default function PackageCatalogCard({
  pkg,
  onSelect,
  compact = false,
}: PackageCatalogCardProps) {
  const cover = resolveVisualCover(pkg);
  const discountPct = computeDiscountPercent(pkg.price_idr, pkg.original_price_idr);
  const footerTag = getPackageFooterTag(pkg);
  const highlights = (pkg.highlights?.length ? pkg.highlights : [pkg.description])
    .filter(Boolean)
    .slice(0, compact ? 2 : 3);

  return (
    <Box
      component="article"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 3.5,
        bgcolor: pkg.is_featured ? '#e8f0fe' : '#f1f5f9',
        p: '7px 7px 2px',
        border: '1px solid',
        borderColor: pkg.is_featured ? '#bfdbfe' : '#e2e8f0',
        transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          borderColor: pkg.is_featured ? '#60a5fa' : '#cbd5e1',
          '& .giras-pkg-inner': {
            boxShadow: '0 16px 34px -16px rgba(15, 23, 42, 0.22)',
          },
        },
      }}
    >
      {/* Inner Elevated White Card */}
      <Box
        className="giras-pkg-inner"
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          bgcolor: '#ffffff',
          borderRadius: 2.5,
          p: 1.25,
          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)',
          transition: 'box-shadow 220ms ease',
        }}
      >
        {/* 16:10 Automatic Visual Cover */}
        <Box
          sx={{
            position: 'relative',
            aspectRatio: '16 / 10',
            width: '100%',
            borderRadius: 2,
            overflow: 'hidden',
            bgcolor: '#e2e8f0',
            backgroundImage: `${cover.gradient}, url(${cover.image})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center 25%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            p: 1.25,
          }}
        >
          {/* Top overlay badges */}
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 0.75 }}>
            <Stack direction="row" sx={{ gap: 0.5, flexWrap: 'wrap' }}>
              {pkg.badge ? (
                <Chip
                  size="small"
                  label={pkg.badge}
                  sx={{
                    height: 22,
                    bgcolor: pkg.is_free ? '#16a34a' : '#2563eb',
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: '0.66rem',
                    boxShadow: '0 4px 10px rgba(15,23,42,.2)',
                  }}
                />
              ) : pkg.is_featured ? (
                <Chip
                  size="small"
                  icon={<StarRoundedIcon sx={{ fontSize: '13px !important', color: '#fde047 !important' }} />}
                  label="Pilihan"
                  sx={{
                    height: 22,
                    bgcolor: 'rgba(15, 23, 42, 0.78)',
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: '0.66rem',
                    backdropFilter: 'blur(6px)',
                  }}
                />
              ) : null}

              {pkg.is_owned && (
                <Chip
                  size="small"
                  icon={<CheckCircleOutlinedIcon sx={{ fontSize: '13px !important', color: '#fff !important' }} />}
                  label="Aktif"
                  sx={{
                    height: 22,
                    bgcolor: '#15803d',
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: '0.66rem',
                  }}
                />
              )}
            </Stack>

            {discountPct && !pkg.is_free && (
              <Chip
                size="small"
                label={`Hemat ${discountPct}%`}
                sx={{
                  height: 22,
                  bgcolor: '#fef08a',
                  color: '#854d0e',
                  fontWeight: 900,
                  fontSize: '0.66rem',
                }}
              />
            )}
          </Stack>

          {/* Bottom glass stats bar on cover */}
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              alignSelf: 'flex-start',
              gap: 1.25,
              px: 1.1,
              py: 0.45,
              borderRadius: 1.5,
              bgcolor: 'rgba(15, 23, 42, 0.66)',
              backdropFilter: 'blur(6px)',
              color: '#f8fafc',
            }}
          >
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.45, fontSize: '0.68rem', fontWeight: 700 }}>
              <MenuBookOutlinedIcon sx={{ fontSize: 13, color: '#93c5fd' }} />
              <span>{pkg.exam_count} modul</span>
            </Box>
            <Box component="span" sx={{ opacity: 0.45, fontSize: '0.68rem' }}>
              •
            </Box>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.45, fontSize: '0.68rem', fontWeight: 700 }}>
              <AccessTimeOutlinedIcon sx={{ fontSize: 13, color: '#fde68a' }} />
              <span>{pkg.duration_days > 0 ? `${pkg.duration_days} hari` : 'Selamanya'}</span>
            </Box>
          </Box>
        </Box>

        {/* Card Content Body */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', px: 0.75, pt: 1.5, pb: 0.5 }}>
          {pkg.assessment_status_label && (
            <Typography
              variant="caption"
              sx={{
                display: 'inline-flex',
                alignSelf: 'flex-start',
                px: 1,
                py: 0.25,
                mb: 0.75,
                borderRadius: 1,
                bgcolor: '#eff6ff',
                color: '#1d4ed8',
                fontWeight: 700,
                fontSize: '0.66rem',
              }}
            >
              {pkg.assessment_status_label}
            </Typography>
          )}

          <Typography
            component="h3"
            sx={{
              fontWeight: 800,
              fontSize: '0.98rem',
              lineHeight: 1.35,
              letterSpacing: '-0.02em',
              color: '#0f172a',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              minHeight: '2.7em',
            }}
          >
            {pkg.title}
          </Typography>

          {pkg.subtitle && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                mt: 0.5,
                lineHeight: 1.5,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {pkg.subtitle}
            </Typography>
          )}

          {highlights.length > 0 && (
            <Stack sx={{ gap: 0.55, mt: 1.25 }}>
              {highlights.map((item, idx) => (
                <Stack key={idx} direction="row" sx={{ gap: 0.75, alignItems: 'flex-start' }}>
                  <CheckCircleOutlinedIcon
                    sx={{ fontSize: 14, color: '#16a34a', mt: '2px', flexShrink: 0 }}
                  />
                  <Typography
                    variant="caption"
                    sx={{
                      color: '#334155',
                      lineHeight: 1.4,
                      display: '-webkit-box',
                      WebkitLineClamp: 1,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {item}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          )}

          {pkg.effective_disclaimer && (
            <Tooltip title={pkg.effective_disclaimer} placement="top" arrow>
              <Typography
                variant="caption"
                sx={{
                  mt: 1.25,
                  color: '#64748b',
                  fontSize: '0.68rem',
                  lineHeight: 1.4,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {pkg.effective_disclaimer}
              </Typography>
            </Tooltip>
          )}

          {/* Price + Action Row */}
          <Stack
            direction="row"
            sx={{
              mt: 'auto',
              pt: 1.75,
              borderTop: '1px solid #f1f5f9',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: 1,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              {pkg.original_price_idr && pkg.original_price_idr > pkg.price_idr && (
                <Typography
                  variant="caption"
                  sx={{
                    display: 'block',
                    textDecoration: 'line-through',
                    color: '#94a3b8',
                    fontSize: '0.72rem',
                    lineHeight: 1.2,
                  }}
                >
                  {formatRupiah(pkg.original_price_idr)}
                </Typography>
              )}
              <Typography
                sx={{
                  fontWeight: 900,
                  fontSize: '1.08rem',
                  letterSpacing: '-0.02em',
                  color: pkg.is_free ? '#15803d' : '#0f172a',
                  lineHeight: 1.25,
                }}
              >
                {formatRupiah(pkg.price_idr)}
              </Typography>
            </Box>

            {pkg.is_owned ? (
              <Button
                component={RouterLink}
                to="/exams"
                size="small"
                variant="outlined"
                color="success"
                endIcon={<ArrowForwardOutlinedIcon sx={{ fontSize: 15 }} />}
                sx={{
                  borderRadius: 2,
                  fontWeight: 800,
                  px: 1.4,
                  py: 0.6,
                  fontSize: '0.76rem',
                  whiteSpace: 'nowrap',
                }}
              >
                Buka Ujian
              </Button>
            ) : (
              <Button
                size="small"
                variant="contained"
                onClick={() => onSelect(pkg)}
                endIcon={<ArrowForwardOutlinedIcon sx={{ fontSize: 15 }} />}
                sx={{
                  borderRadius: 2,
                  fontWeight: 800,
                  px: 1.5,
                  py: 0.65,
                  fontSize: '0.76rem',
                  whiteSpace: 'nowrap',
                  background: pkg.is_free
                    ? 'linear-gradient(180deg, #16a34a, #15803d)'
                    : 'linear-gradient(180deg, #2563eb, #1d4ed8)',
                  boxShadow: pkg.is_free
                    ? '0 6px 14px -8px rgba(22, 163, 74, 0.7)'
                    : '0 6px 14px -8px rgba(37, 99, 235, 0.7)',
                }}
              >
                {pkg.is_free ? 'Ambil Gratis' : 'Pilih Paket'}
              </Button>
            )}
          </Stack>
        </Box>
      </Box>

      {/* Bottom Sunken Tray Category · Level Strip (Zenko-inspired) */}
      <Typography
        sx={{
          px: 1,
          pt: 0.9,
          pb: 0.75,
          textAlign: 'center',
          fontSize: '0.67rem',
          fontWeight: 800,
          letterSpacing: '0.13em',
          color: pkg.is_featured ? '#1e40af' : '#64748b',
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {footerTag}
      </Typography>
    </Box>
  );
}
