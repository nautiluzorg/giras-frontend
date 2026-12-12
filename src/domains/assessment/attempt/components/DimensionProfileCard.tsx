import { Alert, Box, Chip, LinearProgress, Paper, Stack, Typography } from '@mui/material';
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined';

import type { AttemptDimensionProfileSummary } from '../types/attempt.types';

interface DimensionProfileCardProps {
  profile: AttemptDimensionProfileSummary;
}

export default function DimensionProfileCard({ profile }: DimensionProfileCardProps) {
  return (
    <Paper
      sx={{
        p: 3,
        mt: 3,
        borderRadius: 3,
        boxShadow: '0 4px 20px rgba(15,23,42,.06)',
        '@media print': { boxShadow: 'none', border: '1px solid #cbd5e1' },
      }}
    >
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
        <PsychologyOutlinedIcon sx={{ color: '#0037b0' }} />
        <Typography variant="h6" sx={{ fontWeight: 800 }}>
          Profil Multi-Dimensi (Eksplorasi &amp; Pengembangan Diri)
        </Typography>
        <Chip size="small" color="info" variant="outlined" label="Non-Diagnostik" sx={{ fontWeight: 700 }} />
      </Stack>

      <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
        {profile.disclaimer}
      </Alert>

      {profile.dominant_dimensions.length > 0 && (
        <Box sx={{ mb: 2.5 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: 'block', mb: 0.75 }}>
            Dimensi Paling Menonjol:
          </Typography>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
            {profile.dominant_dimensions.map((dom, idx) => (
              <Chip
                key={dom.code}
                color={idx === 0 ? 'primary' : 'secondary'}
                label={`#${idx + 1} ${dom.name} (${Number(dom.percentage).toFixed(1)}%${dom.band_label ? ` • ${dom.band_label}` : ''})`}
                sx={{ fontWeight: 700 }}
              />
            ))}
          </Stack>
        </Box>
      )}

      <Stack spacing={2}>
        {profile.dimensions.map((dim) => {
          const pct = Math.min(100, Math.max(0, Number(dim.percentage) || 0));
          const barColor = dim.color_hex || '#0037b0';
          return (
            <Paper key={dim.code} variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: '#f8fafc' }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1}
                sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, mb: 0.75 }}
              >
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.75 }}>
                  <Chip
                    size="small"
                    label={`#${dim.rank}`}
                    sx={{ bgcolor: barColor, color: '#fff', fontWeight: 800 }}
                  />
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                    {dim.name}
                  </Typography>
                  {dim.band_label && (
                    <Chip size="small" variant="outlined" label={dim.band_label} />
                  )}
                </Stack>
                <Typography variant="body2" sx={{ fontWeight: 800, color: barColor }}>
                  {pct.toFixed(1)}% ({dim.raw_score} / {dim.max_possible_score})
                </Typography>
              </Stack>

              <LinearProgress
                variant="determinate"
                value={pct}
                sx={{
                  height: 8,
                  borderRadius: 99,
                  bgcolor: '#e2e8f0',
                  '& .MuiLinearProgress-bar': { bgcolor: barColor },
                }}
              />

              {dim.interpretation_summary && (
                <Typography variant="body2" sx={{ mt: 1.25, color: 'text.primary' }}>
                  {dim.interpretation_summary}
                </Typography>
              )}
              {dim.recommendations && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                  <strong>Saran Eksplorasi:</strong> {dim.recommendations}
                </Typography>
              )}
            </Paper>
          );
        })}
      </Stack>
    </Paper>
  );
}
