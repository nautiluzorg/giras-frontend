import { useState, type FormEvent } from 'react';

import {
  AppBar,
  Avatar,
  Box,
  IconButton,
  InputAdornment,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';

import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import MenuOutlinedIcon from '@mui/icons-material/MenuOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

import { logoutSession } from '@/core/auth/authApi';
import { useAuthStore } from '@/core/auth/authStore';
import { useOrgContextStore } from '@/domains/organization/stores/orgContextStore';

import { DRAWER_WIDTH } from './AppSidebar';
import { PUBLIC_NAVBAR_HEIGHT } from './publicNav';
import PublicNavLinks from './PublicNavLinks';

interface AppHeaderProps {
  onOpenMenu: () => void;
}

export default function AppHeader({ onOpenMenu }: AppHeaderProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const clearOrgContext = useOrgContextStore((state) => state.clearOrgContext);

  const displayName = user?.profile?.full_name?.trim() || user?.username || 'Pengguna GIRAS';
  const ROLE_LABELS: Record<string, string> = {
    Participant: 'Peserta',
    Author: 'Penulis Soal',
    Reviewer: 'Penelaah',
    Admin: 'Admin',
  };
  const roleLabel = user?.roles?.length
    ? user.roles.map((r) => ROLE_LABELS[r] ?? r).join(' • ')
    : 'Terautentikasi';
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const [headerSearch, setHeaderSearch] = useState('');

  const handleHeaderSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = headerSearch.trim();
    if (trimmed) {
      navigate(`/exams?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/exams');
    }
  };

  const handleLogout = async () => {
    await logoutSession(refreshToken);
    clearAuth();
    clearOrgContext();
    queryClient.clear();
    navigate('/login', { replace: true });
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        left: { xs: 0, md: DRAWER_WIDTH },
        width: { xs: '100%', md: `calc(100% - ${DRAWER_WIDTH}px)` },
        bgcolor: 'rgba(255,255,255,.95)',
        color: '#0f172a',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid #e2e8f0',
        boxShadow: '0 2px 10px rgba(15,23,42,.04)',
      }}
    >
      <Toolbar sx={{ minHeight: `${PUBLIC_NAVBAR_HEIGHT}px !important`, px: { xs: 2, md: 3 }, gap: 2 }}>
        <IconButton
          onClick={onOpenMenu}
          aria-label="Buka menu navigasi"
          sx={{ display: { xs: 'inline-flex', md: 'none' }, color: '#434655' }}
        >
          <MenuOutlinedIcon />
        </IconButton>

        <Box
          component="form"
          onSubmit={handleHeaderSearchSubmit}
          sx={{ width: { xs: '100%', sm: 220, xl: 260 }, flexShrink: 1 }}
        >
          <TextField
            fullWidth
            size="small"
            value={headerSearch}
            onChange={(event) => setHeaderSearch(event.target.value)}
            placeholder="Cari tryout atau ujian..."
            sx={{
              '& .MuiOutlinedInput-root': {
                border: 0,
                bgcolor: '#eff4ff',
                borderRadius: 3,
                '& fieldset': { border: 0 },
              },
            }}
            slotProps={{
              htmlInput: {
                'aria-label': 'Cari judul tryout atau ujian',
              },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlinedIcon sx={{ color: '#434655' }} />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Box>

        <Box sx={{ mx: 'auto' }}>
          <PublicNavLinks />
        </Box>

        <Box sx={{ flex: { xs: 0, sm: 1, lg: 0 } }} />

        <Tooltip title="Buka Pengaturan Profil">
          <Box
            component="button"
            type="button"
            onClick={() => navigate('/profile')}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              pl: { xs: 0, sm: 1 },
              pr: 0.5,
              py: 0.5,
              borderRadius: 99,
              bgcolor: '#eff4ff',
              border: 0,
              cursor: 'pointer',
              color: 'inherit',
              transition: 'background-color 150ms ease',
              '&:hover': { bgcolor: '#dae2fd' },
            }}
          >
            <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'right', pl: 1 }}>
              <Typography sx={{ fontSize: 12, fontWeight: 700, lineHeight: 1.15 }}>
                {displayName}
              </Typography>
              <Typography sx={{ color: '#434655', fontSize: 10, lineHeight: 1.15 }}>
                {roleLabel}
              </Typography>
            </Box>
            <Avatar
              src={user?.profile?.avatar_url || undefined}
              alt={displayName}
              sx={{
                width: 36,
                height: 36,
                bgcolor: '#1d4ed8',
                fontSize: 13,
                fontWeight: 800,
                border: '2px solid #dbeafe',
              }}
            >
              {initials}
            </Avatar>
          </Box>
        </Tooltip>

        <Tooltip title="Keluar (Logout)">
          <IconButton onClick={handleLogout} sx={{ color: '#434655' }} aria-label="Logout">
            <LogoutOutlinedIcon />
          </IconButton>
        </Tooltip>
      </Toolbar>
    </AppBar>
  );
}
