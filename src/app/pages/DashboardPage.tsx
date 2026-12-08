import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  LinearProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material';

import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import HourglassTopOutlinedIcon from '@mui/icons-material/HourglassTopOutlined';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import MilitaryTechOutlinedIcon from '@mui/icons-material/MilitaryTechOutlined';
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined';
import RocketLaunchOutlinedIcon from '@mui/icons-material/RocketLaunchOutlined';
import ShowChartOutlinedIcon from '@mui/icons-material/ShowChartOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';

import { Link } from 'react-router-dom';

import { useAuthStore } from '@/core/auth/authStore';

const blue = '#1d4ed8';
const surfaceLow = '#eff4ff';

export default function DashboardPage() {
  return (
    <Stack spacing={3} sx={{ pb: 4 }}>
      <HeroBanner />
      <KpiGrid />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 7fr) minmax(320px, 5fr)' }, gap: 3 }}>
        <Stack spacing={3}><ProgressCard /><DiagnosticCard /></Stack>
        <Stack spacing={3}><ScheduleCard /><ActivePackageCard /><LeaderboardCard /></Stack>
      </Box>
      <SupportCard />
    </Stack>
  );
}

function HeroBanner() {
  const user = useAuthStore((state) => state.user);
  const displayName = user?.profile?.full_name?.trim() || user?.username || 'Pejuang GIRAS';
  const targetCode = user?.profile?.target_assessment;
  const targetLabel =
    !targetCode || targetCode === 'GENERAL'
      ? 'Semua Jenjang (SD • SMP • SMA • UTBK • Kedinasan • CPNS)'
      : targetCode;

  return (
    <Box sx={{ position: 'relative', overflow: 'hidden', borderRadius: 4, background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 55%, #0284c7 100%)', color: '#ffffff', p: { xs: 3, lg: 4 }, boxShadow: '0 12px 30px rgba(29,78,216,.24)' }}>
      <Box sx={{ position: 'absolute', right: -48, top: -48, width: 250, height: 250, borderRadius: '50%', bgcolor: 'rgba(255,255,255,.14)', filter: 'blur(28px)' }} />
      <Box sx={{ position: 'absolute', right: '30%', bottom: -60, width: 190, height: 190, borderRadius: '50%', bgcolor: 'rgba(250,204,21,.2)', filter: 'blur(26px)' }} />
      <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, justifyContent: 'space-between', gap: 3 }}>
        <Box sx={{ maxWidth: 760 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}><Chip icon={<CheckCircleOutlinedIcon />} label="Siswa Terverifikasi BKN CAT Ready" size="small" sx={{ bgcolor: 'rgba(255,255,255,.18)', color: '#ffffff', fontWeight: 700, '& .MuiChip-icon': { color: '#fde047' } }} /><Chip label="Batch Spesial 2026" size="small" sx={{ bgcolor: 'rgba(255,255,255,.22)', color: '#ffffff', fontWeight: 700 }} /></Box>
          <Typography component="h1" sx={{ mt: 2, color: '#ffffff', fontSize: { xs: 26, md: 34 }, lineHeight: 1.2, fontWeight: 800, letterSpacing: '-.03em' }}>Halo, {displayName}! Semangat Lolos Target 2026 🎯</Typography>
          <Typography sx={{ mt: 1.25, color: '#eff6ff', lineHeight: 1.75 }}>Target Utama: <strong>{targetLabel}</strong> • Siapkan latihan rutin untuk menembus <strong style={{ textDecoration: 'underline', textDecorationColor: '#fde047' }}>Passing Grade Nasional</strong>.</Typography>
          <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', color: '#e0f2fe', fontSize: 13 }}><Box sx={{ display: 'flex', alignItems: 'center', gap: .5 }}><CheckCircleOutlinedIcon sx={{ fontSize: 17, color: '#86efac' }} />18 Tryout Selesai</Box><span>•</span><Box sx={{ display: 'flex', alignItems: 'center', gap: .5 }}><TrendingUpOutlinedIcon sx={{ fontSize: 17, color: '#fde047' }} />Tren Skor Naik +78 Poin</Box><span>•</span><Box sx={{ display: 'flex', alignItems: 'center', gap: .5 }}><AccessTimeOutlinedIcon sx={{ fontSize: 17, color: '#ffffff' }} />64 Jam Belajar Terdata</Box></Box>
        </Box>
        <Box sx={{ minWidth: { lg: 240 }, display: 'flex', flexDirection: 'column', gap: 1.25 }}><Button component={Link} to="/exams" variant="contained" startIcon={<RocketLaunchOutlinedIcon />} sx={{ bgcolor: '#ffffff', color: '#1d4ed8', fontWeight: 800, py: 1.25, '&:hover': { bgcolor: '#eff6ff' } }}>Mulai Ujian Terjadwal</Button><Box sx={{ display: 'flex', gap: 1 }}><Button component={Link} to="/attempts/history" fullWidth startIcon={<FactCheckOutlinedIcon />} sx={{ bgcolor: 'rgba(255,255,255,.16)', color: '#ffffff', fontWeight: 700, '&:hover': { bgcolor: 'rgba(255,255,255,.26)' } }}>Riwayat Skor</Button><Button component={Link} to="/packages" fullWidth startIcon={<AutoAwesomeOutlinedIcon />} sx={{ bgcolor: 'rgba(255,255,255,.16)', color: '#ffffff', fontWeight: 700, '&:hover': { bgcolor: 'rgba(255,255,255,.26)' } }}>Katalog Paket</Button></Box></Box>
      </Box>
    </Box>
  );
}

function KpiGrid() {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' }, gap: 2 }}>
      <MetricCard label="Skor Tryout Terakhir" caption="Simulasi Akbar #04" icon={<MilitaryTechOutlinedIcon />}><Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}><Typography sx={{ fontSize: 34, fontWeight: 800, letterSpacing: '-.04em' }}>438</Typography><Typography sx={{ color: '#434655', fontWeight: 600 }}>/ 550</Typography><Chip icon={<CheckCircleOutlinedIcon />} label="LOLOS PG" size="small" sx={{ ml: 'auto', bgcolor: '#dcfce7', color: '#166534', fontWeight: 800, fontSize: 10 }} /></Box><Divider /><Box sx={{ display: 'flex', justifyContent: 'space-between', gap: .5, color: '#434655', fontSize: 11 }}><span>TWK: <strong>105</strong></span><span>TIU: <strong>160</strong></span><span>TKP: <strong>173</strong></span></Box></MetricCard>
      <MetricCard label="Ranking & Persentil" caption="Skala Nasional Peserta CAT" icon={<EmojiEventsOutlinedIcon />}><Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}><Typography sx={{ fontSize: 34, color: blue, fontWeight: 800, letterSpacing: '-.04em' }}>#842</Typography><Typography variant="body2" color="text.secondary">dari 45.210</Typography><Chip label="Top 1.8%" size="small" sx={{ ml: 'auto', bgcolor: '#dce1ff', color: '#0039b5', fontWeight: 800, fontSize: 10 }} /></Box><Divider /><Box sx={{ display: 'flex', justifyContent: 'space-between', color: '#434655', fontSize: 12 }}>Persentil Kemampuan: <strong style={{ color: blue }}>98.2%</strong></Box></MetricCard>
      <MetricCard label="Readiness Index" caption="Kalkulasi berbasis ujian asli" icon={<PsychologyOutlinedIcon />}><Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}><Typography sx={{ fontSize: 34, fontWeight: 800, letterSpacing: '-.04em' }}>87.6%</Typography><Typography sx={{ color: '#15803d', fontSize: 13, fontWeight: 800 }}>↑ +5.4%</Typography></Box><LinearProgress variant="determinate" value={87.6} sx={{ height: 8, borderRadius: 99, bgcolor: '#e5eeff', '& .MuiLinearProgress-bar': { background: `linear-gradient(90deg, ${blue}, #60a5fa)`, borderRadius: 99 } }} /><Box sx={{ display: 'flex', justifyContent: 'space-between', color: '#434655', fontSize: 11 }}><span>Passing Grade: 56.5%</span><span>Batas Aman: 85%</span></Box></MetricCard>
      <MetricCard label="Aktivitas Latihan" caption="Waktu Pengerjaan Efektif" icon={<HourglassTopOutlinedIcon />}><Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}><Typography sx={{ fontSize: 27, fontWeight: 800, letterSpacing: '-.04em' }}>64j 20m</Typography><Typography variant="body2" color="text.secondary">total log</Typography></Box><Divider /><Box sx={{ display: 'flex', justifyContent: 'space-between', gap: .5, color: '#434655', fontSize: 11 }}><span><strong>18</strong> Paket CBT</span><span><strong>1.980</strong> Soal</span><span style={{ color: '#15803d' }}><strong>1.552</strong> Benar</span></Box></MetricCard>
    </Box>
  );
}

