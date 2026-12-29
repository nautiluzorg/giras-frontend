import { Box, Typography } from '@mui/material';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';

const BLUE = '#2563eb';

export default function BrandLogo({ light = false }: { light?: boolean }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box
        sx={{
          width: 38,
          height: 38,
          borderRadius: 1.5,
          bgcolor: BLUE,
          color: '#fff',
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
        }}
      >
        <VerifiedOutlinedIcon />
      </Box>
      <Box>
        <Typography
          sx={{
            fontWeight: 900,
            letterSpacing: '.08em',
            lineHeight: 1,
            color: light ? '#fff' : '#0f172a',
          }}
        >
          GIRAS
        </Typography>
        <Typography
          sx={{
            fontSize: '0.58rem',
            fontWeight: 700,
            letterSpacing: '.12em',
            color: light ? '#94a3b8' : '#64748b',
            mt: 0.3,
          }}
        >
          TRYOUT CENTER
        </Typography>
      </Box>
    </Box>
  );
}
