import { useMemo, useState } from 'react';

import {
  Box,
  Button,
  Card,
  Chip,
  Container,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from '@mui/material';

import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import BoltOutlinedIcon from '@mui/icons-material/BoltOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import DevicesOutlinedIcon from '@mui/icons-material/DevicesOutlined';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import LocalFireDepartmentOutlinedIcon from '@mui/icons-material/LocalFireDepartmentOutlined';
import LocalMallOutlinedIcon from '@mui/icons-material/LocalMallOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import QueryStatsOutlinedIcon from '@mui/icons-material/QueryStatsOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import SortOutlinedIcon from '@mui/icons-material/SortOutlined';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';

import { Link } from 'react-router-dom';

const blue = '#0037b0';
const orange = '#9a4200';

type PackageCategory = 'Semua Kategori' | 'CPNS & PPPK' | 'Kedinasan' | 'UTBK-SNBT' | 'BUMN & Psikotes' | 'Ujian Sekolah' | 'Perusahaan';

interface ExamPackage {
  badge: string;
  badgeColor: string;
  category: PackageCategory;
  eyebrow: string;
  title: string;
  rating: string;
  reviews: string;
  specs: string[];
  perks: string[];
  price: string;
  oldPrice?: string;
  priceNote: string;
  action: string;
  free?: boolean;
}

const packages: ExamPackage[] = [
  {
    badge: 'BEST SELLER', badgeColor: '#9a4200', category: 'CPNS & PPPK', eyebrow: 'CPNS • Seleksi Kompetensi Dasar', title: 'Mega Tryout SKD CPNS 2026 - Paket Master 10x Simulasi', rating: '4.9', reviews: '2.430', specs: ['1.100 Soal HOTS', '100 Menit / Sesi', 'TWK, TIU, TKP', 'Aktif 12 Bulan'], perks: ['Analisis ranking dan progres nasional', 'Pembahasan soal terstruktur', 'Pengalaman CAT dengan timer'], price: 'Paket premium', oldPrice: 'Preview produk', priceNote: 'Siap dikembangkan', action: 'Lihat Tryout',
  },
  {
    badge: 'POPULER KEDINASAN', badgeColor: '#565e74', category: 'Kedinasan', eyebrow: 'Sekolah Kedinasan • IPDN, STIS, STAN', title: 'Paket Tembus Kedinasan 2026 - SKD + Tes Potensi Akademik', rating: '4.8', reviews: '1.120', specs: ['880 Soal Terverifikasi', '100m SKD + 90m TPA', '8x Tryout Akbar', 'Aktif 6 Bulan'], perks: ['Rangkuman progres per kategori', 'Modul materi terstruktur', 'Simulasi waktu nyata'], price: 'Paket premium', oldPrice: 'Preview produk', priceNote: 'Siap dikembangkan', action: 'Lihat Tryout',
  },
  {
    badge: 'UPDATE TERBARU', badgeColor: '#1d4ed8', category: 'UTBK-SNBT', eyebrow: 'UTBK-SNBT • Tes Potensi Skolastik', title: 'Super Intensif UTBK-SNBT: TPS, Literasi & Penalaran Matematika', rating: '4.9', reviews: '3.800', specs: ['1.280 Soal Standar', '195 Menit / Sesi', '12x Simulasi UTBK', 'Aktif 8 Bulan'], perks: ['Rapor sub-tes yang jelas', 'Pelacakan progres pengerjaan', 'Bank soal siap dikembangkan'], price: 'Paket premium', oldPrice: 'Preview produk', priceNote: 'Siap dikembangkan', action: 'Lihat Tryout',
  },
  {
    badge: 'HOT PROGRAM', badgeColor: '#565e74', category: 'BUMN & Psikotes', eyebrow: 'BUMN • TKD, AKHLAK & English Test', title: 'Paket All-in-One Rekrutmen BUMN dan Assessment Kompetensi', rating: '4.8', reviews: '850', specs: ['650 Soal Teruji', '45m TKD + 30m AKHLAK', '6x Simulasi Full-Test', 'Aktif 6 Bulan'], perks: ['Pemetaan kompetensi peserta', 'Materi latihan terarah', 'Laporan hasil yang mudah dibaca'], price: 'Paket premium', oldPrice: 'Preview produk', priceNote: 'Siap dikembangkan', action: 'Lihat Tryout',
  },
  {
    badge: 'FREE TRIAL', badgeColor: '#2563eb', category: 'Semua Kategori', eyebrow: 'Starter Pack • Semua Peserta', title: 'Starter Tryout dan Diagnostic Test Awal', rating: '4.7', reviews: '12.400', specs: ['110 Soal Lengkap', '100 Menit Pengerjaan', '1x Pengerjaan Ujian', 'Masa aktif akun'], perks: ['Nilai dan progres pengerjaan', 'Rangkuman evaluasi awal', 'Mendukung desktop dan smartphone'], price: 'GRATIS', priceNote: 'Tanpa pembayaran', action: 'Mulai Gratis', free: true,
  },
  {
    badge: 'PAKET SD', badgeColor: '#059669', category: 'Ujian Sekolah', eyebrow: 'Sekolah Dasar • Kelas 4-6', title: 'Paket Latihan SD: Matematika, Bahasa Indonesia & IPA', rating: '4.8', reviews: '680', specs: ['300 Soal Latihan', '60 Menit / Sesi', 'Matematika, B. Indo, IPA', 'Akses 6 Bulan'], perks: ['Latihan berdasarkan jenjang kelas', 'Pembahasan singkat dan mudah dipahami', 'Progress belajar per mata pelajaran'], price: 'Paket pelajar', oldPrice: 'Preview produk', priceNote: 'Siap dikembangkan', action: 'Lihat Paket',
  },
  {
    badge: 'PAKET SMP', badgeColor: '#0284c7', category: 'Ujian Sekolah', eyebrow: 'Sekolah Menengah Pertama • Kelas 7-9', title: 'Paket Persiapan Ujian SMP: Lengkap Semua Mata Pelajaran', rating: '4.8', reviews: '520', specs: ['500 Soal Terstruktur', '90 Menit / Sesi', 'Mapel Inti & Pilihan', 'Akses 6 Bulan'], perks: ['Tryout per mata pelajaran', 'Rangkuman kelemahan materi', 'Simulasi ujian sekolah bertahap'], price: 'Paket pelajar', oldPrice: 'Preview produk', priceNote: 'Siap dikembangkan', action: 'Lihat Paket',
  },
  {
    badge: 'PAKET SMA', badgeColor: '#7c3aed', category: 'Ujian Sekolah', eyebrow: 'Sekolah Menengah Atas • Kelas 10-12', title: 'Paket Intensif SMA: Persiapan Ujian & Seleksi Akademik', rating: '4.9', reviews: '740', specs: ['700 Soal HOTS', '120 Menit / Sesi', 'Sains, Sosial & Bahasa', 'Akses 12 Bulan'], perks: ['Analisis performa per kompetensi', 'Latihan HOTS dan penalaran', 'Rapor progres persiapan akademik'], price: 'Paket pelajar', oldPrice: 'Preview produk', priceNote: 'Siap dikembangkan', action: 'Lihat Paket',
  },
  {
    badge: 'MULTI-USER INSTITUSI', badgeColor: blue, category: 'Perusahaan', eyebrow: 'Bimbel, Sekolah & Komunitas', title: 'Paket Lisensi Tryout Institusi dan White-label CBT', rating: '5.0', reviews: '310 mitra', specs: ['Bank soal terkelola', 'Kuota peserta fleksibel', 'Jadwal bebas institusi', 'Masa lisensi sesuai kontrak'], perks: ['Dashboard evaluator', 'Ekspor rekap nilai', 'Branding sesuai kebutuhan organisasi'], price: 'Konsultasi', priceNote: 'Untuk kebutuhan B2B', action: 'Hubungi Tim B2B',
  },
];

const categories: { label: PackageCategory; icon: React.ReactNode }[] = [
  { label: 'Semua Kategori', icon: <GridViewOutlinedIcon /> },
  { label: 'CPNS & PPPK', icon: <AssignmentOutlinedIcon /> },
  { label: 'Kedinasan', icon: <VerifiedUserOutlinedIcon /> },
  { label: 'UTBK-SNBT', icon: <MenuBookOutlinedIcon /> },
  { label: 'BUMN & Psikotes', icon: <QueryStatsOutlinedIcon /> },
  { label: 'Ujian Sekolah', icon: <SchoolOutlinedIcon /> },
  { label: 'Perusahaan', icon: <WorkOutlineOutlinedIcon /> },
];

export default function ProductCatalogPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<PackageCategory>('Semua Kategori');
  const [difficulty, setDifficulty] = useState('Semua Tingkat');
  const [type, setType] = useState('Semua Tipe');
  const [sort, setSort] = useState('Paling Populer');
  const [gridView, setGridView] = useState(true);

  const visiblePackages = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = packages.filter((item) => {
      const matchesCategory = category === 'Semua Kategori' || item.category === category;
      const matchesQuery = !normalizedQuery || `${item.title} ${item.eyebrow} ${item.category}`.toLowerCase().includes(normalizedQuery);
      const matchesType = type === 'Semua Tipe' || (type === 'Gratis' && item.free) || (type !== 'Gratis' && !item.free);
      return matchesCategory && matchesQuery && matchesType;
    });

    if (sort === 'Rating Tertinggi') return [...filtered].sort((a, b) => Number(b.rating) - Number(a.rating));
    if (sort === 'Update Terkini') return [...filtered].reverse();
    return filtered;
  }, [category, query, sort, type]);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8f9ff', color: '#0b1c30', fontFamily: '"Plus Jakarta Sans", Inter, Roboto, Arial, sans-serif' }}>
      <CatalogHeader />
      <Box component="main" sx={{ pt: '76px' }}>
        <CatalogHero query={query} setQuery={setQuery} category={category} setCategory={setCategory} />
        <CatalogControls difficulty={difficulty} setDifficulty={setDifficulty} type={type} setType={setType} sort={sort} setSort={setSort} gridView={gridView} setGridView={setGridView} count={visiblePackages.length} />
        <Box component="section" sx={{ py: 3, bgcolor: '#f8f9ff' }}>
          <Container maxWidth="xl">
            <Box sx={{ display: 'grid', gridTemplateColumns: gridView ? { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' } : '1fr', gap: 2 }}>
              {visiblePackages.map((item) => <PackageCard key={item.title} item={item} gridView={gridView} />)}
            </Box>
            {visiblePackages.length === 0 && <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 3 }}><Typography variant="h6" sx={{ fontWeight: 800 }}>Paket tidak ditemukan</Typography><Typography color="text.secondary" sx={{ mt: 1 }}>Coba ubah kata pencarian atau filter kategori.</Typography></Paper>}
          </Container>
        </Box>
        <CatalogPagination total={visiblePackages.length} />
        <TrustSection />
      </Box>
      <CatalogFooter />
    </Box>
  );
}

