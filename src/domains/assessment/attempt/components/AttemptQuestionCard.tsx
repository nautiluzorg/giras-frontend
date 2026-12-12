import {
  Box,
  Card,
  Checkbox,
  Chip,
  FormControlLabel,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CloudDoneOutlinedIcon from '@mui/icons-material/CloudDoneOutlined';
import CloudOffOutlinedIcon from '@mui/icons-material/CloudOffOutlined';
import CloudSyncOutlinedIcon from '@mui/icons-material/CloudSyncOutlined';

import MathText from '@/components/ui/MathText';

import { hasAnswerValue, type LocalAnswerValue } from '../stores/attemptStore';
import type { AttemptAssetSnapshot, AttemptQuestionSnapshot } from '../types/attempt.types';

import ListeningAudioPlayer from './ListeningAudioPlayer';

const TEXT_QUESTION_TYPES = new Set(['ESSAY', 'SHORT_ANSWER', 'NUMERICAL']);

interface AttemptQuestionCardProps {
  question: AttemptQuestionSnapshot;
  answerValue?: LocalAnswerValue;
  isMarked: boolean;
  isSaving: boolean;
  isPendingLocal: boolean;
  disableCopyPaste: boolean;
  questionFontSize: string;
  optionFontSize: string;
  onToggleMark: (questionId: number) => void;
  onSingleSelect: (questionId: number, optionId: number) => void;
  onMultiToggle: (questionId: number, optionId: number) => void;
  onTextChange: (questionId: number, text: string) => void;
  onMatchingChange?: (questionId: number, optionId: number, target: string) => void;
  onRecordAssetPlay?: (assetId: number) => Promise<AttemptAssetSnapshot>;
}

export default function AttemptQuestionCard({
  question,
  answerValue,
  isMarked,
  isSaving,
  isPendingLocal,
  disableCopyPaste,
  questionFontSize,
  optionFontSize,
  onToggleMark,
  onSingleSelect,
  onMultiToggle,
  onTextChange,
  onMatchingChange,
  onRecordAssetPlay,
}: AttemptQuestionCardProps) {
  const isAnswered = hasAnswerValue(answerValue);

  return (
    <Card
      sx={{
        p: { xs: 1.5, sm: 2.5 },
        borderRadius: 3,
        boxShadow: '0 2px 12px rgba(15,23,42,.05)',
        userSelect: disableCopyPaste ? 'none' : 'auto',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          flexWrap: 'wrap',
          mb: 1.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 1.5,
              bgcolor: '#0037b0',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 800,
            }}
          >
            {String(question.order).padStart(2, '0')}
          </Box>
          {question.section && (
            <Chip
              size="small"
              label={`${question.section.code} • ${question.section.name}`}
              sx={{ bgcolor: '#0037b0', color: '#fff', fontWeight: 700 }}
            />
          )}
          <Chip
            size="small"
            label={questionTypeLabel(question.question_type)}
            sx={{ bgcolor: '#dae2fd', color: '#3f465c', fontWeight: 700 }}
          />
          <Chip
            size="small"
            label={`Bobot ${question.weight}`}
            variant="outlined"
            sx={{ fontWeight: 600 }}
          />
          {question.section?.scoring_method === 'PENALTY' &&
            Number(question.section.penalty_per_wrong ?? 0) > 0 && (
              <Chip
                size="small"
                color="warning"
                variant="outlined"
                label={`Penalti salah: -${Number(question.section.penalty_per_wrong)} • Kosong: 0`}
                sx={{ fontWeight: 700 }}
              />
            )}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={isMarked}
                onChange={() => onToggleMark(question.id)}
                size="small"
              />
            }
            label={
              <Typography variant="caption" sx={{ color: '#753000', fontWeight: 800 }}>
                Ragu-ragu
              </Typography>
            }
            sx={{
              m: 0,
              px: 1,
              borderRadius: 1.5,
              bgcolor: isMarked ? '#ffdbca' : '#f8f9ff',
            }}
          />
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 0.5 }}
          >
            {isSaving ? (
              <CloudSyncOutlinedIcon sx={{ fontSize: 16, color: '#9a4200' }} />
            ) : isPendingLocal ? (
              <CloudOffOutlinedIcon sx={{ fontSize: 16, color: '#b45309' }} />
            ) : (
              <CloudDoneOutlinedIcon
                sx={{ fontSize: 16, color: isAnswered ? '#0037b0' : '#747686' }}
              />
            )}
            {isSaving
              ? 'Menyimpan...'
              : isPendingLocal
                ? 'Tersimpan lokal (antre)'
                : isAnswered
                  ? 'Tersimpan di server'
                  : 'Belum dijawab'}
          </Typography>
        </Box>
      </Box>

      {question.stimulus && (
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            mb: 2,
            borderRadius: 2,
            bgcolor: '#f1f5ff',
            borderColor: '#c7d7fe',
          }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#0037b0', mb: 0.75 }}>
            {question.stimulus.title}
          </Typography>
          {question.stimulus.content && (
            <MathText
              text={question.stimulus.content}
              sx={{ fontSize: '0.875rem', lineHeight: 1.65 }}
            />
          )}
          {question.stimulus.media_url && (
            <Box
              component="img"
              src={question.stimulus.media_url}
              alt={question.stimulus.title}
              loading="lazy"
              decoding="async"
              sx={{ mt: 1.5, maxWidth: '100%', maxHeight: 320, borderRadius: 2 }}
            />
          )}
          {question.stimulus.assets && question.stimulus.assets.length > 0 && (
            <Stack spacing={1.25} sx={{ mt: 1.5 }}>
              {question.stimulus.assets.map((asset) => (
                <ListeningAudioPlayer
                  key={asset.id}
                  asset={asset}
                  onRecordPlay={onRecordAssetPlay}
                />
              ))}
            </Stack>
          )}
        </Paper>
      )}

      <MathText
        text={question.question_text}
        sx={{
          fontSize: questionFontSize,
          lineHeight: 1.7,
          mb: 2,
        }}
      />

      {question.media_url && (
        <Box
          component="img"
          src={question.media_url}
          alt={`Gambar soal ${question.order}`}
          loading="lazy"
          decoding="async"
          sx={{ mb: 2, maxWidth: '100%', maxHeight: 340, borderRadius: 2 }}
        />
      )}

      {question.assets && question.assets.length > 0 && (
        <Stack spacing={1.25} sx={{ mb: 2 }}>
          {question.assets.map((asset) => (
            <ListeningAudioPlayer
              key={asset.id}
              asset={asset}
              onRecordPlay={onRecordAssetPlay}
            />
          ))}
        </Stack>
      )}

      <QuestionInput
        question={question}
        answerValue={answerValue}
        optionFontSize={optionFontSize}
        onSingleSelect={(optId) => onSingleSelect(question.id, optId)}
        onMultiToggle={(optId) => onMultiToggle(question.id, optId)}
        onTextChange={(text) => onTextChange(question.id, text)}
        onMatchingChange={(optId, target) => onMatchingChange?.(question.id, optId, target)}
      />
    </Card>
  );
}