function MetricCard({ label, caption, icon, children }: { label: string; caption: string; icon: React.ReactNode; children: React.ReactNode }) {
  return <Paper sx={{ p: 2.5, borderRadius: 4, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 2, boxShadow: '0 1px 8px rgba(0,0,0,.04)' }}><Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}><Box><Typography sx={{ color: '#434655', fontSize: 10, fontWeight: 700, letterSpacing: '.07em', textTransform: 'uppercase' }}>{label}</Typography><Typography sx={{ color: '#565e74', fontSize: 12, mt: .5 }}>{caption}</Typography></Box><Box sx={{ width: 40, height: 40, borderRadius: 3, display: 'grid', placeItems: 'center', bgcolor: '#e5eeff', color: blue }}>{icon}</Box></Box>{children}</Paper>;
}

function ProgressCard() {
  const points = [['60', '140', '360'], ['180', '110', '385'], ['300', '90', '402'], ['420', '70', '418'], ['540', '40', '438']];
  return <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4, boxShadow: '0 1px 8px rgba(0,0,0,.04)' }}><Box sx={{ display: 'flex', alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}><Box><Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 800 }}><ShowChartOutlinedIcon sx={{ color: blue }} />Tren Skor 5 Simulasi Terakhir</Typography><Typography variant="body2" color="text.secondary">Evaluasi bertahap menuju ambang batas kelulusan SKD.</Typography></Box><Box sx={{ display: 'flex', gap: 1.5, color: '#434655', fontSize: 11 }}><Box sx={{ display: 'flex', alignItems: 'center', gap: .5 }}><Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: blue }} />Skor Siswa</Box><Box sx={{ display: 'flex', alignItems: 'center', gap: .5 }}><Box sx={{ width: 14, height: 2, bgcolor: '#ba1a1a' }} />Passing Grade</Box></Box></Box><Box sx={{ mt: 2.5, p: 2, borderRadius: 3, bgcolor: 'rgba(239,244,255,.6)' }}><Box component="svg" viewBox="0 0 600 220" sx={{ width: '100%', height: { xs: 180, sm: 240 } }} preserveAspectRatio="none"><defs><linearGradient id="scoreAreaGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#1d4ed8" stopOpacity=".28" /><stop offset="100%" stopColor="#1d4ed8" stopOpacity="0" /></linearGradient></defs>{[20, 70, 120].map((y) => <line key={y} x1="40" x2="580" y1={y} y2={y} stroke="#d3e4fe" strokeDasharray="3 3" />)}<line x1="40" x2="580" y1="145" y2="145" stroke="#ba1a1a" strokeDasharray="4 4" strokeWidth="1.5" /><text x="10" y="24" fill="#747686" fontSize="11">500</text><text x="10" y="74" fill="#747686" fontSize="11">420</text><text x="10" y="124" fill="#747686" fontSize="11">350</text><text x="480" y="139" fill="#ba1a1a" fontSize="11">Ambang 311</text><polygon fill="url(#scoreAreaGradient)" points="60,140 180,110 300,90 420,70 540,40 540,190 60,190" /><polyline fill="none" points="60,140 180,110 300,90 420,70 540,40" stroke={blue} strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />{points.map(([cx, cy, value]) => <g key={value}><circle cx={cx} cy={cy} r={value === '438' ? 7 : 5} fill={value === '438' ? blue : '#fff'} stroke={value === '438' ? '#fff' : blue} strokeWidth="3" /><text x={cx} y={Number(cy) - 12} textAnchor="middle" fill="#0b1c30" fontSize="11" fontWeight="700">{value}</text></g>)}</Box><Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', textAlign: 'center', borderTop: '1px solid #dce9ff', pt: 1, color: '#434655', fontSize: 11 }}>{['#01', '#02', '#03', '#04', '#05'].map((label, index) => <Box key={label}><strong style={{ display: 'block', color: index === 4 ? blue : '#0b1c30' }}>Simulasi {label}</strong><span style={{ color: index === 4 ? blue : '#565e74' }}>{index === 4 ? 'Terbaru' : `${10 + index * 8} Agu`}</span></Box>)}</Box></Box><Box sx={{ mt: 2, p: 1.5, borderRadius: 3, bgcolor: surfaceLow, display: 'flex', alignItems: 'center', gap: 1.5 }}><InsightsOutlinedIcon sx={{ color: blue }} /><Typography variant="body2">Kenaikan konstan <strong>+19.5 poin per sesi</strong>. Konsistensi latihan menjaga peluang kelulusan.</Typography></Box></Paper>;
}