function CatalogHeader() {
  return <Box component="header" sx={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, bgcolor: 'rgba(248,249,255,.96)', backdropFilter: 'blur(12px)', boxShadow: '0 1px 8px rgba(0,0,0,.06)' }}><Container maxWidth="xl"><Box sx={{ height: 76, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}><Button component={Link} to="/" sx={{ p: 0, textTransform: 'none', color: 'inherit', '&:hover': { bgcolor: 'transparent' } }}><Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Box sx={{ width: 40, height: 40, borderRadius: 1.5, bgcolor: blue, color: '#fff', display: 'grid', placeItems: 'center' }}><VerifiedUserOutlinedIcon /></Box><Box><Typography sx={{ fontWeight: 900, letterSpacing: '.08em', lineHeight: 1 }}>GIRAS</Typography><Typography sx={{ fontSize: '0.55rem', letterSpacing: '.12em', color: '#64748b', fontWeight: 700, mt: .3 }}>TRYOUT CENTER</Typography></Box></Box></Button><Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1 }}><Button component={Link} to="/" startIcon={<HomeOutlinedIcon />} sx={{ color: '#475569' }}>Beranda</Button><Button component={Link} to="/exams" variant="contained" endIcon={<ArrowForwardOutlinedIcon />}>Lihat Tryout</Button></Box><Button component={Link} to="/" sx={{ display: { xs: 'inline-flex', sm: 'none' }, minWidth: 0, color: '#475569' }}>Beranda</Button></Box></Container></Box>;
}

