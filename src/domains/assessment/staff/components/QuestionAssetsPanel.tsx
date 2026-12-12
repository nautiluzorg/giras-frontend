import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AudioFileOutlinedIcon from '@mui/icons-material/AudioFileOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';

import { getApiErrorMessage } from '@/core/api/apiError';

import {
  deleteQuestionAsset,
  uploadQuestionAsset,
  type QuestionAssetItem,
} from '../api/staffApi';

interface QuestionAssetsPanelProps {
  questionVersionId: number;
  assets: QuestionAssetItem[];
  editable: boolean;
  orgId?: number;
  onUpdated: () => void;
}

export default function QuestionAssetsPanel({
  questionVersionId,
  assets,
  editable,
  orgId,
  onUpdated,
}: QuestionAssetsPanelProps) {
  const [assetType, setAssetType] = useState<'AUDIO' | 'IMAGE' | 'DOCUMENT'>('AUDIO');
  const [title, setTitle] = useState('');
  const [maxPlays, setMaxPlays] = useState('2');
  const [rightsOwner, setRightsOwner] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (file: File | null) => {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      await uploadQuestionAsset({
        file,
        asset_type: assetType,
        question_version_id: questionVersionId,
        title: title.trim() || file.name,
        max_plays: assetType === 'AUDIO' ? Math.max(0, Number(maxPlays) || 0) : 0,
        rights_owner: rightsOwner.trim(),
        orgId,
      });
      setTitle('');
      setRightsOwner('');
      onUpdated();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal mengunggah lampiran aset.') ?? 'Gagal mengunggah aset.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (assetId: number) => {
    setError(null);
    try {
      await deleteQuestionAsset(assetId, orgId);
      onUpdated();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menghapus aset.') ?? 'Gagal menghapus aset.');
    }
  };

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: '#f8fafc' }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
        Multi-Aset Soal (Audio Listening / Gambar / PDF)
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 1.5 }}>
          {error}
        </Alert>
      )}

      {assets.length === 0 ? (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
          Belum ada lampiran multi-aset pada versi soal ini.
        </Typography>
      ) : (
        <Stack spacing={1} sx={{ mb: 1.5 }}>
          {assets.map((asset) => (
            <Paper
              key={asset.id}
              variant="outlined"
              sx={{
                p: 1,
                px: 1.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
                bgcolor: '#fff',
              }}
            >
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minWidth: 0 }}>
                {asset.asset_type === 'AUDIO' ? (
                  <AudioFileOutlinedIcon color="primary" fontSize="small" />
                ) : asset.asset_type === 'DOCUMENT' ? (
                  <DescriptionOutlinedIcon color="secondary" fontSize="small" />
                ) : (
                  <ImageOutlinedIcon color="success" fontSize="small" />
                )}
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }} noWrap>
                    {asset.title || asset.asset_type_label}
                  </Typography>
                  <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                    <Chip size="small" label={asset.asset_type} />
                    {asset.asset_type === 'AUDIO' && (
                      <Chip
                        size="small"
                        variant="outlined"
                        label={asset.max_plays > 0 ? `Maks ${asset.max_plays}x putar` : 'Tak terbatas'}
                      />
                    )}
                    {asset.rights_owner && (
                      <Chip size="small" variant="outlined" label={`Hak: ${asset.rights_owner}`} />
                    )}
                  </Stack>
                </Box>
              </Stack>
              {editable && (
                <IconButton
                  size="small"
                  color="error"
                  aria-label={`Hapus aset ${asset.title}`}
                  onClick={() => void handleDelete(asset.id)}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              )}
            </Paper>
          ))}
        </Stack>
      )}

      {editable && (
        <Stack spacing={1.25}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <TextField
              select
              size="small"
              label="Tipe Aset"
              value={assetType}
              onChange={(e) => setAssetType(e.target.value as 'AUDIO' | 'IMAGE' | 'DOCUMENT')}
              sx={{ minWidth: 150 }}
            >
              <MenuItem value="AUDIO">Audio Listening</MenuItem>
              <MenuItem value="IMAGE">Gambar (WebP)</MenuItem>
              <MenuItem value="DOCUMENT">Dokumen PDF</MenuItem>
            </TextField>
            <TextField
              size="small"
              fullWidth
              label="Judul Lampiran"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="mis. Listening Track 01"
            />
            {assetType === 'AUDIO' && (
              <TextField
                size="small"
                type="number"
                label="Maks Putar (0=bebas)"
                value={maxPlays}
                onChange={(e) => setMaxPlays(e.target.value)}
                sx={{ width: { xs: '100%', sm: 165 } }}
                slotProps={{ htmlInput: { min: 0, max: 100 } }}
              />
            )}
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: 'center' }}>
            <TextField
              size="small"
              fullWidth
              label="Pemilik Hak Cipta / Sumber (opsional)"
              value={rightsOwner}
              onChange={(e) => setRightsOwner(e.target.value)}
            />
            <Button
              component="label"
              variant="outlined"
              size="small"
              disabled={uploading}
              startIcon={<UploadFileOutlinedIcon />}
              sx={{ flexShrink: 0 }}
            >
              {uploading ? 'Mengunggah...' : 'Unggah File'}
              <input
                type="file"
                hidden
                accept={
                  assetType === 'AUDIO'
                    ? 'audio/*,.mp3,.ogg,.wav,.m4a,.webm'
                    : assetType === 'DOCUMENT'
                      ? 'application/pdf,.pdf'
                      : 'image/*'
                }
                onChange={(e) => {
                  const chosen = e.target.files?.[0] ?? null;
                  e.target.value = '';
                  void handleFileChange(chosen);
                }}
              />
            </Button>
          </Stack>
        </Stack>
      )}
    </Paper>
  );
}