function DiagnosticCard() {
  const groups: Array<{ name: string; average: string; color: string; items: Array<[string, number]> }> = [
    { name: 'Tes Wawasan Kebangsaan (TWK)', average: '73.3%', color: '#dc2626', items: [['Pilar Negara (UUD 45)', 85], ['Integritas & Karakter', 70], ['Nasionalisme & Sejarah', 65]] },
    { name: 'Tes Inteligensi Umum (TIU)', average: '86.0%', color: '#2563eb', items: [['Silogisme & Logika', 92], ['Aritmatika & Deret Angka', 88], ['Penalaran Figural', 78]] },
    { name: 'Tes Karakteristik Pribadi (TKP)', average: '88.0%', color: '#d97706', items: [['Pelayanan Publik', 90], ['Jejaring Kerja & TI', 86], ['Anti-Radikalisme', 88]] },
  ];
  return <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4, boxShadow: '0 1px 8px rgba(0,0,0,.04)' }}><Box sx={{ display: 'flex', alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}><Box><Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 800 }}><PsychologyOutlinedIcon sx={{ color: blue }} />Diagnostik Penguasaan Sub-Topik</Typography><Typography variant="body2" color="text.secondary">Breakdown akurasi jawaban dari aktivitas pengerjaan.</Typography></Box><Chip label="Standar BKN CAT" size="small" sx={{ bgcolor: '#dce9ff', fontWeight: 700 }} /></Box><Stack spacing={2.5} sx={{ mt: 3 }}>{groups.map((group) => <Box key={group.name}><Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mb: 1, flexWrap: 'wrap' }}><Typography sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 800, fontSize: 14 }}><Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: group.color }} />{group.name}</Typography><Typography variant="caption" color="text.secondary">Rata-rata Akurasi: <strong>{group.average}</strong></Typography></Box><Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 1 }}>{group.items.map(([name, value]) => <Box key={name} sx={{ p: 1.5, borderRadius: 3, bgcolor: value < 70 ? '#fff1f2' : surfaceLow }}><Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, fontSize: 12 }}><span>{name}</span><strong style={{ color: value < 70 ? '#b91c1c' : blue }}>{value}%</strong></Box><LinearProgress variant="determinate" value={value} sx={{ mt: 1, height: 6, borderRadius: 99, bgcolor: '#d3e4fe', '& .MuiLinearProgress-bar': { bgcolor: value < 70 ? '#dc2626' : group.color, borderRadius: 99 } }} />{value < 70 && <Typography sx={{ mt: .75, fontSize: 10, color: '#b91c1c', display: 'flex', alignItems: 'center', gap: .5 }}><WarningAmberOutlinedIcon sx={{ fontSize: 14 }} />Perlu drilling konsep</Typography>}</Box>)}</Box></Box>)}</Stack><Box sx={{ mt: 3, p: 2, borderRadius: 3, color: '#fff', background: 'linear-gradient(90deg, #1d4ed8, #4f46e5)', display: 'flex', alignItems: 'flex-start', gap: 1.5 }}><AutoAwesomeOutlinedIcon sx={{ color: '#fde047', mt: .25 }} /><Box><Typography sx={{ fontWeight: 800, fontSize: 14, color: '#ffffff' }}>Rekomendasi AI Diagnostik GIRAS</Typography><Typography sx={{ mt: .5, color: '#eff6ff', fontSize: 12, lineHeight: 1.6 }}>Perbanyak latihan pada topik Nasionalisme Sejarah Konstitusi dan Penalaran Analitis Analogi.</Typography><Button size="small" startIcon={<ArrowForwardOutlinedIcon />} sx={{ mt: 1, bgcolor: '#fff', color: blue, '&:hover': { bgcolor: '#eff4ff' } }}>Buka Paket Drilling</Button></Box></Box></Paper>;
}

