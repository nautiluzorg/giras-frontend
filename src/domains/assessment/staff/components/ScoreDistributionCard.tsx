import { Box, Chip, Paper, Stack, Typography } from '@mui/material';

import type { ExamScoreDistribution } from '@/domains/assessment/attempt/types/attempt.types';

interface ScoreDistributionCardProps {
  distribution: ExamScoreDistribution;
}

export default function ScoreDistributionCard({ distribution }: ScoreDistributionCardProps) {
  const maxBinCount = Math.max(1, ...distribution.histogram.map((b) => b.count));

  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, mb: 2 }}
      >
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            Distribusi Nilai &amp; Kuartil
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Statistik agregat hasil attempt selesai untuk {distribution.exam_title}
          </Typography>
        </Box>
        <Chip
          size="small"
          color="primary"
          label={`${distribution.attempt_count} attempt`}
          sx={{ fontWeight: 700 }}
        />
      </Stack>

      {distribution.attempt_count === 0 ? (
        <Typography variant="body2" color="text.secondary">
          Belum ada attempt selesai untuk menampilkan distribusi nilai.
        </Typography>
      ) : (
        <>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
              gap: 1.5,
              mb: 2.5,
            }}
          >
            <StatTile label="Rata-rata Skor" value={formatNum(distribution.mean_score)} />
            <StatTile
              label="Kuartil (Q1 / Med / Q3)"
              value={`${formatNum(distribution.q1)} / ${formatNum(distribution.median)} / ${formatNum(distribution.q3)}`}
            />
            <StatTile
              label="Std Dev • Rentang"
              value={`${formatNum(distribution.std_dev)} (${formatNum(distribution.min_score)}–${formatNum(distribution.max_score)})`}
            />
            <StatTile
              label={
                distribution.mean_scaled_score != null ? 'Rata-rata Skala' : 'Tingkat Lulus Simulasi'
              }
              value={
                distribution.mean_scaled_score != null
                  ? formatNum(distribution.mean_scaled_score)
                  : distribution.pass_rate_pct != null
                    ? `${distribution.pass_rate_pct}%`
                    : '-'
              }
            />
          </Box>

          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: 'block', mb: 1 }}>
            Histogram Persentase Nilai Peserta
          </Typography>
          <Stack spacing={0.75}>
            {distribution.histogram.map((bin) => {
              const widthPct = Math.round((bin.count / maxBinCount) * 100);
              return (
                <Stack
                  key={bin.label}
                  direction="row"
                  spacing={1.5}
                  sx={{ alignItems: 'center' }}
                >
                  <Typography
                    variant="caption"
                    sx={{ width: 84, flexShrink: 0, fontWeight: 600, color: 'text.secondary' }}
                  >
                    {bin.label}
                  </Typography>
                  <Box
                    sx={{
                      flex: 1,
                      height: 16,
                      bgcolor: '#eff4ff',
                      borderRadius: 1,
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      sx={{
                        width: `${widthPct}%`,
                        height: '100%',
                        bgcolor: '#0037b0',
                        borderRadius: 1,
                        transition: 'width .25s ease',
                      }}
                    />
                  </Box>
                  <Typography variant="caption" sx={{ width: 32, textAlign: 'right', fontWeight: 700 }}>
                    {bin.count}
                  </Typography>
                </Stack>
              );
            })}
          </Stack>
        </>
      )}
    </Paper>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, bgcolor: '#f8fafc' }}>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 800, mt: 0.25 }}>
        {value}
      </Typography>
    </Paper>
  );
}

function formatNum(val: number | null): string {
  if (val == null) return '-';
  return Number.isInteger(val) ? String(val) : val.toFixed(2);
}
