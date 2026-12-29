import { useState } from 'react';
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom';

import { Alert, Box, Button } from '@mui/material';
import LockResetOutlinedIcon from '@mui/icons-material/LockResetOutlined';

import ErrorBoundary from '@/components/ui/ErrorBoundary';
import { INTERNAL_STAFF_ROLES } from '@/core/auth/auth.types';
import { useAuthStore, userHasAnyRole } from '@/core/auth/authStore';
import { useActiveOrganization } from '@/domains/organization/hooks/useOrganizations';
import { hasOrgRole, ORG_STAFF_ROLES } from '@/domains/organization/types/organization.types';

import AppSidebar, { DRAWER_WIDTH } from './AppSidebar';
import BackOfficeTopBar from './BackOfficeTopBar';
import TopNavbar from './TopNavbar';
import { PUBLIC_NAVBAR_HEIGHT } from './publicNav';

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const { activeOrg } = useActiveOrganization();
  const isInternalStaff = userHasAnyRole(user, INTERNAL_STAFF_ROLES);
  const isOrgStaff = Boolean(activeOrg && hasOrgRole(activeOrg.my_role, ORG_STAFF_ROLES, false));
  const isBackOfficeUser = isInternalStaff || isOrgStaff;
  const mustChangePassword = Boolean(user?.profile?.must_change_password);
  const isOnProfilePage = location.pathname === '/profile';

  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: '#f8f9ff' }}>
      {isBackOfficeUser ? (
        <BackOfficeTopBar
          onOpenAppSidebar={() => setMobileOpen(true)}
          activeOrgName={activeOrg?.name}
        />
      ) : (
        <TopNavbar onOpenAppSidebar={() => setMobileOpen(true)} />
      )}
      <AppSidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
      <Box sx={{ minHeight: '100dvh', ml: { xs: 0, md: `${DRAWER_WIDTH}px` }, minWidth: 0 }}>
        <Box
          component="main"
          sx={{
            minHeight: '100dvh',
            pt: { xs: `${PUBLIC_NAVBAR_HEIGHT + 16}px`, md: `${PUBLIC_NAVBAR_HEIGHT + 24}px` },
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