function ScheduleCard() {
  return <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4, boxShadow: '0 1px 8px rgba(0,0,0,.04)' }}><Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}><Box><Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 800 }}><EventAvailableOutlinedIcon sx={{ color: blue }} />Jadwal Tryout & Simulasi</Typography><Typography variant="body2" color="text.secondary">Agenda CAT tersinkronisasi server pusat.</Typography></Box><Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#22c55e', boxShadow: '0 0 0 5px rgba(34,197,94,.12)' }} /></Box><Stack spacing={1.5} sx={{ mt: 2 }}><ScheduleItem label="Simulasi Akbar Nasional" title="Simulasi Akbar SKD CPNS 2026 Batch V" detail="09:00 - 10:40 WIB • 100 Menit" primary /><ScheduleItem label="Latihan Mandiri" title="Drilling Kilat TIU 50 Soal HOTS" detail="Fleksibel 24/7 • Estimasi 45 Menit" /><ScheduleItem label="Sekolah Kedinasan" title="Tryout Kedinasan IPDN & STIS Mandiri #03" detail="Dibuka 18 Sep 2026" /></Stack></Paper>;
}

function ScheduleItem({ label, title, detail, primary = false }: { label: string; title: string; detail: string; primary?: boolean }) {
  return <Box sx={{ p: 1.75, borderRadius: 3, bgcolor: primary ? surfaceLow : '#f8f9ff', '&:hover': { boxShadow: '0 4px 12px rgba(15,23,42,.08)' } }}><Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}><Chip label={label} size="small" color={primary ? 'primary' : 'default'} sx={{ fontWeight: 700, fontSize: 10 }} /><Typography sx={{ color: primary ? '#753000' : '#166534', fontSize: 10, fontWeight: 800 }}>{primary ? 'Sabtu, 14 Sep 2026' : 'Fleksibel'}</Typography></Box><Typography sx={{ mt: 1, fontWeight: 800, fontSize: 14 }}>{title}</Typography><Typography sx={{ mt: .5, color: '#434655', fontSize: 12, display: 'flex', alignItems: 'center', gap: .5 }}><AccessTimeOutlinedIcon sx={{ fontSize: 15 }} />{detail}</Typography>{primary && <Button component={Link} to="/exams" fullWidth variant="contained" size="small" sx={{ mt: 1.5 }}>Masuk Ruang Tunggu CBT</Button>}</Box>;
}

