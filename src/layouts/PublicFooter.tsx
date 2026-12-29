import { Box, Button, Divider, Typography } from '@mui/material';
import LanguageOutlinedIcon from '@mui/icons-material/LanguageOutlined';
import { Link } from 'react-router-dom';

import BrandLogo from './BrandLogo';
import { PUBLIC_CONTAINER_SX } from './publicNav';

interface FooterLinkItem {
  label: string;
  to: string;
}

function FooterColumn({ title, items }: { title: string; items: FooterLinkItem[] }) {
  return (
    <Box>
      <Typography variant="subtitle2" sx={{ color: '#fff', fontWeight: 900, mb: 1.5 }}>
        {title}
      </Typography>
      {items.map((item) => (
        <Button
          key={item.label}
          component={Link}
          to={item.to}
          sx={{
            display: 'block',
            p: 0,
            mb: 0.85,
            color: '#94a3b8',
            fontSize: '0.78rem',
            textTransform: 'none',
            textAlign: 'left',
            '&:hover': { color: '#60a5fa', bgcolor: 'transparent' },
          }}
        >
          {item.label}
        </Button>
      ))}
    </Box>
  );
}

export default function PublicFooter() {
  return (
    <Box
      component="footer"
      id="kontak"
      sx={{ pt: 7, pb: 4, bgcolor: '#0f172a', color: '#94a3b8', mt: 'auto' }}
    >
      <Box sx={PUBLIC_CONTAINER_SX}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr 1fr 1fr' },
            gap: 4,
            pb: 5,
          }}
        >
          <Box>
            <BrandLogo light />
            <Typography variant="body2" sx={{ mt: 2, maxWidth: 360, color: '#94a3b8', lineHeight: 1.8 }}>
              GIRAS Tryout Center adalah platform asesmen &amp; CBT digital Indonesia untuk membantu
              latihan terstruktur, evaluasi pembelajaran, dan pengukuran kompetensi B2C &amp; B2B.
            </Typography>
            <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 2 }}>
              <LanguageOutlinedIcon sx={{ fontSize: 16, color: '#60a5fa' }} /> Indonesia • Platform
              asesmen digital
            </Typography>
          </Box>
          <FooterColumn
            title="Jelajahi"
            items={[
              { label: 'Beranda', to: '/' },
              { label: 'Paket Ujian', to: '/packages' },
              { label: 'Fitur & Analitik CBT', to: '/fitur' },
              { label: 'Kategori Ujian', to: '/kategori' },
            ]}
          />
          <FooterColumn
            title="Solusi"
            items={[
              { label: 'Paket Individu (B2C)', to: '/packages' },
              { label: 'Sekolah & Bimbel (B2B)', to: '/solusi' },
              { label: 'Corporate & HRD', to: '/solusi' },
              { label: 'Lembaga Kursus & Training', to: '/solusi' },
            ]}
          />
          <FooterColumn
            title="Akun & Legal"
            items={[
              { label: 'Masuk Akun', to: '/login' },
              { label: 'Daftar Gratis', to: '/register' },
              { label: 'Kebijakan Privasi (UU PDP)', to: '/privacy' },
            ]}
          />
        </Box>
        <Divider sx={{ borderColor: '#1e293b' }} />
        <Box
          sx={{
            pt: 3,
            display: 'flex',
            justifyContent: 'space-between',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Typography variant="caption">© 2026 GIRAS TRYOUT CENTER. Hak Cipta Dilindungi.</Typography>
          <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Box component="span" sx={{ width: 16, height: 10, bgcolor: '#dc2626', borderRadius: 0.5 }} />
            Dirancang dengan dedikasi di Indonesia
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
