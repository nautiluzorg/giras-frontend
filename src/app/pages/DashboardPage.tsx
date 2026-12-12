import type { ReactNode } from 'react';

import {
  Alert,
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
import HourglassTopOutlinedIcon from '@mui/icons-material/HourglassTopOutlined';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import MilitaryTechOutlinedIcon from '@mui/icons-material/MilitaryTechOutlined';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined';
import RocketLaunchOutlinedIcon from '@mui/icons-material/RocketLaunchOutlined';
import ShowChartOutlinedIcon from '@mui/icons-material/ShowChartOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import { usePageMeta } from '@/components/ui/usePageMeta';
import { getApiErrorMessage } from '@/core/api/apiError';
import { useAuthStore, userHasAnyRole } from '@/core/auth/authStore';
import { AUTHOR_ROLES, PARTICIPANT_ROLES } from '@/core/auth/auth.types';
import { getParticipantDashboardSummary } from '@/domains/assessment/attempt/api/attemptApi';
import type { ParticipantDashboardSummary } from '@/domains/assessment/attempt/types/attempt.types';

const blue = '#1d4ed8';
const surfaceLow = '#eff4ff';

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'GR'
  );
}

export default function DashboardPage() {
  usePageMeta({
    title: 'Dashboard Peserta',
    description: 'Pantau skor tryout, tren perkembangan, diagnostik sub-topik, dan jadwal ujian GIRAS secara real-time.',
  });

  const user = useAuthStore((state) => state.user);
  const canViewParticipantDashboard = userHasAnyRole(user, PARTICIPANT_ROLES);
  const isAuthorOrAdmin = userHasAnyRole(user, AUTHOR_ROLES);

  const dashboardQuery = useQuery({
    queryKey: ['participant-dashboard-summary'],
    queryFn: getParticipantDashboardSummary,
    enabled: canViewParticipantDashboard,
  });

  if (!canViewParticipantDashboard) {
    return (
      <Paper elevation={0} sx={{ p: { xs: 3, md: 4 }, borderRadius: 4, border: '1px solid #e2e8f0' }}>
        <Typography variant="h5" sx={{ fontWeight: 900, color: '#0b1c30' }}>
          Selamat Datang di Workspace Staf GIRAS
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, maxWidth: 640 }}>
          Akun Anda berperan sebagai <strong>{user?.roles.join(', ') || 'Staf'}</strong>. Gunakan
          pintasan di bawah ini untuk mengelola bank soal, review, atau paket ujian.
        </Typography>
        <Stack direction="row" sx={{ gap: 1.5, mt: 3, flexWrap: 'wrap' }}>
          <Button component={Link} to="/staff/questions" variant="contained">
            Bank Soal &amp; Review
          </Button>
          {isAuthorOrAdmin && (
            <Button component={Link} to="/staff/ai-generation" variant="outlined">
              Generator Soal AI
            </Button>
          )}
          <Button component={Link} to="/staff/exams" variant="outlined">
            Manajemen Ujian &amp; CTT
          </Button>
          <Button component={Link} to="/profile" variant="text">
            Pengaturan Profil
          </Button>
        </Stack>
      </Paper>
    );
  }

  if (dashboardQuery.isLoading) {
    return <LoadingState message="Memuat ringkasan performa tryout Anda..." />;
  }

  if (dashboardQuery.isError || !dashboardQuery.data) {
    return (
      <ErrorState
        message={
          getApiErrorMessage(dashboardQuery.error, 'Gagal memuat ringkasan dashboard peserta.') ??
          'Gagal memuat dashboard.'
        }
      />
    );
  }

  const summary = dashboardQuery.data;

  return (
    <Stack spacing={3} sx={{ pb: 4 }}>
      <HeroBanner summary={summary} />
      <KpiGrid summary={summary} />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 7fr) minmax(320px, 5fr)' },
          gap: 3,
        }}
      >
        <Stack spacing={3}>
          <ProgressCard summary={summary} />
          <DiagnosticCard summary={summary} />
        </Stack>
        <Stack spacing={3}>
          <ScheduleCard summary={summary} />
          <ActivePackageCard summary={summary} />
          <LeaderboardCard summary={summary} />
        </Stack>
      </Box>
      <SupportCard />
    </Stack>
  );
}

