import { useState } from "react";
import { Outlet } from 'react-router-dom';

import { Box } from '@mui/material';

import AppHeader from './AppHeader';
import AppSidebar, { DRAWER_WIDTH } from './AppSidebar';

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: '#f8f9ff' }}>
      <AppSidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
      <Box sx={{ minHeight: '100dvh', ml: { xs: 0, md: `${DRAWER_WIDTH}px` }, minWidth: 0 }}>
        <AppHeader onOpenMenu={() => setMobileOpen(true)} />
        <Box component="main" sx={{ minHeight: '100dvh', pt: { xs: '80px', md: '88px' }, pb: { xs: 2, md: 3 }, px: { xs: 2, md: 3, lg: 4 }, overflowX: 'hidden' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
