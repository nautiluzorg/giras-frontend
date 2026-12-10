import {
  Box,
  Chip,
  Typography,
} from '@mui/material';

import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';

import { Link } from 'react-router-dom';

import GirasButton from '@/components/ui/GirasButton';
import GirasCard from '@/components/ui/GirasCard';

import type { Exam } from '../types/exam.types';

interface ExamCardProps {
  exam: Exam;
  onStart?: (exam: Exam) => void;
  isStarting?: boolean;
}

export default function ExamCard({
  exam,
  onStart,
  isStarting = false,
}: ExamCardProps) {
  return (
    <GirasCard
      sx={{
        p: 0,
        overflow: 'hidden',
        border: '1px solid #e5eeff',
        boxShadow: '0 2px 12px rgba(15,23,42,.05)',
      }}
    >
      <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
            <Chip
              icon={<FactCheckOutlinedIcon />}
              label={exam.assessment_status_label || (exam.is_active ? 'Simulasi Persiapan' : 'Tidak Aktif')}
              size="small"
              sx={{
                bgcolor: exam.is_active ? '#dcfce7' : '#f1f5f9',
                color: exam.is_active ? '#166534' : '#64748b',
                fontWeight: 900,
                fontSize: '0.62rem',
              }}
            />
            {exam.requires_token && (
              <Chip
                icon={<KeyOutlinedIcon sx={{ fontSize: 14 }} />}
                label="Perlu Token"
                size="small"
                color="warning"
                variant="outlined"
                sx={{ fontWeight: 800, fontSize: '0.62rem' }}
              />
            )}
          </Box>
          <Typography variant="caption" sx={{ color: '#2563eb', fontWeight: 900 }}>
            {exam.category_name || exam.education_level_name || 'Paket GIRAS'}
          </Typography>
        </Box>

        <Typography variant="h6" sx={{ fontWeight: 900, lineHeight: 1.35 }}>
          {exam.title}
        </Typography>

        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1, p: 1.25, borderRadius: 2, bgcolor: '#eff4ff' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
            <AccessTimeOutlinedIcon sx={{ fontSize: 17, color: '#2563eb' }} />
            <Typography variant="caption">{exam.duration} menit</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
            <FactCheckOutlinedIcon sx={{ fontSize: 17, color: '#2563eb' }} />
            <Typography variant="caption">{exam.exam_type_name || 'Simulasi CBT'}</Typography>
          </Box>
        </Box>

        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75, color: '#434655', fontSize: '0.78rem' }}>
          <CheckCircleOutlinedIcon sx={{ color: '#2563eb', fontSize: 17, mt: 0.15, flexShrink: 0 }} />
          {exam.effective_disclaimer || 'Pengerjaan terhubung dengan timer dan halaman attempt.'}
        </Typography>
      </Box>

      <Box sx={{ p: 2, bgcolor: 'rgba(239,244,255,.5)', display: 'flex', gap: 1 }}>
        <GirasButton
          component={Link}
          to={`/exams/${exam.id}`}
          variant="outlined"
          startIcon={<VisibilityOutlinedIcon />}
          sx={{ flex: 1 }}
        >
          Detail
        </GirasButton>

        <GirasButton
          variant="contained"
          disabled={!exam.is_active || isStarting}
          onClick={() => onStart?.(exam)}
          endIcon={<ArrowForwardOutlinedIcon />}
          sx={{ flex: 1 }}
        >
          {isStarting ? 'Memulai...' : 'Tryout'}
        </GirasButton>
      </Box>
    </GirasCard>
  );
}