function HeroBanner({ summary }: { summary: ParticipantDashboardSummary }) {
  const user = useAuthStore((state) => state.user);
  const displayName = user?.profile?.full_name?.trim() || user?.username || 'Pejuang GIRAS';
  const targetCode = user?.profile?.target_assessment;
  const targetLabel =
    user?.profile?.target_exam_category_name ||
    user?.profile?.education_level_name ||
    (!targetCode || targetCode === 'GENERAL' ? 'Semua Jenjang & Kategori Aktif' : targetCode);
  const { kpis } = summary;

  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 4,
        background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 55%, #0284c7 100%)',
        color: '#ffffff',
        p: { xs: 3, lg: 4 },
        boxShadow: '0 12px 30px rgba(29,78,216,.24)',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          right: -48,
          top: -48,
          width: 250,
          height: 250,
          borderRadius: '50%',
          bgcolor: 'rgba(255,255,255,.14)',
          filter: 'blur(28px)',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          right: '30%',
          bottom: -60,
          width: 190,
          height: 190,
          borderRadius: '50%',
          bgcolor: 'rgba(250,204,21,.2)',
          filter: 'blur(26px)',
        }}
      />
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: { xs: 'column', lg: 'row' },
          justifyContent: 'space-between',
          gap: 3,
        }}
      >
        <Box sx={{ maxWidth: 760 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Chip
              icon={<CheckCircleOutlinedIcon />}
              label="Platform CBT & Tryout Nasional"
              size="small"
              sx={{
                bgcolor: 'rgba(255,255,255,.18)',
                color: '#ffffff',
                fontWeight: 700,
                '& .MuiChip-icon': { color: '#fde047' },
              }}
            />
            {kpis.in_progress_attempts > 0 && (
              <Chip
                label={`${kpis.in_progress_attempts} Sesi Sedang Berlangsung`}
                size="small"
                sx={{ bgcolor: '#f59e0b', color: '#ffffff', fontWeight: 800 }}
              />
            )}
          </Box>
          <Typography
            component="h1"
            sx={{
              mt: 2,
              color: '#ffffff',
              fontSize: { xs: 26, md: 34 },
              lineHeight: 1.2,
              fontWeight: 800,
              letterSpacing: '-.03em',
            }}
          >
            Halo, {displayName}! Siap Menaklukkan Tryout Hari Ini?
          </Typography>
          <Typography sx={{ mt: 1.25, color: '#eff6ff', lineHeight: 1.75 }}>
            Fokus Belajar: <strong>{targetLabel}</strong>
          </Typography>
          <Box
            sx={{
              mt: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              flexWrap: 'wrap',
              color: '#e0f2fe',
              fontSize: 13,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <CheckCircleOutlinedIcon sx={{ fontSize: 17, color: '#86efac' }} />
              {kpis.completed_attempts} Tryout Selesai
            </Box>
            <span>•</span>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <TrendingUpOutlinedIcon sx={{ fontSize: 17, color: '#fde047' }} />
              {kpis.average_percentage !== null
                ? `Rata-rata ${kpis.average_percentage}%`
                : 'Belum ada skor'}
            </Box>
            <span>•</span>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <AccessTimeOutlinedIcon sx={{ fontSize: 17, color: '#ffffff' }} />
              {kpis.total_answered_questions} Soal Dikerjakan
            </Box>
          </Box>
        </Box>

        <Box sx={{ minWidth: { lg: 250 }, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          {kpis.active_attempt_id ? (
            <Button
              component={Link}
              to={`/attempts/${kpis.active_attempt_id}`}
              variant="contained"
              startIcon={<PlayArrowRoundedIcon />}
              sx={{
                bgcolor: '#facc15',
                color: '#0f172a',
                fontWeight: 800,
                py: 1.25,
                '&:hover': { bgcolor: '#fde047' },
              }}
            >
              Lanjutkan Ujian Aktif
            </Button>
          ) : (
            <Button
              component={Link}
              to="/exams"
              variant="contained"
              startIcon={<RocketLaunchOutlinedIcon />}
              sx={{
                bgcolor: '#ffffff',
                color: '#1d4ed8',
                fontWeight: 800,
                py: 1.25,
                '&:hover': { bgcolor: '#eff6ff' },
              }}
            >
              Mulai Ujian Sekarang
            </Button>
          )}
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              component={Link}
              to="/attempts/history"
              fullWidth
              startIcon={<FactCheckOutlinedIcon />}
              sx={{
                bgcolor: 'rgba(255,255,255,.16)',
                color: '#ffffff',
                fontWeight: 700,
                '&:hover': { bgcolor: 'rgba(255,255,255,.26)' },
              }}
            >
              Riwayat Skor
            </Button>
            <Button
              component={Link}
              to="/packages"
              fullWidth
              startIcon={<AutoAwesomeOutlinedIcon />}
              sx={{
                bgcolor: 'rgba(255,255,255,.16)',
                color: '#ffffff',
                fontWeight: 700,
                '&:hover': { bgcolor: 'rgba(255,255,255,.26)' },
              }}
            >
              Katalog Paket
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

function KpiGrid({ summary }: { summary: ParticipantDashboardSummary }) {
  const { kpis } = summary;
  const latest = kpis.latest_attempt;
  const rank = kpis.latest_rank;
  const avgPct = kpis.average_percentage ?? 0;

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' },
        gap: 2,
      }}
    >
      <MetricCard
        label="Skor Tryout Terakhir"
        caption={latest ? latest.exam_title : 'Belum ada simulasi selesai'}
        icon={<MilitaryTechOutlinedIcon />}
      >
        {latest ? (
          <>
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
              <Typography sx={{ fontSize: 32, fontWeight: 800, letterSpacing: '-.04em' }}>
                {Math.round(latest.total_score)}
              </Typography>
              <Typography sx={{ color: '#475569', fontWeight: 600 }}>
                / {Math.round(latest.max_score)}
              </Typography>
              {latest.is_passed !== null && (
                <Chip
                  icon={<CheckCircleOutlinedIcon />}
                  label={latest.is_passed ? 'LOLOS PG' : 'BELUM PG'}
                  size="small"
                  sx={{
                    ml: 'auto',
                    bgcolor: latest.is_passed ? '#dcfce7' : '#fee2e2',
                    color: latest.is_passed ? '#166534' : '#991b1b',
                    fontWeight: 800,
                    fontSize: 10,
                  }}
                />
              )}
            </Box>
            <Divider />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', color: '#475569', fontSize: 12 }}>
              <span>Persentase: <strong>{latest.percentage}%</strong></span>
              <Link to={`/attempts/${latest.attempt_id}/result`} style={{ color: blue, fontWeight: 700, textDecoration: 'none' }}>
                Lihat Rapor →
              </Link>
            </Box>
          </>
        ) : (
          <Typography variant="body2" color="text.secondary">
            Kerjakan tryout pertama Anda untuk melihat skor dan analisis kelulusan.
          </Typography>
        )}
      </MetricCard>

      <MetricCard
        label="Peringkat Terakhir"
        caption={rank ? rank.exam_title : 'Berdasarkan peserta ujian terakhir'}
        icon={<EmojiEventsOutlinedIcon />}
      >
        {rank ? (
          <>
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
              <Typography sx={{ fontSize: 32, color: blue, fontWeight: 800, letterSpacing: '-.04em' }}>
                #{rank.rank}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                dari {rank.total_participants} peserta
              </Typography>
              <Chip
                label={`Persentil ${rank.percentile}%`}
                size="small"
                sx={{ ml: 'auto', bgcolor: '#dce9ff', color: '#1d4ed8', fontWeight: 800, fontSize: 10 }}
              />
            </Box>
            <Divider />
            <Typography sx={{ color: '#475569', fontSize: 12 }}>
              Tryout lulus ambang batas: <strong style={{ color: '#15803d' }}>{kpis.passed_attempts}</strong> sesi
            </Typography>
          </>
        ) : (
          <Typography variant="body2" color="text.secondary">
            Peringkat otomatis dihitung begitu Anda menyelesaikan minimal 1 tryout.
          </Typography>
        )}
      </MetricCard>

      <MetricCard
        label="Rata-rata Akurasi"
        caption="Kalkulasi real dari seluruh tryout"
        icon={<PsychologyOutlinedIcon />}
      >
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <Typography sx={{ fontSize: 32, fontWeight: 800, letterSpacing: '-.04em' }}>
            {kpis.average_percentage !== null ? `${kpis.average_percentage}%` : '—'}
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={Math.min(100, Math.max(0, avgPct))}
          sx={{
            height: 8,
            borderRadius: 99,
            bgcolor: '#e5eeff',
            '& .MuiLinearProgress-bar': {
              background: `linear-gradient(90deg, ${blue}, #38bdf8)`,
              borderRadius: 99,
            },
          }}
        />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', color: '#475569', fontSize: 11 }}>
          <span>Target Aman: 80%</span>
          <span>{kpis.completed_attempts} sesi terdata</span>
        </Box>
      </MetricCard>

      <MetricCard
        label="Aktivitas Latihan"
        caption="Rekap pengerjaan soal CBT"
        icon={<HourglassTopOutlinedIcon />}
      >
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <Typography sx={{ fontSize: 32, fontWeight: 800, letterSpacing: '-.04em' }}>
            {kpis.total_answered_questions}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            soal dijawab
          </Typography>
        </Box>
        <Divider />
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 0.5, color: '#475569', fontSize: 12 }}>
          <span><strong>{kpis.completed_attempts}</strong> Sesi</span>
          <span style={{ color: '#15803d' }}>
            <strong>{kpis.total_correct_questions}</strong> Benar
          </span>
        </Box>
      </MetricCard>
    </Box>
  );
}

function MetricCard({
  label,
  caption,
  icon,
  children,
}: {
  label: string;
  caption: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 4,
        border: '1px solid #e2e8f0',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 2,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              color: '#475569',
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '.06em',
              textTransform: 'uppercase',
            }}
          >
            {label}
          </Typography>
          <Typography
            sx={{
              color: '#64748b',
              fontSize: 12,
              mt: 0.4,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {caption}
          </Typography>
        </Box>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 3,
            display: 'grid',
            placeItems: 'center',
            bgcolor: '#e5eeff',
            color: blue,
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
      </Box>
      {children}
    </Paper>
  );
}

function ProgressCard({ summary }: { summary: ParticipantDashboardSummary }) {
  const trend = summary.score_trend;
  const chartWidth = 560;
  const chartHeight = 180;
  const padX = 48;
  const padY = 24;
  const usableW = chartWidth - padX * 2;
  const usableH = chartHeight - padY * 2;

  const coords = trend.map((item, idx) => {
    const x =
      trend.length === 1
        ? chartWidth / 2
        : padX + (idx / (trend.length - 1)) * usableW;
    const clampedPct = Math.min(100, Math.max(0, item.percentage));
    const y = padY + usableH - (clampedPct / 100) * usableH;
    return { x, y, item };
  });

  const polylinePoints = coords.map((p) => `${p.x},${p.y}`).join(' ');
  const delta =
    trend.length >= 2
      ? Number((trend[trend.length - 1].percentage - trend[0].percentage).toFixed(1))
      : null;

  return (
    <Paper elevation={0} sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4, border: '1px solid #e2e8f0' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: { sm: 'center' },
          justifyContent: 'space-between',
          gap: 2,
          flexDirection: { xs: 'column', sm: 'row' },
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 800 }}>
            <ShowChartOutlinedIcon sx={{ color: blue }} />
            Tren Persentase Skor Tryout
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Data otomatis dari {trend.length} sesi tryout terakhir Anda.
          </Typography>
        </Box>
      </Box>

      {trend.length === 0 ? (
        <Alert
          severity="info"
          sx={{ mt: 2.5, borderRadius: 3 }}
          action={
            <Button component={Link} to="/exams" size="small" variant="contained">
              Mulai Tryout
            </Button>
          }
        >
          Belum ada riwayat skor tryout. Selesaikan tryout pertama Anda untuk melihat grafik tren
          perkembangan di sini!
        </Alert>
      ) : (
        <>
          <Box sx={{ mt: 2.5, p: 2, borderRadius: 3, bgcolor: 'rgba(239,244,255,.65)' }}>
            <Box
              component="svg"
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              sx={{ width: '100%', height: { xs: 170, sm: 210 } }}
            >
              {[0, 50, 100].map((val) => {
                const y = padY + usableH - (val / 100) * usableH;
                return (
                  <g key={val}>
                    <line
                      x1={padX}
                      x2={chartWidth - padX}
                      y1={y}
                      y2={y}
                      stroke="#cbd5e1"
                      strokeDasharray="3 3"
                    />
                    <text x={8} y={y + 4} fill="#64748b" fontSize="11">
                      {val}%
                    </text>
                  </g>
                );
              })}
              {coords.length >= 2 && (
                <polyline
                  fill="none"
                  points={polylinePoints}
                  stroke={blue}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                />
              )}
              {coords.map(({ x, y, item }, index) => (
                <g key={item.attempt_id}>
                  <circle
                    cx={x}
                    cy={y}
                    r={index === coords.length - 1 ? 6.5 : 5}
                    fill={index === coords.length - 1 ? blue : '#ffffff'}
                    stroke={blue}
                    strokeWidth="3"
                  />
                  <text
                    x={x}
                    y={Math.max(14, y - 10)}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="11"
                    fontWeight="700"
                  >
                    {item.percentage}%
                  </text>
                </g>
              ))}
            </Box>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: `repeat(${trend.length}, minmax(0, 1fr))`,
                textAlign: 'center',
                borderTop: '1px solid #dce9ff',
                pt: 1,
                gap: 0.5,
                fontSize: 11,
              }}
            >
              {trend.map((item, idx) => (
                <Box key={item.attempt_id} sx={{ overflow: 'hidden' }}>
                  <Typography
                    variant="caption"
                    sx={{
                      display: 'block',
                      fontWeight: 700,
                      color: idx === trend.length - 1 ? blue : '#0f172a',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    #{item.attempt_id}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10 }}>
                    {item.finished_at
                      ? new Date(item.finished_at).toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                        })
                      : '-'}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
          {delta !== null && (
            <Box
              sx={{
                mt: 2,
                p: 1.5,
                borderRadius: 3,
                bgcolor: surfaceLow,
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              <InsightsOutlinedIcon sx={{ color: blue }} />
              <Typography variant="body2">
                Perubahan dari sesi pertama ke terbaru:{' '}
                <strong style={{ color: delta >= 0 ? '#15803d' : '#b91c1c' }}>
                  {delta >= 0 ? `+${delta}%` : `${delta}%`}
                </strong>
                . Pertahankan konsistensi latihan Anda!
              </Typography>
            </Box>
          )}
        </>
      )}
    </Paper>
  );
}

function DiagnosticCard({ summary }: { summary: ParticipantDashboardSummary }) {
  const sections = summary.section_diagnostics;
  const weakest = sections[0];
  const weakestTopics =
    (summary.weakest_topics && summary.weakest_topics.length > 0
      ? summary.weakest_topics
      : summary.topic_diagnostics?.slice(0, 4)) ?? [];
  const competencies = summary.competency_diagnostics ?? [];

  return (
    <Paper elevation={0} sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4, border: '1px solid #e2e8f0' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: { sm: 'center' },
          justifyContent: 'space-between',
          gap: 2,
          flexDirection: { xs: 'column', sm: 'row' },
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 800 }}>
            <PsychologyOutlinedIcon sx={{ color: blue }} />
            Diagnostik Penguasaan Subtes &amp; Topik
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Akurasi nyata per bagian ujian, topik materi, dan kompetensi dari riwayat tryout Anda.
          </Typography>
        </Box>
      </Box>

      {sections.length === 0 && weakestTopics.length === 0 ? (
        <Alert severity="info" sx={{ mt: 2.5, borderRadius: 3 }}>
          Diagnostik per subtes dan topik akan tampil otomatis setelah Anda menyelesaikan tryout.
        </Alert>
      ) : (
        <>
          {sections.length > 0 && (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
                gap: 1.5,
                mt: 2.5,
              }}
            >
              {sections.map((sec) => {
                const needsDrilling = sec.avg_percentage < 70;
                return (
                  <Box
                    key={`${sec.section_code}-${sec.section_name}`}
                    sx={{
                      p: 1.75,
                      borderRadius: 3,
                      bgcolor: needsDrilling ? '#fff1f2' : surfaceLow,
                      border: '1px solid',
                      borderColor: needsDrilling ? '#fecdd3' : '#dbeafe',
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 800 }}>
                        {sec.section_name}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 900, color: needsDrilling ? '#b91c1c' : blue }}
                      >
                        {sec.avg_percentage}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(100, Math.max(0, sec.avg_percentage))}
                      sx={{
                        mt: 1,
                        height: 7,
                        borderRadius: 99,
                        bgcolor: '#e2e8f0',
                        '& .MuiLinearProgress-bar': {
                          bgcolor: needsDrilling ? '#dc2626' : blue,
                          borderRadius: 99,
                        },
                      }}
                    />
                    <Box
                      sx={{
                        mt: 0.75,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: 11,
                        color: '#475569',
                      }}
                    >
                      <span>
                        Skor terakhir: <strong>{Math.round(sec.latest_score)}</strong> /{' '}
                        {Math.round(sec.max_score)}
                      </span>
                      {needsDrilling && (
                        <Box sx={{ color: '#b91c1c', display: 'flex', alignItems: 'center', gap: 0.4, fontWeight: 700 }}>
                          <WarningAmberOutlinedIcon sx={{ fontSize: 14 }} />
                          Perlu latihan
                        </Box>
                      )}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          )}

          {weakestTopics.length > 0 && (
            <Box sx={{ mt: 2.5 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.25 }}>
                Topik yang Perlu Ditingkatkan
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
                  gap: 1.25,
                }}
              >
                {weakestTopics.map((topic) => {
                  const pct = Math.min(100, Math.max(0, Number(topic.percentage) || 0));
                  const needsFocus = pct < 70;
                  return (
                    <Box
                      key={`dash-topic-${topic.topic_id}`}
                      sx={{
                        p: 1.5,
                        borderRadius: 2.5,
                        bgcolor: needsFocus ? '#fff7ed' : '#f8fafc',
                        border: '1px solid',
                        borderColor: needsFocus ? '#fed7aa' : '#e2e8f0',
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="body2" sx={{ fontWeight: 800 }}>
                            {topic.topic_name}
                          </Typography>
                          {topic.subject_name && (
                            <Typography variant="caption" color="text.secondary">
                              {topic.subject_name}
                            </Typography>
                          )}
                        </Box>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 900, color: needsFocus ? '#c2410c' : blue }}
                        >
                          {pct.toFixed(0)}%
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={pct}
                        sx={{
                          mt: 0.75,
                          height: 6,
                          borderRadius: 99,
                          bgcolor: '#e2e8f0',
                          '& .MuiLinearProgress-bar': {
                            bgcolor: needsFocus ? '#ea580c' : blue,
                            borderRadius: 99,
                          },
                        }}
                      />
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                        Benar {topic.correct_items} / {topic.total_items} soal
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            </Box>
          )}

          {competencies.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: 'block', mb: 0.75 }}>
                Ringkasan Kompetensi
              </Typography>
              <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap', gap: 0.75 }}>
                {competencies.slice(0, 6).map((comp) => (
                  <Chip
                    key={`dash-comp-${comp.competency_id}`}
                    size="small"
                    variant="outlined"
                    color={Number(comp.percentage) < 70 ? 'warning' : 'primary'}
                    label={`${comp.competency_name} (${Number(comp.percentage).toFixed(0)}%)`}
                    sx={{ fontWeight: 700 }}
                  />
                ))}
              </Stack>
            </Box>
          )}

          {(weakest || weakestTopics[0]) && (
            <Box
              sx={{
                mt: 3,
                p: 2,
                borderRadius: 3,
                color: '#ffffff',
                background: 'linear-gradient(90deg, #1d4ed8, #4f46e5)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1.5,
              }}
            >
              <AutoAwesomeOutlinedIcon sx={{ color: '#fde047', mt: 0.25 }} />
              <Box>
                <Typography sx={{ fontWeight: 800, fontSize: 14, color: '#ffffff' }}>
                  Rekomendasi Fokus Latihan Anda
                </Typography>
                <Typography sx={{ mt: 0.5, color: '#eff6ff', fontSize: 13, lineHeight: 1.6 }}>
                  {weakestTopics[0] ? (
                    <>
                      Topik dengan penguasaan terendah saat ini adalah{' '}
                      <strong>{weakestTopics[0].topic_name}</strong> ({Number(weakestTopics[0].percentage).toFixed(0)}%).
                      {weakest ? (
                        <>
                          {' '}
                          Pada level subtes, fokuskan juga latihan di <strong>{weakest.section_name}</strong> (
                          {weakest.avg_percentage}%).
                        </>
                      ) : null}
                    </>
                  ) : (
                    <>
                      Subtes dengan rata-rata terendah saat ini adalah{' '}
                      <strong>{weakest.section_name}</strong> ({weakest.avg_percentage}%). Ulangi
                      latihan pada subtes tersebut untuk meningkatkan kesiapan Anda.
                    </>
                  )}
                </Typography>
                <Button
                  component={Link}
                  to="/exams"
                  size="small"
                  endIcon={<ArrowForwardOutlinedIcon />}
                  sx={{
                    mt: 1.25,
                    bgcolor: '#ffffff',
                    color: blue,
                    fontWeight: 800,
                    '&:hover': { bgcolor: '#eff6ff' },
                  }}
                >
                  Latihan Sekarang
                </Button>
              </Box>
            </Box>
          )}
        </>
      )}
    </Paper>
  );
}