function QuestionInput({
  question,
  answerValue,
  optionFontSize,
  onSingleSelect,
  onMultiToggle,
  onTextChange,
  onMatchingChange,
}: {
  question: AttemptQuestionSnapshot;
  answerValue?: LocalAnswerValue;
  optionFontSize: string;
  onSingleSelect: (optionId: number) => void;
  onMultiToggle: (optionId: number) => void;
  onTextChange: (text: string) => void;
  onMatchingChange: (optionId: number, target: string) => void;
}) {
  if (question.question_type === 'MATCHING') {
    const currentMap = answerValue?.matchingAnswers ?? {};
    const targets = question.matching_targets ?? [];
    return (
      <Stack spacing={1.25}>
        <Typography variant="caption" color="text.secondary">
          Pasangkan setiap pernyataan di sebelah kiri dengan pasangan yang paling tepat di sebelah
          kanan.
        </Typography>
        {question.options.map((option) => {
          const chosen = currentMap[String(option.id)] ?? '';
          return (
            <Stack
              key={option.id}
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              sx={{
                p: 1.5,
                borderRadius: 2,
                border: '1px solid',
                borderColor: chosen ? '#0037b0' : '#e5eeff',
                bgcolor: chosen ? 'rgba(220,225,255,.35)' : '#fff',
                alignItems: { xs: 'stretch', sm: 'center' },
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 1,
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: 1.5,
                    flexShrink: 0,
                    display: 'grid',
                    placeItems: 'center',
                    bgcolor: chosen ? '#0037b0' : '#e5eeff',
                    color: chosen ? '#fff' : '#0b1c30',
                    fontWeight: 800,
                  }}
                >
                  {optionLetter(option.order)}
                </Box>
                <MathText
                  text={option.option_text}
                  sx={{ flex: 1, fontSize: optionFontSize, lineHeight: 1.5, pt: 0.25 }}
                />
              </Box>
              <TextField
                select
                size="small"
                label="Pilih pasangan"
                value={chosen}
                onChange={(event) => onMatchingChange(option.id, event.target.value)}
                sx={{ minWidth: { sm: 240 } }}
              >
                <MenuItem value="">-- Belum dipasangkan --</MenuItem>
                {targets.map((target) => (
                  <MenuItem key={target} value={target}>
                    {target}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
          );
        })}
      </Stack>
    );
  }

  if (TEXT_QUESTION_TYPES.has(question.question_type) || question.options.length === 0) {
    return (
      <TextField
        fullWidth
        multiline={question.question_type === 'ESSAY'}
        minRows={question.question_type === 'ESSAY' ? 4 : 1}
        placeholder={
          question.question_type === 'NUMERICAL'
            ? 'Masukkan jawaban angka...'
            : 'Tulis jawaban Anda di sini...'
        }
        slotProps={{
          htmlInput: {
            'aria-label': `Jawaban soal nomor ${question.order}`,
          },
        }}
        value={answerValue?.answerText ?? ''}
        onChange={(event) => onTextChange(event.target.value)}
      />
    );
  }

  if (question.question_type === 'MULTIPLE_CHOICE') {
    const selectedIds = answerValue?.selectedOptionIds ?? [];
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>
          Pilih satu atau lebih jawaban yang benar.
        </Typography>
        {question.options.map((option) => {
          const isSelected = selectedIds.includes(option.id);
          return (
            <FormControlLabel
              key={option.id}
              control={
                <Checkbox
                  checked={isSelected}
                  onChange={() => onMultiToggle(option.id)}
                  sx={{ mr: 0.5 }}
                />
              }
              label={
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, width: '100%' }}>
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: 1.5,
                      flexShrink: 0,
                      display: 'grid',
                      placeItems: 'center',
                      bgcolor: isSelected ? '#0037b0' : '#e5eeff',
                      color: isSelected ? '#fff' : '#0b1c30',
                      fontWeight: 800,
                    }}
                  >
                    {optionLetter(option.order)}
                  </Box>
                  <MathText
                    text={option.option_text}
                    sx={{
                      flex: 1,
                      fontSize: optionFontSize,
                      lineHeight: 1.5,
                      pt: 0.25,
                      fontWeight: isSelected ? 600 : 400,
                    }}
                  />
                </Box>
              }
              sx={{
                m: 0,
                width: '100%',
                px: 1.5,
                py: 1,
                borderRadius: 2,
                bgcolor: isSelected ? 'rgba(220,225,255,.55)' : '#fff',
                border: '1px solid',
                borderColor: isSelected ? '#0037b0' : '#e5eeff',
                '&:hover': { bgcolor: '#eff4ff' },
              }}
            />
          );
        })}
      </Box>
    );
  }

  const selectedAnswer = answerValue?.selectedOptionId;
  return (
    <RadioGroup
      value={selectedAnswer == null ? '' : String(selectedAnswer)}
      onChange={(event) => onSingleSelect(Number(event.target.value))}
      sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}
    >
      {question.options.map((option) => {
        const isSelected = selectedAnswer === option.id;
        return (
          <FormControlLabel
            key={option.id}
            value={String(option.id)}
            control={<Radio sx={{ position: 'absolute', opacity: 0, width: 1, height: 1 }} />}
            label={
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, width: '100%', minWidth: 0 }}>
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: 1.5,
                    flexShrink: 0,
                    display: 'grid',
                    placeItems: 'center',
                    bgcolor: isSelected ? '#0037b0' : '#e5eeff',
                    color: isSelected ? '#fff' : '#0b1c30',
                    fontWeight: 800,
                  }}
                >
                  {optionLetter(option.order)}
                </Box>
                <MathText
                  text={option.option_text}
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    fontSize: optionFontSize,
                    lineHeight: 1.5,
                    pt: 0.25,
                    fontWeight: isSelected ? 600 : 400,
                  }}
                />
                {isSelected && (
                  <CheckCircleOutlinedIcon sx={{ color: '#0037b0', mt: 0.25, flexShrink: 0 }} />
                )}
              </Box>
            }
            sx={{
              m: 0,
              width: '100%',
              alignItems: 'stretch',
              px: 1.5,
              py: 1.25,
              borderRadius: 2,
              bgcolor: isSelected ? 'rgba(220,225,255,.55)' : '#fff',
              border: '1px solid',
              borderColor: isSelected ? '#0037b0' : '#e5eeff',
              '&:hover': { bgcolor: '#eff4ff' },
              '&:focus-within': {
                outline: '2px solid #0037b0',
                outlineOffset: 2,
              },
            }}
          />
        );
      })}
    </RadioGroup>
  );
}

function questionTypeLabel(type: string) {
  switch (type) {
    case 'SINGLE_CHOICE':
      return 'Pilihan Ganda';
    case 'MULTIPLE_CHOICE':
      return 'Pilihan Ganda Kompleks';
    case 'TRUE_FALSE':
      return 'Benar / Salah';
    case 'ESSAY':
      return 'Uraian / Essay';
    case 'SHORT_ANSWER':
      return 'Isian Singkat';
    case 'NUMERICAL':
      return 'Numerik';
    case 'MATCHING':
      return 'Menjodohkan';
    default:
      return type;
  }
}

function optionLetter(order: number) {
  return order >= 1 && order <= 26 ? String.fromCharCode(64 + order) : order;
}