function CatalogHero({ query, setQuery, category, setCategory }: { query: string; setQuery: (value: string) => void; category: PackageCategory; setCategory: (value: PackageCategory) => void }) {
  return <Box component="section" sx={{ bgcolor: '#eff4ff', position: 'relative', overflow: 'hidden', py: { xs: 4, md: 6 } }}><Container maxWidth="xl"><Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}><Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#434655', fontSize: '0.8rem' }}><Button component={Link} to="/" startIcon={<HomeOutlinedIcon />} sx={{ p: 0, minWidth: 0, color: '#434655', fontSize: '0.8rem' }}>Beranda</Button><ArrowForwardOutlinedIcon sx={{ fontSize: 15, color: '#c4c5d7' }} /><Typography sx={{ color: blue, fontSize: '0.8rem', fontWeight: 700 }}>Katalog Paket Assessment</Typography></Box><Box sx={{ display: 'flex', alignItems: { xs: 'flex-start', lg: 'flex-end' }, justifyContent: 'space-between', gap: 3, flexDirection: { xs: 'column', lg: 'row' } }}><Box sx={{ maxWidth: 780 }}><Chip icon={<LocalMallOutlinedIcon />} label="CBT EXAM MARKETPLACE & STORE" size="small" sx={{ bgcolor: '#dce9ff', color: blue, fontWeight: 900, letterSpacing: '.05em' }} /><Typography component="h1" sx={{ mt: 1.5, fontSize: { xs: '1.9rem', sm: '2.65rem' }, lineHeight: 1.15, fontWeight: 900, letterSpacing: '-.04em' }}>Pilih Paket Assessment & Simulasi Ujian Terbaikmu</Typography><Typography sx={{ mt: 1.5, color: '#434655', lineHeight: 1.8 }}>Temukan paket latihan yang sesuai kebutuhanmu. Mulai dari starter tryout, persiapan seleksi, hingga solusi assessment untuk institusi.</Typography></Box><Paper sx={{ p: 2, borderRadius: 2.5, display: 'flex', alignItems: 'center', gap: 1.5, minWidth: { lg: 260 } }}><Box sx={{ width: 48, height: 48, borderRadius: 1.5, bgcolor: '#dce9ff', color: blue, display: 'grid', placeItems: 'center' }}><VerifiedUserOutlinedIcon /></Box><Box><Typography sx={{ fontWeight: 900, color: blue }}>Siap dikembangkan</Typography><Typography variant="caption" color="text.secondary">Mengikuti struktur data platform</Typography></Box></Paper></Box><TextField fullWidth value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari paket ujian, kategori, atau topik..." slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchOutlinedIcon color="action" /></InputAdornment>, endAdornment: <InputAdornment position="end"><Button variant="contained" endIcon={<ArrowForwardOutlinedIcon />}>Cari Paket</Button></InputAdornment> } }} sx={{ bgcolor: '#fff', borderRadius: 2, '& .MuiOutlinedInput-root': { borderRadius: 2 } }} /><Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: .5 }}>{categories.map((item) => <Button key={item.label} onClick={() => setCategory(item.label)} startIcon={item.icon} variant={category === item.label ? 'contained' : 'outlined'} sx={{ flexShrink: 0, bgcolor: category === item.label ? blue : '#fff', borderColor: '#d3e4fe', color: category === item.label ? '#fff' : '#0b1c30', whiteSpace: 'nowrap' }}>{item.label}</Button>)}</Box></Box></Container></Box>;
}