function ScheduleCard({ summary }: { summary: ParticipantDashboardSummary }) {
  const exams = summary.available_exams;

  return (
    <Paper elevation={0} sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4, border: '1px solid #e2e8f0' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Box>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 800 }}>
            <EventAvailableOutlinedIcon sx={{ color: blue }} />
            Ujian &amp; Tryout Tersedia
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Daftar modul aktif yang siap langsung Anda kerjakan.
          </Typography>
        </Box>
        <Button component={Link} to="/exams" size="small" sx={{ color: blue, fontWeight: 700 }}>
          Semua
        </Button>
      </Box>

      {exams.length === 0 ? (
        <Alert severity="info" sx={{ mt: 2, borderRadius: 2.5 }}>
          Belum ada modul ujian aktif yang dipublikasikan.
        </Alert>
      ) : (
        <Stack spacing={1.5} sx={{ mt: 2 }}>
          {exams.map((exam, idx) => (
            <Box
              key={exam.id}
              sx={{
                p: 1.75,
                borderRadius: 3,
                bgcolor: idx === 0 ? surfaceLow : '#f8fafc',
                border: '1px solid',
                borderColor: idx === 0 ? '#bfdbfe' : '#e2e8f0',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                <Stack direction="row" spacing={0.75}>
                  {exam.category_code && (
                    <Chip
                      label={exam.category_code}
                      size="small"
                      color={idx === 0 ? 'primary' : 'default'}
                      sx={{ fontWeight: 700, fontSize: 10 }}
                    />
                  )}
                  <Chip
                    label={exam.is_free ? 'Gratis' : exam.is_enrolled ? 'Terdaftar' : 'Paket'}
                    size="small"
                    color={exam.is_enrolled ? 'success' : 'warning'}
                    variant="outlined"
                    sx={{ fontWeight: 700, fontSize: 10 }}
                  />
                </Stack>
                <Typography sx={{ color: '#475569', fontSize: 11, fontWeight: 700 }}>
                  {exam.duration} Menit
                </Typography>
              </Box>
              <Typography sx={{ mt: 1, fontWeight: 800, fontSize: 14 }}>{exam.title}</Typography>
              <Button
                component={Link}
                to={exam.is_enrolled ? `/exams/${exam.id}` : '/packages'}
                fullWidth
                variant={idx === 0 ? 'contained' : 'outlined'}
                size="small"
                sx={{ mt: 1.25 }}
              >
                {exam.is_enrolled ? 'Buka Ruang Ujian' : 'Lihat Paket Akses'}
              </Button>
            </Box>
          ))}
        </Stack>
      )}
    </Paper>
  );
}