function ActivePackageCard() {
  return <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4, boxShadow: '0 1px 8px rgba(0,0,0,.04)' }}><Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}><Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 800 }}><Inventory2OutlinedIcon sx={{ color: blue }} />Paket Belajar Aktif</Typography><Button size="small" sx={{ color: blue }}>Kelola</Button></Box><Box sx={{ mt: 2, p: 1.75, borderRadius: 3, bgcolor: surfaceLow }}><Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}><Box><Typography sx={{ fontWeight: 800, fontSize: 14 }}>Paket Intensif SKD CPNS 2026</Typography><Typography sx={{ mt: .5, color: '#565e74', fontSize: 12 }}>Masa aktif: berakhir dalam 120 hari</Typography></Box><Chip label="PRO ACCESS" size="small" sx={{ bgcolor: '#dae2fd', color: '#131b2e', fontWeight: 800, fontSize: 10 }} /></Box><Box sx={{ mt: 2 }}><Box sx={{ display: 'flex', justifyContent: 'space-between', color: '#434655', fontSize: 12 }}><span>Kuota Tryout Terpakai</span><strong>14 dari 20 Sesi</strong></Box><LinearProgress variant="determinate" value={70} sx={{ mt: 1, height: 8, borderRadius: 99, bgcolor: '#d3e4fe', '& .MuiLinearProgress-bar': { bgcolor: blue, borderRadius: 99 } }} /></Box><Box sx={{ mt: 2, pt: 1.5, borderTop: '1px solid #dce9ff', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, textAlign: 'center' }}>{[['Video Bahas', 'Tersedia'], ['E-Book CAT', 'Download'], ['Live Mentor', 'Mingguan']].map(([title, caption]) => <Box key={title}><GroupsOutlinedIcon sx={{ color: blue, fontSize: 20 }} /><Typography sx={{ display: 'block', fontSize: 11, fontWeight: 700 }}>{title}</Typography><Typography sx={{ display: 'block', color: '#565e74', fontSize: 10 }}>{caption}</Typography></Box>)}</Box></Box></Paper>;
}

