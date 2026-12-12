import { useRef, useState } from 'react';
import { Alert, Box, Button, Chip, LinearProgress, Paper, Stack, Typography } from '@mui/material';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import HeadphonesOutlinedIcon from '@mui/icons-material/HeadphonesOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import PauseCircleOutlinedIcon from '@mui/icons-material/PauseCircleOutlined';
import PlayCircleOutlinedIcon from '@mui/icons-material/PlayCircleOutlined';

import { getApiErrorMessage } from '@/core/api/apiError';

import type { AttemptAssetSnapshot } from '../types/attempt.types';

interface ListeningAudioPlayerProps {
  asset: AttemptAssetSnapshot;
  onRecordPlay?: (assetId: number) => Promise<AttemptAssetSnapshot>;
}

export default function ListeningAudioPlayer({
  asset,
  onRecordPlay,
}: ListeningAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [overrideAsset, setOverrideAsset] = useState<AttemptAssetSnapshot | null>(null);
  const localAsset = overrideAsset?.id === asset.id ? overrideAsset : asset;
  const [isPlaying, setIsPlaying] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (localAsset.asset_type === 'IMAGE') {
    return (
      <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, bgcolor: '#fff' }}>
        {localAsset.title && (
          <Typography variant="caption" sx={{ fontWeight: 700, display: 'block', mb: 1 }}>
            {localAsset.title}
          </Typography>
        )}
        <Box
          component="img"
          src={localAsset.file_url}
          alt={localAsset.title || 'Lampiran gambar'}
          loading="lazy"
          decoding="async"
          sx={{ maxWidth: '100%', maxHeight: 320, borderRadius: 1.5 }}
        />
      </Paper>
    );
  }

  if (localAsset.asset_type === 'DOCUMENT') {
    return (
      <Paper
        variant="outlined"
        sx={{
          p: 1.5,
          borderRadius: 2,
          bgcolor: '#f8fafc',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          flexWrap: 'wrap',
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <DescriptionOutlinedIcon color="primary" />
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              {localAsset.title || 'Dokumen Lampiran (PDF)'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Dokumen pendukung soal
            </Typography>
          </Box>
        </Stack>
        <Button
          size="small"
          variant="outlined"
          component="a"
          href={localAsset.file_url}
          target="_blank"
          rel="noopener noreferrer"
          endIcon={<OpenInNewOutlinedIcon />}
        >
          Buka PDF
        </Button>
      </Paper>
    );
  }

  const isLimited = localAsset.max_plays > 0;
  const remaining = localAsset.remaining_plays;
  const exhausted = isLimited && (!localAsset.can_play || (remaining !== null && remaining <= 0));

  const handlePlayToggle = async () => {
    setErrorMsg(null);
    const el = audioRef.current;
    if (!el) return;

    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
      return;
    }

    // Resume mid-track playback without consuming an extra play credit
    if (el.currentTime > 0 && !el.ended && el.currentTime < (el.duration || Number.MAX_VALUE)) {
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setErrorMsg('Gagal memutar audio di browser ini.');
      }
      return;
    }

    if (exhausted) {
      setErrorMsg('Kuota pemutaran audio untuk soal ini telah habis.');
      return;
    }

    setIsStarting(true);
    try {
      if (onRecordPlay) {
        const updated = await onRecordPlay(localAsset.id);
        setOverrideAsset(updated);
      }
      el.currentTime = 0;
      await el.play();
      setIsPlaying(true);
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Gagal memulai pemutaran audio.') ??
          'Gagal memulai pemutaran audio.',
      );
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.75,
        borderRadius: 2,
        bgcolor: '#f1f5ff',
        borderColor: '#c7d7fe',
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ alignItems: { xs: 'stretch', sm: 'center' }, justifyContent: 'space-between' }}
      >
        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', minWidth: 0 }}>
          <HeadphonesOutlinedIcon sx={{ color: '#0037b0', flexShrink: 0 }} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 800, color: '#0b1c30' }} noWrap>
              {localAsset.title || 'Audio Listening'}
            </Typography>
            <Stack direction="row" spacing={0.75} sx={{ mt: 0.5, flexWrap: 'wrap', gap: 0.5 }}>
              {localAsset.duration_seconds != null && (
                <Chip size="small" label={`Durasi ${localAsset.duration_seconds} dtk`} variant="outlined" />
              )}
              {isLimited ? (
                <Chip
                  size="small"
                  color={exhausted ? 'error' : 'primary'}
                  label={
                    exhausted
                      ? 'Kuota putar habis'
                      : `Sisa putar: ${remaining ?? 0} / ${localAsset.max_plays}`
                  }
                  sx={{ fontWeight: 700 }}
                />
              ) : (
                <Chip size="small" label="Putar tanpa batas" variant="outlined" />
              )}
            </Stack>
          </Box>
        </Stack>

        <Button
          variant="contained"
          size="small"
          disabled={isStarting || (!isPlaying && exhausted && progressPct === 0)}
          startIcon={isPlaying ? <PauseCircleOutlinedIcon /> : <PlayCircleOutlinedIcon />}
          onClick={() => void handlePlayToggle()}
          sx={{ bgcolor: '#0037b0', flexShrink: 0 }}
        >
          {isStarting ? 'Memuat...' : isPlaying ? 'Jeda Audio' : exhausted ? 'Kuota Habis' : 'Putar Audio'}
        </Button>
      </Stack>

      <LinearProgress
        variant="determinate"
        value={progressPct}
        sx={{ mt: 1.25, height: 6, borderRadius: 3, bgcolor: '#dbeafe' }}
      />

      <audio
        ref={audioRef}
        src={localAsset.file_url}
        preload="none"
        onTimeUpdate={(e) => {
          const target = e.currentTarget;
          if (target.duration && Number.isFinite(target.duration)) {
            setProgressPct(Math.min(100, (target.currentTime / target.duration) * 100));
          }
        }}
        onEnded={() => {
          setIsPlaying(false);
          setProgressPct(0);
        }}
        onPause={() => setIsPlaying(false)}
      />

      {errorMsg && (
        <Alert severity="warning" sx={{ mt: 1, py: 0.25 }}>
          {errorMsg}
        </Alert>
      )}
    </Paper>
  );
}