function CatalogControls({ difficulty, setDifficulty, type, setType, sort, setSort, gridView, setGridView, count }: { difficulty: string; setDifficulty: (value: string) => void; type: string; setType: (value: string) => void; sort: string; setSort: (value: string) => void; gridView: boolean; setGridView: (value: boolean) => void; count: number }) {
  return <Box component="section" sx={{ py: 1.5, bgcolor: '#f8f9ff', borderBottom: '1px solid #e5eeff' }}><Container maxWidth="xl"><Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, flexWrap: 'wrap' }}><Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Typography sx={{ fontWeight: 900 }}>Daftar Paket Ujian</Typography><Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: '#c4c5d7' }} /><Typography variant="caption" color="text.secondary">Menampilkan <strong style={{ color: blue }}>{count}</strong> paket preview</Typography></Box><Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}><FilterSelect label="Tingkat" value={difficulty} onChange={setDifficulty} options={['Semua Tingkat', 'Standar Mudah', 'Menengah', 'HOTS']} icon={<AssignmentOutlinedIcon />} /><FilterSelect label="Tipe" value={type} onChange={setType} options={['Semua Tipe', 'Gratis', 'Premium', 'Institusi']} icon={<LayersOutlinedIcon />} /><FilterSelect label="Urutkan" value={sort} onChange={setSort} options={['Paling Populer', 'Rating Tertinggi', 'Update Terkini']} icon={<SortOutlinedIcon />} /><Box sx={{ display: 'flex', p: .5, borderRadius: 1.5, bgcolor: '#dce9ff' }}><Button onClick={() => setGridView(true)} sx={{ minWidth: 34, p: .5, color: gridView ? blue : '#747686', bgcolor: gridView ? '#fff' : 'transparent' }}><GridViewOutlinedIcon sx={{ fontSize: 18 }} /></Button><Button onClick={() => setGridView(false)} sx={{ minWidth: 34, p: .5, color: !gridView ? blue : '#747686', bgcolor: !gridView ? '#fff' : 'transparent' }}><MenuBookOutlinedIcon sx={{ fontSize: 18 }} /></Button></Box></Box></Box></Container></Box>;
}

