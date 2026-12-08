import { useEffect, type ReactNode } from 'react';

import { Alert, Box, Button } from '@mui/material';
import { Link as RouterLink, Navigate, Outlet, useLocation } from 'react-router-dom';

import LoadingState from '@/components/ui/LoadingState';

import { fetchCurrentUser } from './authApi';
import type { RoleName, UserProfile } from './auth.types';
import { useAuthStore, userHasAnyRole } from './authStore';

let activeHydrationPromise: Promise<UserProfile> | null = null;

function hydrateCurrentUserOnce(): Promise<UserProfile> {
  if (!activeHydrationPromise) {
    activeHydrationPromise = fetchCurrentUser().finally(() => {
      activeHydrationPromise = null;
    });
  }
  return activeHydrationPromise;
}

export function ProtectedRoute({ children }: { children?: ReactNode }) {
  const location = useLocation();
  const accessToken = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const setHydrating = useAuthStore((state) => state.setHydrating);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  useEffect(() => {
    if (!accessToken || user) {
      return;
    }

    let cancelled = false;
    setHydrating(true);
    hydrateCurrentUserOnce()
      .then((profile) => {
        if (!cancelled) {
          setUser(profile);
          setHydrating(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearAuth();
        }
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken, clearAuth, setHydrating, setUser, user]);

  if (!accessToken) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!user) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 3 }}>
        <LoadingState message="Memverifikasi sesi akun GIRAS..." />
      </Box>
    );
  }

  return children ? <>{children}</> : <Outlet />;
}

export function RoleRoute({
  allowedRoles,
  children,
}: {
  allowedRoles: RoleName[];
  children: ReactNode;
}) {
  const user = useAuthStore((state) => state.user);

  if (!userHasAnyRole(user, allowedRoles)) {
    return (
      <Box sx={{ py: 4 }}>
        <Alert
          severity="warning"
          sx={{ borderRadius: 3 }}
          action={
            <Button component={RouterLink} to="/app" color="inherit" size="small">
              Kembali ke Beranda
            </Button>
          }
        >
          Akun Anda tidak memiliki izin role ({allowedRoles.join(' / ')}) untuk membuka halaman ini.
        </Alert>
      </Box>
    );
  }

  return <>{children}</>;
}
