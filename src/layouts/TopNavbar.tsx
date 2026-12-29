import { useEffect, useState, type FormEvent } from 'react';

import {
  Avatar,
  Box,
  Button,
  Collapse,
  Divider,
  Drawer,
  IconButton,
  InputAdornment,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { logoutSession } from '@/core/auth/authApi';
import { useAuthStore } from '@/core/auth/authStore';
import { useOrgContextStore } from '@/domains/organization/stores/orgContextStore';

import BrandLogo from './BrandLogo';
import PublicNavLinks, { NavTextLink } from './PublicNavLinks';
import {
  NAV_COLORS,
  PUBLIC_CONTAINER_SX,
  PUBLIC_NAVBAR_HEIGHT,
  PUBLIC_PRIMARY_NAV_ITEMS,
  PUBLIC_SECONDARY_NAV_ITEMS,
} from './publicNav';

const ROLE_LABELS: Record<string, string> = {
  Participant: 'Peserta',
  Author: 'Penulis Soal',
  Reviewer: 'Penelaah',
  Admin: 'Admin',
};

interface TopNavbarProps {
  /** When inside AppLayout on mobile, opens the AppSidebar drawer instead of the public drawer. */
  onOpenAppSidebar?: () => void;
}

export default function TopNavbar({ onOpenAppSidebar }: TopNavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const clearOrgContext = useOrgContextStore((state) => state.clearOrgContext);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 6);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isLoggedIn = Boolean(accessToken);
  const displayName = user?.profile?.full_name?.trim() || user?.username || 'Pengguna GIRAS';
  const roleLabel = user?.roles?.length
    ? user.roles.map((r) => ROLE_LABELS[r] ?? r).join(' • ')
    : 'Terautentikasi';
  const avatarUrl = user?.profile?.avatar_url?.trim() || undefined;
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const isLoginActive = location.pathname === '/login';
  const isRegisterActive = location.pathname === '/register';
  const isDashboardArea =
    location.pathname.startsWith('/app') ||
    location.pathname.startsWith('/exams') ||
    location.pathname.startsWith('/attempts') ||
    location.pathname.startsWith('/orders') ||
    location.pathname.startsWith('/readiness') ||
    location.pathname.startsWith('/profile') ||
    location.pathname.startsWith('/org/') ||
    location.pathname.startsWith('/staff/');

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    const targetPath = isLoggedIn ? '/exams' : '/packages';
    setSearchOpen(false);
    if (trimmed) {
      navigate(`${targetPath}?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(targetPath);
    }
  };

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logoutSession(refreshToken);
    clearAuth();
    clearOrgContext();
    queryClient.clear();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <Box
        component="header"
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1201,
          bgcolor: 'rgba(255, 255, 255, 0.90)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid',
          borderColor: isScrolled || searchOpen ? NAV_COLORS.line : 'rgba(229, 231, 235, 0.55)',
          boxShadow: isScrolled || searchOpen ? '0 6px 24px -16px rgba(22, 22, 26, 0.16)' : 'none',
          transition: 'box-shadow 200ms ease, border-color 200ms ease',
        }}
      >
        <Box
          component="nav"
          aria-label="Navigasi utama"
          sx={{
            ...PUBLIC_CONTAINER_SX,
            height: PUBLIC_NAVBAR_HEIGHT,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          {/* Left: Mobile Trigger + Brand Logo + Primary Menu Links */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              minWidth: 0,
              gap: { xs: 1.25, lg: 7.5, xl: 9.5 },
            }}
          >
            {onOpenAppSidebar ? (
              <IconButton
                onClick={onOpenAppSidebar}
                aria-label="Buka sidebar dashboard"
                sx={{
                  display: { xs: 'inline-flex', md: 'none' },
                  ml: -1,
                  width: 42,
                  height: 42,
                  borderRadius: 1.5,
                  color: NAV_COLORS.muted,
                  '&:hover': { bgcolor: NAV_COLORS.surfaceAlt, color: NAV_COLORS.ink },
                }}
              >
                <MenuIcon />
              </IconButton>
            ) : (
              <IconButton
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Buka menu navigasi"
                sx={{
                  display: { xs: 'inline-flex', lg: 'none' },
                  ml: -1,
                  width: 42,
                  height: 42,
                  borderRadius: 1.5,
                  color: NAV_COLORS.muted,
                  '&:hover': { bgcolor: NAV_COLORS.surfaceAlt, color: NAV_COLORS.ink },
                }}
              >
                <MenuIcon />
              </IconButton>
            )}

            <Box
              component={Link}
              to="/"
              aria-label="GIRAS Beranda"
              sx={{
                textDecoration: 'none',
                color: 'inherit',
                flexShrink: 0,
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              <BrandLogo />
            </Box>

            <PublicNavLinks />
          </Box>

          {/* Right: Secondary Link + Vertical Hairline + Search Icon + Auth/Account Controls */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              flexShrink: 0,
              gap: { xs: 0.75, md: 1.25, lg: 1.5 },
            }}
          >
            {/* Secondary Nav Links (mirrors Zenko's right-side B2B links) */}
            <Box
              sx={{
                display: { xs: 'none', lg: 'flex' },
                alignItems: 'center',
                gap: 3.25,
              }}
            >
              {PUBLIC_SECONDARY_NAV_ITEMS.map((item) => (
                <NavTextLink key={item.to} to={item.to} label={item.label} />
              ))}
            </Box>

            {/* Hairline Vertical Divider */}
            <Box
              aria-hidden="true"
              sx={{
                display: { xs: 'none', lg: 'block' },
                width: '1px',
                height: 20,
                bgcolor: NAV_COLORS.hairline,
                mx: 0.75,
              }}
            />

            {/* Compact Round Search Icon Button (Zenko-style) */}
            <Tooltip title={isLoggedIn ? 'Cari tryout atau ujian' : 'Cari paket tryout'}>
              <IconButton
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-label={isLoggedIn ? 'Cari tryout atau ujian' : 'Cari paket tryout'}
                aria-expanded={searchOpen}
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: '50%',
                  color: searchOpen ? NAV_COLORS.primary : NAV_COLORS.muted,
                  bgcolor: searchOpen ? NAV_COLORS.primarySoft : 'transparent',
                  transition: 'background-color 200ms ease, color 200ms ease',
                  '&:hover': {
                    bgcolor: searchOpen ? NAV_COLORS.primarySoft : NAV_COLORS.surfaceAlt,
                    color: searchOpen ? NAV_COLORS.primary : NAV_COLORS.ink,
                  },
                }}
              >
                {searchOpen ? <CloseIcon fontSize="small" /> : <SearchOutlinedIcon sx={{ fontSize: 21 }} />}
              </IconButton>
            </Tooltip>

            {isLoggedIn ? (
              <>
                <Button
                  component={Link}
                  to="/app"
                  variant={isDashboardArea ? 'contained' : 'text'}
                  size="small"
                  startIcon={<DashboardOutlinedIcon sx={{ fontSize: 18 }} />}
                  sx={{
                    display: { xs: 'none', sm: 'inline-flex' },
                    minHeight: 40,
                    px: 2,
                    borderRadius: 1.5,
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    ...(isDashboardArea
                      ? {
                          color: '#ffffff',
                          border: `1px solid ${NAV_COLORS.primary}`,
                          background: `linear-gradient(180deg, ${NAV_COLORS.primaryLight} 0%, ${NAV_COLORS.primary} 100%)`,
                          boxShadow:
                            'inset 0 1px 0 rgba(255,255,255,0.3), 0 1px 2px rgba(47,111,235,0.25)',
                          '&:hover': {
                            transform: 'translateY(-1px)',
                            background: 'linear-gradient(180deg, #5c93f5 0%, #3878f0 100%)',
                            boxShadow:
                              'inset 0 1px 0 rgba(255,255,255,0.32), 0 8px 18px rgba(47,111,235,0.18)',
                          },
                        }
                      : {
                          color: NAV_COLORS.ink,
                          bgcolor: NAV_COLORS.surfaceAlt,
                          '&:hover': { bgcolor: '#eef1f6', color: NAV_COLORS.primary },
                        }),
                  }}
                >
                  Dashboard
                </Button>

                <Tooltip title="Buka Pengaturan Profil">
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
                    <Box sx={{ display: { xs: 'none', xl: 'block' }, textAlign: 'right', pl: 0.25 }}>
                      <Typography sx={{ fontSize: 12, fontWeight: 600, lineHeight: 1.15, color: NAV_COLORS.ink }}>
                        {displayName}
                      </Typography>
                      <Typography sx={{ color: NAV_COLORS.muted, fontSize: 10, lineHeight: 1.15 }}>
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

                {onOpenAppSidebar && (
                  <IconButton
                    onClick={() => setMobileMenuOpen(true)}
                    aria-label="Buka menu halaman publik"
                    sx={{
                      display: { xs: 'none', md: 'inline-flex', lg: 'none' },
                      width: 40,
                      height: 40,
                      borderRadius: 1.5,
                      color: NAV_COLORS.muted,
                      '&:hover': { bgcolor: NAV_COLORS.surfaceAlt, color: NAV_COLORS.ink },
                    }}
                  >
                    <MenuIcon />
                  </IconButton>
                )}
              </>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 1 } }}>
                <Button
                  component={Link}
                  to="/login"
                  sx={{
                    display: { xs: 'none', sm: 'inline-flex' },
                    minHeight: 40,
                    px: 1.85,
                    borderRadius: 1.5,
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    letterSpacing: '-0.01em',
                    color: isLoginActive ? NAV_COLORS.primary : NAV_COLORS.ink,
                    bgcolor: isLoginActive ? NAV_COLORS.primarySoft : 'transparent',
                    transition: 'background-color 180ms ease, color 180ms ease',
                    '&:hover': {
                      bgcolor: isLoginActive ? NAV_COLORS.primarySoft : NAV_COLORS.surfaceAlt,
                      color: isLoginActive ? NAV_COLORS.primary : NAV_COLORS.ink,
                    },
                  }}
                >
                  Masuk
                </Button>
                <Button
                  component={Link}
                  to="/register"
                  variant="contained"
                  sx={{
                    minHeight: 40,
                    px: { xs: 2, sm: 2.25 },
                    borderRadius: 1.5,
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    letterSpacing: '-0.01em',
                    color: '#ffffff',
                    border: `1px solid ${NAV_COLORS.primary}`,
                    background: isRegisterActive
                      ? 'linear-gradient(180deg, #3878f0 0%, #2557c9 100%)'
                      : `linear-gradient(180deg, ${NAV_COLORS.primaryLight} 0%, ${NAV_COLORS.primary} 100%)`,
                    boxShadow:
                      'inset 0 1px 0 rgba(255,255,255,0.3), 0 1px 2px rgba(47,111,235,0.25)',
                    transition: 'transform 200ms ease, box-shadow 200ms ease, background 200ms ease',
                    '&:hover': {
                      transform: 'translateY(-1px)',
                      background: 'linear-gradient(180deg, #5c93f5 0%, #3878f0 100%)',
                      boxShadow:
                        'inset 0 1px 0 rgba(255,255,255,0.32), 0 8px 18px rgba(47,111,235,0.18)',
                    },
                  }}
                >
                  Daftar
                </Button>
              </Box>
            )}
          </Box>
        </Box>

        {/* Expandable Global Search Bar (triggered by Search Icon) */}
        <Collapse in={searchOpen}>
          <Box
            sx={{
              borderTop: `1px solid ${NAV_COLORS.line}`,
              bgcolor: '#ffffff',
              py: 1.5,
            }}
          >
            <Box
              component="form"
              onSubmit={handleSearchSubmit}
              sx={{
                maxWidth: 720,
                mx: 'auto',
                px: { xs: 2, sm: 3 },
                display: 'flex',
                gap: 1.25,
                alignItems: 'center',
              }}
            >
              <TextField
                fullWidth
                autoFocus={searchOpen}
                size="small"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setSearchOpen(false);
                }}
                placeholder={
                  isLoggedIn
                    ? 'Cari judul tryout, kategori, atau ujian...'
                    : 'Cari paket tryout, kategori ujian, atau kata kunci...'
                }
                sx={{
                  '& .MuiOutlinedInput-root': {
                    height: 42,
                    borderRadius: 2,
                    bgcolor: NAV_COLORS.surfaceAlt,
                    fontSize: '0.9rem',
                    '& fieldset': { borderColor: NAV_COLORS.line },
                    '&:hover fieldset': { borderColor: '#cbd5e1' },
                    '&.Mui-focused fieldset': { borderColor: NAV_COLORS.primary, borderWidth: 1.5 },
                  },
                }}
                slotProps={{
                  htmlInput: {
                    'aria-label': isLoggedIn ? 'Cari judul tryout atau ujian' : 'Cari paket tryout',
                  },
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchOutlinedIcon sx={{ color: NAV_COLORS.muted, fontSize: 19 }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <Button
                type="submit"
                variant="contained"
                sx={{
                  minHeight: 42,
                  px: 2.5,
                  borderRadius: 2,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  background: `linear-gradient(180deg, ${NAV_COLORS.primaryLight} 0%, ${NAV_COLORS.primary} 100%)`,
                }}
              >
                Cari
              </Button>
            </Box>
          </Box>
        </Collapse>
      </Box>

      {/* Responsive Drawer for Public Navigation (< lg) */}
      <Drawer
        anchor="left"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        sx={{ zIndex: 1300 }}
      >
        <Box sx={{ width: 290, p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <BrandLogo />
            <IconButton onClick={() => setMobileMenuOpen(false)} aria-label="Tutup menu">
              <CloseIcon />
            </IconButton>
          </Box>

          <Box sx={{ display: 'grid', gap: 0.5 }}>
            {PUBLIC_PRIMARY_NAV_ITEMS.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Button
                  key={item.to}
                  fullWidth
                  component={Link}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  sx={{
                    justifyContent: 'flex-start',
                    minHeight: 46,
                    px: 1.75,
                    borderRadius: 1.5,
                    color: isActive ? NAV_COLORS.primary : NAV_COLORS.ink,
                    bgcolor: isActive ? NAV_COLORS.primarySoft : 'transparent',
                    fontWeight: isActive ? 600 : 500,
                    '&:hover': { bgcolor: isActive ? NAV_COLORS.primarySoft : NAV_COLORS.surfaceAlt },
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </Box>

          <Divider sx={{ my: 1.5, borderColor: NAV_COLORS.line }} />

          <Box sx={{ display: 'grid', gap: 0.5 }}>
            {PUBLIC_SECONDARY_NAV_ITEMS.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Button
                  key={item.to}
                  fullWidth
                  component={Link}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  sx={{
                    justifyContent: 'flex-start',
                    minHeight: 46,
                    px: 1.75,
                    borderRadius: 1.5,
                    color: isActive ? NAV_COLORS.primary : NAV_COLORS.ink,
                    bgcolor: isActive ? NAV_COLORS.primarySoft : 'transparent',
                    fontWeight: isActive ? 600 : 500,
                    '&:hover': { bgcolor: isActive ? NAV_COLORS.primarySoft : NAV_COLORS.surfaceAlt },
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </Box>

          <Divider sx={{ my: 1.5, borderColor: NAV_COLORS.line }} />

          {isLoggedIn ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Button
                fullWidth
                component={Link}
                to="/app"
                variant="contained"
                startIcon={<DashboardOutlinedIcon />}
                onClick={() => setMobileMenuOpen(false)}
                sx={{
                  minHeight: 44,
                  borderRadius: 1.5,
                  fontWeight: 600,
                  background: `linear-gradient(180deg, ${NAV_COLORS.primaryLight} 0%, ${NAV_COLORS.primary} 100%)`,
                }}
              >
                Dashboard Saya
              </Button>
              <Button
                fullWidth
                component={Link}
                to="/profile"
                variant="outlined"
                onClick={() => setMobileMenuOpen(false)}
                sx={{ minHeight: 44, borderRadius: 1.5, fontWeight: 600 }}
              >
                Pengaturan Profil
              </Button>
              <Button
                fullWidth
                color="error"
                startIcon={<LogoutOutlinedIcon />}
                onClick={handleLogout}
                sx={{ minHeight: 44, borderRadius: 1.5, fontWeight: 600 }}
              >
                Keluar
              </Button>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Button
                fullWidth
                component={Link}
                to="/login"
                variant="outlined"
                onClick={() => setMobileMenuOpen(false)}
                sx={{
                  minHeight: 44,
                  borderRadius: 1.5,
                  borderColor: NAV_COLORS.line,
                  color: NAV_COLORS.ink,
                  fontWeight: 600,
                  '&:hover': { bgcolor: NAV_COLORS.surfaceAlt, borderColor: '#cbd5e1' },
                }}
              >
                Masuk
              </Button>
              <Button
                fullWidth
                component={Link}
                to="/register"
                variant="contained"
                onClick={() => setMobileMenuOpen(false)}
                sx={{
                  minHeight: 44,
                  borderRadius: 1.5,
                  fontWeight: 600,
                  background: `linear-gradient(180deg, ${NAV_COLORS.primaryLight} 0%, ${NAV_COLORS.primary} 100%)`,
                }}
              >
                Daftar
              </Button>
            </Box>
          )}
        </Box>
      </Drawer>
    </>
  );
}