function FilterSelect({ label, value, onChange, options, icon }: { label: string; value: string; onChange: (value: string) => void; options: string[]; icon: React.ReactNode }) {
  return <Paper sx={{ display: 'flex', alignItems: 'center', gap: .5, px: 1, boxShadow: 'none', border: '1px solid #e5eeff' }}><Box sx={{ color: '#747686', display: 'grid', placeItems: 'center' }}>{icon}</Box><Typography variant="caption" sx={{ color: '#434655', fontWeight: 700 }}>{label}:</Typography><Select value={value} onChange={(event) => onChange(event.target.value)} variant="standard" disableUnderline sx={{ minWidth: 110, fontSize: '0.75rem' }}>{options.map((option) => <MenuItem key={option} value={option}>{option}</MenuItem>)}</Select></Paper>;
}

function PackageCard({ item, gridView }: { item: ExamPackage; gridView: boolean }) {
  return <Card sx={{ display: 'flex', flexDirection: gridView ? 'column' : { xs: 'column', md: 'row' }, borderRadius: 3, p: 2, boxShadow: '0 2px 12px rgba(15,23,42,.05)', border: '1px solid #e5eeff' }}><Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, flex: 1 }}><Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}><Chip icon={<LocalFireDepartmentOutlinedIcon />} label={item.badge} size="small" sx={{ bgcolor: `${item.badgeColor}18`, color: item.badgeColor, fontWeight: 900, fontSize: '0.62rem' }} /><Box sx={{ display: 'flex', alignItems: 'center', gap: .4, color: orange }}><StarRoundedIcon sx={{ fontSize: 18 }} /><Typography variant="caption" sx={{ fontWeight: 900 }}>{item.rating}</Typography><Typography variant="caption" color="text.secondary">({item.reviews})</Typography></Box></Box><Box><Typography variant="caption" sx={{ color: blue, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.05em' }}>{item.eyebrow}</Typography><Typography variant="h6" sx={{ mt: .5, fontWeight: 900, lineHeight: 1.35 }}>{item.title}</Typography></Box><Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 1, p: 1.25, borderRadius: 2, bgcolor: '#eff4ff' }}>{item.specs.map((spec, index) => <Box key={spec} sx={{ display: 'flex', alignItems: 'center', gap: .6, minWidth: 0 }}><Box sx={{ color: blue, display: 'grid', placeItems: 'center' }}>{index === 0 ? <AssignmentOutlinedIcon sx={{ fontSize: 17 }} /> : index === 1 ? <AccessTimeOutlinedIcon sx={{ fontSize: 17 }} /> : index === 2 ? <FactCheckOutlinedIcon sx={{ fontSize: 17 }} /> : <CalendarMonthOutlinedIcon sx={{ fontSize: 17 }} />}</Box><Typography variant="caption" noWrap>{spec}</Typography></Box>)}</Box><Box sx={{ display: 'flex', flexDirection: 'column', gap: .8 }}>{item.perks.map((perk) => <Typography key={perk} variant="body2" sx={{ display: 'flex', alignItems: 'flex-start', gap: .75, color: '#434655', fontSize: '0.78rem' }}><CheckCircleOutlinedIcon sx={{ color: blue, fontSize: 17, mt: .15, flexShrink: 0 }} />{perk}</Typography>)}</Box></Box><Box sx={{ mt: 2, mx: -2, mb: -2, p: 2, bgcolor: 'rgba(239,244,255,.5)', borderRadius: '0 0 12px 12px' }}><Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 1 }}><Box>{item.oldPrice && <Typography variant="caption" sx={{ color: '#747686', textDecoration: 'line-through' }}>{item.oldPrice}</Typography>}<Typography sx={{ fontSize: '1.25rem', fontWeight: 900, color: item.free ? blue : '#0b1c30' }}>{item.price}</Typography></Box><Typography variant="caption" color="text.secondary">{item.priceNote}</Typography></Box><Box sx={{ display: 'grid', gridTemplateColumns: item.free || item.category === 'Perusahaan' ? '1fr' : '2fr 1fr', gap: 1, mt: 1.5 }}><Button component={Link} to="/exams" variant="contained" startIcon={item.category === 'Perusahaan' ? <HandshakeOutlinedIcon /> : <ArrowForwardOutlinedIcon />} sx={{ bgcolor: item.category === 'Perusahaan' ? orange : blue, '&:hover': { bgcolor: item.category === 'Perusahaan' ? '#753000' : '#1d4ed8' } }}>{item.action}</Button>{!item.free && item.category !== 'Perusahaan' && <Button component={Link} to="/exams" variant="outlined" startIcon={<VisibilityOutlinedIcon />} sx={{ color: blue, borderColor: '#c4c5d7' }}>Preview</Button>}</Box></Box></Card>;
}

function CatalogPagination({ total }: { total: number }) {
  return <Box component="section" sx={{ py: 2, bgcolor: '#f8f9ff' }}><Container maxWidth="xl"><Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}><Typography variant="caption" color="text.secondary">Menampilkan <strong>{total}</strong> paket yang sesuai dengan filter</Typography><Box sx={{ display: 'flex', alignItems: 'center', gap: .5 }}><Button disabled sx={{ minWidth: 34 }}><ArrowBackOutlinedIcon sx={{ fontSize: 18 }} /></Button><Button variant="contained" sx={{ minWidth: 34 }}>1</Button><Button sx={{ minWidth: 34, color: '#475569' }}>2</Button><Button sx={{ minWidth: 34, color: '#475569' }}>3</Button><Button sx={{ minWidth: 34 }}><ArrowForwardOutlinedIcon sx={{ fontSize: 18 }} /></Button></Box></Box></Container></Box>;
}

