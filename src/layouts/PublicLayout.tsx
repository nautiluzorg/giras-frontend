import { useEffect } from 'react';

import { Box } from '@mui/material';
import { Outlet, useLocation } from 'react-router-dom';

import ErrorBoundary from '@/components/ui/ErrorBoundary';

import PublicFooter from './PublicFooter';
import TopNavbar from './TopNavbar';
import { PUBLIC_NAVBAR_HEIGHT } from './publicNav';

const AUTH_PATHS = new Set([
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
]);

export default function PublicLayout() {
  const location = useLocation();
  const isAuthPage = AUTH_PATHS.has(location.pathname);

  // Instant clean scroll-to-top on public page transitions
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.pathname]);

  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', bgcolor: '#f8fafc' }}>
      <TopNavbar />
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', pt: `${PUBLIC_NAVBAR_HEIGHT}px` }}>
        <ErrorBoundary key={location.pathname} inline>
          <Outlet />
        </ErrorBoundary>
        {!isAuthPage && <PublicFooter />}
      </Box>
    </Box>
  );
}
