import {
  Avatar,
  Box,
  Chip,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { logoutSession } from '@/core/auth/authApi';
import { useAuthStore } from '@/core/auth/authStore';
import { useOrgContextStore } from '@/domains/organization/stores/orgContextStore';

import { DRAWER_WIDTH } from './AppSidebar';
import BrandLogo from './BrandLogo';
import { NAV_COLORS, PUBLIC_NAVBAR_HEIGHT } from './publicNav';

const ROLE_LABELS: Record<string, string> = {
  Participant: 'Peserta',
  Author: 'Penulis Soal',
  Reviewer: 'Penelaah',
  Admin: 'Admin',
};

function resolveBackOfficeSectionTitle(pathname: string): string {
  if (pathname === '/app') return 'Dashboard Operasional';
  if (pathname.startsWith('/staff/ai-generation')) return 'AI Question Generator';
  if (pathname.startsWith('/staff/questions')) return 'Bank Soal & Review';
  if (pathname.startsWith('/staff/exams')) return 'Manajemen Ujian & CTT';
  if (pathname.startsWith('/staff/orders')) return 'Verifikasi Pembayaran';
  if (pathname.startsWith('/staff/billing')) return 'Operasional Billing & Paket';
  if (pathname.startsWith('/staff/organizations')) return 'Manajemen Organisasi B2B';
  if (pathname.startsWith('/staff/audit-logs')) return 'Audit Log Sistem';
  if (pathname.includes('/recruitment')) return 'Portal Rekrutmen Corporate';
  if (pathname.includes('/training')) return 'Portal Training & Kursus';
  if (pathname.includes('/monitor')) return 'Live Proctor Console';
  if (pathname.includes('/grading')) return 'Antrean Koreksi Uraian';
  if (pathname.includes('/reports')) return 'Laporan Akademik Institusi';
  if (pathname.includes('/subscription')) return 'Langganan & Kuota Institusi';
  if (pathname.includes('/questions')) return 'Bank Soal Institusi';
  if (pathname.includes('/exams')) return 'Ujian & Sesi';
  if (pathname.includes('/manage')) return 'Manajemen Organisasi';
  if (pathname.startsWith('/profile')) return 'Pengaturan Profil';
  if (pathname.startsWith('/orders')) return 'Riwayat Pesanan';
  return 'Workspace Internal';
}

interface BackOfficeTopBarProps {
  onOpenAppSidebar: () => void;
  activeOrgName?: string | null;
}

export default function BackOfficeTopBar({
  onOpenAppSidebar,
  activeOrgName,
}: BackOfficeTopBarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const refreshToken = useAuthStore((state) => state.refreshToken);
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const clearOrgContext = useOrgContextStore((state) => state.clearOrgContext);

  const displayName = user?.profile?.full_name?.trim() || user?.username || 'Staff GIRAS';
  const roleLabel = user?.roles?.length
    ? user.roles.map((r) => ROLE_LABELS[r] ?? r).join(' • ')
    : 'Back Office';
  const avatarUrl = user?.profile?.avatar_url?.trim() || undefined;
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const sectionTitle = resolveBackOfficeSectionTitle(location.pathname);

  const handleLogout = async () => {
    await logoutSession(refreshToken);
    clearAuth();
    clearOrgContext();
    queryClient.clear();
    navigate('/login', { replace: true });
  };

  return (
    <Box
      component="header"
      aria-label="Navigasi back office"
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1201,
        height: PUBLIC_NAVBAR_HEIGHT,
        bgcolor: '#ffffff',
        borderBottom: `1px solid ${NAV_COLORS.line}`,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      {/* Left Brand Area aligned cleanly with Desktop Sidebar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          px: { xs: 2, md: 3 },
          width: { xs: 'auto', md: DRAWER_WIDTH },
          flexShrink: 0,
          borderRight: { xs: 'none', md: `1px solid ${NAV_COLORS.line}` },
          height: '100%',
        }}
      >
        <IconButton
          onClick={onOpenAppSidebar}
          aria-label="Buka sidebar dashboard"
          sx={{
            display: { xs: 'inline-flex', md: 'none' },
            ml: -1,
            width: 40,
            height: 40,
            borderRadius: 1.5,
            color: NAV_COLORS.muted,
            '&:hover': { bgcolor: NAV_COLORS.surfaceAlt, color: NAV_COLORS.ink },
          }}
        >
          <MenuIcon />
        </IconButton>

        <Box
          component={Link}
          to="/app"
          aria-label="GIRAS Back Office"
          sx={{
            textDecoration: 'none',
            color: 'inherit',
            display: 'inline-flex',
            alignItems: 'center',
          }}
        >
          <BrandLogo />
        </Box>
      </Box>

      {/* Main Top Bar Area: Context Title + Account Controls */}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          px: { xs: 1.5, md: 3, lg: 4 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        {/* Workspace Indicator & Active Page Title */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
          <Chip
            size="small"
            icon={<AdminPanelSettingsOutlinedIcon sx={{ fontSize: '15px !important', color: `${NAV_COLORS.primary} !important` }} />}
            label="Back Office"
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              height: 26,
              bgcolor: NAV_COLORS.primarySoft,
              color: NAV_COLORS.primary,
              fontWeight: 700,
              fontSize: '0.72rem',
              letterSpacing: '0.02em',
              flexShrink: 0,
            }}
          />

          <Typography
            sx={{
              display: { xs: 'none', md: 'block' },
              fontSize: '0.94rem',
              fontWeight: 600,
              color: NAV_COLORS.ink,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {sectionTitle}
          </Typography>

          {activeOrgName && location.pathname.startsWith('/org/') && (
            <Chip
              size="small"
              label={activeOrgName}
              variant="outlined"
              sx={{
                display: { xs: 'none', lg: 'inline-flex' },
                height: 24,
                borderColor: NAV_COLORS.line,
                color: NAV_COLORS.muted,
                fontWeight: 600,
                fontSize: '0.72rem',
                maxWidth: 220,
              }}
            />
          )}
        </Box>

        {/* Right Controls: Public Site Escape Icon + Profile Pill + Logout */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
          <Tooltip title="Lihat Situs Publik">
            <IconButton
              component={Link}
              to="/"
              aria-label="Lihat Situs Publik"
              sx={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                color: NAV_COLORS.muted,
                '&:hover': { bgcolor: NAV_COLORS.surfaceAlt, color: NAV_COLORS.ink },
              }}
            >
              <PublicOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Pengaturan Profil">
            <Box
              component="button"
              type="button"
              onClick={() => navigate('/profile')}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                pl: { xs: 0.35, sm: 1.25 },
                pr: 0.4,
                py: 0.4,
                borderRadius: 99,
                bgcolor: NAV_COLORS.surfaceAlt,
                border: `1px solid ${NAV_COLORS.line}`,
                cursor: 'pointer',
                color: 'inherit',
                transition: 'background-color 150ms ease, border-color 150ms ease',
                '&:hover': { bgcolor: '#eef1f6', borderColor: '#cbd5e1' },
              }}
            >
              <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'right', pl: 0.25 }}>
                <Typography sx={{ fontSize: 12, fontWeight: 600, lineHeight: 1.15, color: NAV_COLORS.ink }}>
                  {displayName}
                </Typography>
                <Typography sx={{ color: NAV_COLORS.muted, fontSize: 10.5, lineHeight: 1.15 }}>
                  {roleLabel}
                </Typography>
              </Box>
              <Avatar
                src={avatarUrl}
                alt={displayName}
                sx={{
                  width: 34,
                  height: 34,
                  bgcolor: NAV_COLORS.primary,
                  fontSize: 12,
                  fontWeight: 700,
                  border: '2px solid #ffffff',
                }}
              >
                {initials}
              </Avatar>
            </Box>
          </Tooltip>

          <Tooltip title="Keluar (Logout)">
            <IconButton
              onClick={handleLogout}
              aria-label="Logout"
              sx={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                color: NAV_COLORS.muted,
                '&:hover': { bgcolor: NAV_COLORS.surfaceAlt, color: NAV_COLORS.ink },
              }}
            >
              <LogoutOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );
}