function TrustSection() {
  const items = [
    [<BoltOutlinedIcon />, 'Aktivasi Fleksibel', 'Mulai dari katalog tryout yang tersedia dan kembangkan paket sesuai kebutuhan.'],
    [<DevicesOutlinedIcon />, 'Akses Multi-Device', 'Gunakan platform dari laptop, tablet, maupun smartphone.'],
    [<SupportAgentOutlinedIcon />, 'Dukungan Platform', 'Fondasi UI dan domain siap dikembangkan bersama kebutuhan produk.'],
    [<VerifiedUserOutlinedIcon />, 'Alur Terukur', 'Setiap sesi memiliki status, durasi, dan progres pengerjaan yang jelas.'],
  ];
  return <Box component="section" sx={{ py: { xs: 6, md: 8 }, bgcolor: '#eff4ff' }}><Container maxWidth="xl"><Box sx={{ textAlign: 'center', mb: 4 }}><Typography variant="caption" sx={{ color: blue, fontWeight: 900, letterSpacing: '.08em' }}>KEUNGGULAN LAYANAN GIRAS</Typography><Typography variant="h4" sx={{ mt: 1, fontWeight: 900 }}>Satu katalog untuk berbagai kebutuhan assessment</Typography></Box><Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2,1fr)', lg: 'repeat(4,1fr)' }, gap: 1.5 }}>{items.map(([icon, title, description]) => <Paper key={String(title)} sx={{ p: 2, borderRadius: 2.5, display: 'flex', gap: 1.5 }}><Box sx={{ width: 42, height: 42, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: 1.5, bgcolor: '#dce9ff', color: blue }}>{icon}</Box><Box><Typography variant="subtitle2" sx={{ fontWeight: 900 }}>{title}</Typography><Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.55 }}>{description}</Typography></Box></Paper>)}</Box></Container></Box>;
}

function CatalogFooter() {
  return <Box component="footer" sx={{ py: 2, bgcolor: '#213145', color: '#cbd5e1' }}><Container maxWidth="xl"><Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}><Typography variant="caption">© 2026 GIRAS Tryout Center. Platform assessment digital.</Typography><Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: .75 }}><VerifiedUserOutlinedIcon sx={{ fontSize: 15, color: '#93c5fd' }} /> Sesi katalog aman dan terstruktur</Typography></Box></Container></Box>;
}
