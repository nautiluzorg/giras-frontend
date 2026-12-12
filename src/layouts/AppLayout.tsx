import { useState } from 'react';
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom';

import { Alert, Box, Button } from '@mui/material';
import LockResetOutlinedIcon from '@mui/icons-material/LockResetOutlined';

import ErrorBoundary from '@/components/ui/ErrorBoundary';
import { useAuthStore } from '@/core/auth/authStore';

import AppHeader from './AppHeader';
import AppSidebar, { DRAWER_WIDTH } from './AppSidebar';

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const mustChangePassword = Boolean(user?.profile?.must_change_password);
  const isOnProfilePage = location.pathname === '/profile';

  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: '#f8f9ff' }}>
      <AppSidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
      <Box sx={{ minHeight: '100dvh', ml: { xs: 0, md: `${DRAWER_WIDTH}px` }, minWidth: 0 }}>
        <AppHeader onOpenMenu={() => setMobileOpen(true)} />
        <Box
          component="main"
          sx={{
            minHeight: '100dvh',
            pt: { xs: '80px', md: '88px' },
            pb: { xs: 2, md: 3 },
            px: { xs: 2, md: 3, lg: 4 },
            overflowX: 'hidden',
          }}
        >
          {mustChangePassword && (
            <Alert
              severity="warning"
              icon={<LockResetOutlinedIcon />}
              sx={{ mb: 2.5, borderRadius: 3, border: '1px solid #f59e0b' }}
              action={
                !isOnProfilePage ? (
                  <Button
                    component={RouterLink}
                    to="/profile#change-password"
                    color="warning"
                    variant="contained"
                    size="small"
                    sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}
                  >
                    Ubah Password
                  </Button>
                ) : undefined
              }
            >
              <strong>Keamanan Akun:</strong> Akun Anda masih menggunakan password sementara dari
              institusi. Harap segera ganti kata sandi Anda pada menu{' '}
              <strong>Pengaturan Profil &rarr; Ubah Password</strong>.
            </Alert>
          )}
          <ErrorBoundary key={location.pathname} inline>
            <Outlet />
          </ErrorBoundary>
        </Box>
      </Box>
    </Box>
  );
}