function LeaderboardCard() {
  const users = [['#1', 'Dinda Nur Aisyah', 'DN', '492'], ['#2', 'Rizky Pratama', 'RP', '488'], ['#3', 'Siti Wahyuni', 'SW', '482']];
  return <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4, boxShadow: '0 1px 8px rgba(0,0,0,.04)' }}><Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}><Box><Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 800 }}><EmojiEventsOutlinedIcon sx={{ color: '#eab308' }} />Papan Peringkat Nasional</Typography><Typography variant="body2" color="text.secondary">Simulasi Akbar #04</Typography></Box><Button size="small" sx={{ color: blue }}>Semua</Button></Box><Stack spacing={1} sx={{ mt: 2 }}>{users.map(([rank, name, initials, score]) => <Box key={rank} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1.25, borderRadius: 3, bgcolor: surfaceLow }}><Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}><Typography sx={{ width: 24, color: '#b45309', fontWeight: 800, textAlign: 'center' }}>{rank}</Typography><Avatar sx={{ width: 30, height: 30, bgcolor: '#fef3c7', color: '#92400e', fontSize: 11, fontWeight: 800 }}>{initials}</Avatar><Box><Typography sx={{ fontSize: 12, fontWeight: 700 }}>{name}</Typography><Typography sx={{ color: '#565e74', fontSize: 10 }}>Target: Kemenkeu RI</Typography></Box></Box><Typography sx={{ fontWeight: 800 }}>{score}</Typography></Box>)}<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1.5, borderRadius: 3, bgcolor: blue, color: '#fff' }}><Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}><Typography sx={{ width: 24, color: '#fde047', fontWeight: 800, textAlign: 'center' }}>#842</Typography><Avatar sx={{ width: 30, height: 30, bgcolor: '#fff', color: blue, fontSize: 11, fontWeight: 800 }}>AF</Avatar><Box><Typography sx={{ fontSize: 12, fontWeight: 800 }}>Ahmad Fauzi (Anda)</Typography><Typography sx={{ color: '#bfdbfe', fontSize: 10 }}>Top 1.8% • Kemenkeu RI</Typography></Box></Box><Typography sx={{ fontWeight: 800, fontSize: 18 }}>438</Typography></Box></Stack></Paper>;
}

function SupportCard() {
  return <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4, display: 'flex', alignItems: { md: 'center' }, justifyContent: 'space-between', gap: 2, flexDirection: { xs: 'column', md: 'row' }, boxShadow: '0 1px 8px rgba(0,0,0,.04)' }}><Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}><Box sx={{ width: 48, height: 48, borderRadius: 3, display: 'grid', placeItems: 'center', bgcolor: '#e5eeff', color: blue, flexShrink: 0 }}><SupportAgentOutlinedIcon /></Box><Box><Typography sx={{ fontWeight: 800 }}>Kendala Simulasi atau Pertanyaan Teknis CAT?</Typography><Typography variant="body2" color="text.secondary">Tim Pengawas Ujian & Helpdesk GIRAS siap membantu.</Typography></Box></Box><Box sx={{ display: 'flex', gap: 1, width: { xs: '100%', md: 'auto' } }}><Button fullWidth variant="outlined" startIcon={<HelpOutlineOutlinedIcon />}>FAQ & Panduan</Button><Button fullWidth variant="contained" startIcon={<SupportAgentOutlinedIcon />}>Konsultasi Mentor</Button></Box></Paper>;
}