function ActivePackageCard({ summary }: { summary: ParticipantDashboardSummary }) {
  const packages = summary.active_packages;

  return (
    <Paper elevation={0} sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4, border: '1px solid #e2e8f0' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 800 }}>
          <Inventory2OutlinedIcon sx={{ color: blue }} />
          Paket Belajar Aktif
        </Typography>
        <Button component={Link} to="/packages" size="small" sx={{ color: blue, fontWeight: 700 }}>
          Katalog
        </Button>
      </Box>

      {packages.length === 0 ? (
        <Box sx={{ mt: 2, p: 2, borderRadius: 3, bgcolor: '#f8fafc', border: '1px dashed #cbd5e1' }}>
          <Typography variant="body2" color="text.secondary">
            Anda belum memiliki paket berbayar/kode akses aktif. Coba paket gratis atau tukarkan
            kode akses sekolah/bimbel!
          </Typography>
          <Button component={Link} to="/packages" variant="outlined" size="small" sx={{ mt: 1.5 }}>
            Jelajahi Paket Tryout
          </Button>
        </Box>
      ) : (
        <Stack spacing={1.25} sx={{ mt: 2 }}>
          {packages.map((pkg) => (
            <Box
              key={pkg.invoice_number}
              sx={{ p: 1.75, borderRadius: 3, bgcolor: surfaceLow, border: '1px solid #dbeafe' }}
            >
              <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
                <Box>
                  <Typography sx={{ fontWeight: 800, fontSize: 14 }}>{pkg.package_title}</Typography>
                  <Typography sx={{ mt: 0.4, color: '#475569', fontSize: 12 }}>
                    {pkg.exam_count} modul ujian • Masa aktif{' '}
                    {pkg.duration_days > 0 ? `${pkg.duration_days} hari` : 'Selamanya'}
                  </Typography>
                </Box>
                <Chip
                  label="AKTIF"
                  size="small"
                  color="success"
                  sx={{ fontWeight: 800, fontSize: 10 }}
                />
              </Box>
            </Box>
          ))}
        </Stack>
      )}
    </Paper>
  );
}

