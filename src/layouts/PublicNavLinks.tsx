import { Box } from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';

import { NAV_COLORS, PUBLIC_PRIMARY_NAV_ITEMS } from './publicNav';

export function NavTextLink({
  to,
  label,
}: {
  to: string;
  label: string;
}) {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Box
      component={RouterLink}
      to={to}
      aria-current={isActive ? 'page' : undefined}
      sx={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        py: 0.75,
        textDecoration: 'none',
        fontSize: '0.92rem',
        fontWeight: 500,
        lineHeight: 1.4,
        letterSpacing: '-0.01em',
        whiteSpace: 'nowrap',
        color: isActive ? NAV_COLORS.primary : NAV_COLORS.muted,
        transition: 'color 200ms ease',
        '&:hover': {
          color: isActive ? NAV_COLORS.primary : NAV_COLORS.ink,
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: -2,
          height: 2,
          borderRadius: 99,
          bgcolor: NAV_COLORS.primary,
          opacity: isActive ? 1 : 0,
          transform: isActive ? 'scaleX(1)' : 'scaleX(0.6)',
          transition: 'opacity 180ms ease, transform 180ms ease',
        },
      }}
    >
      {label}
    </Box>
  );
}

export default function PublicNavLinks() {
  return (
    <Box
      component="div"
      sx={{
        display: { xs: 'none', lg: 'flex' },
        alignItems: 'center',
        gap: { lg: 4.5, xl: 5.5 },
      }}
    >
      {PUBLIC_PRIMARY_NAV_ITEMS.map((item) => (
        <NavTextLink key={item.to} to={item.to} label={item.label} />
      ))}
    </Box>
  );
}