function LeaderboardCard({ summary }: { summary: ParticipantDashboardSummary }) {
  const lb = summary.latest_leaderboard;

  return (
    <Paper elevation={0} sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4, border: '1px solid #e2e8f0' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Box>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 800 }}>
            <EmojiEventsOutlinedIcon sx={{ color: '#eab308' }} />
            Papan Peringkat Terbaru
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {lb ? `${lb.exam_title} (${lb.total_participants} peserta)` : 'Belum ada data peringkat'}
          </Typography>
        </Box>
      </Box>

      {!lb || lb.entries.length === 0 ? (
        <Alert severity="info" sx={{ mt: 2, borderRadius: 2.5 }}>
          Peringkat akan muncul otomatis setelah ada peserta yang menyelesaikan tryout.
        </Alert>
      ) : (
        <Stack spacing={1} sx={{ mt: 2 }}>
          {lb.entries.map((entry) => (
            <Box
              key={entry.attempt_id}
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                p: 1.25,
                borderRadius: 3,
                bgcolor: entry.is_me ? blue : surfaceLow,
                color: entry.is_me ? '#ffffff' : '#0f172a',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                <Typography
                  sx={{
                    width: 26,
                    color: entry.is_me ? '#fde047' : '#b45309',
                    fontWeight: 800,
                    textAlign: 'center',
                  }}
                >
                  #{entry.rank}
                </Typography>
                <Avatar
                  sx={{
                    width: 30,
                    height: 30,
                    bgcolor: entry.is_me ? '#ffffff' : '#fef3c7',
                    color: entry.is_me ? blue : '#92400e',
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  {getInitials(entry.display_name)}
                </Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontSize: 13,
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {entry.display_name} {entry.is_me ? '(Anda)' : ''}
                  </Typography>
                  <Typography
                    sx={{ color: entry.is_me ? '#dbeafe' : '#64748b', fontSize: 11 }}
                  >
                    Akurasi {entry.percentage}%
                  </Typography>
                </Box>
              </Box>
              <Typography sx={{ fontWeight: 900, fontSize: 15 }}>
                {Math.round(entry.total_score)}
              </Typography>
            </Box>
          ))}
        </Stack>
      )}
    </Paper>
  );
}

function SupportCard() {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, md: 3 },
        borderRadius: 4,
        border: '1px solid #e2e8f0',
        display: 'flex',
        alignItems: { md: 'center' },
        justifyContent: 'space-between',
        gap: 2,
        flexDirection: { xs: 'column', md: 'row' },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 3,
            display: 'grid',
            placeItems: 'center',
            bgcolor: '#e5eeff',
            color: blue,
            flexShrink: 0,
          }}
        >
          <SupportAgentOutlinedIcon />
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 800 }}>
            Butuh Bantuan Teknis CBT atau Aktivasi Paket?
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Periksa status pesanan Anda atau kelola keamanan akun dan privasi kapan saja.
          </Typography>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', gap: 1, width: { xs: '100%', md: 'auto' } }}>
        <Button component={Link} to="/orders" fullWidth variant="outlined">
          Status Pesanan
        </Button>
        <Button component={Link} to="/profile" fullWidth variant="contained">
          Pengaturan Akun
        </Button>
      </Box>
    </Paper>
  );
}
