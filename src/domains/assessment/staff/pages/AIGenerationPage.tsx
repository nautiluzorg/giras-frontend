import { useState, type FormEvent } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';

import PageHeader from '@/components/ui/PageHeader';
import { getApiErrorMessage } from '@/core/api/apiError';
import type { QuestionType } from '@/domains/assessment/attempt/types/attempt.types';

import {
  createAIGeneration,
  getAIGenerationRun,
  type AIGenerationRun,
  type Difficulty,
} from '../api/staffApi';

export default function AIGenerationPage() {
  const [subject, setSubject] = useState('Matematika');
  const [topic, setTopic] = useState('Aljabar');
  const [quantity, setQuantity] = useState(3);
  const [questionType, setQuestionType] = useState<QuestionType>('SINGLE_CHOICE');
  const [difficulty, setDifficulty] = useState<Difficulty>('MEDIUM');
  const [language, setLanguage] = useState('id');
  const [competency, setCompetency] = useState('');
  const [additionalInstruction, setAdditionalInstruction] = useState('');
  const [asyncMode, setAsyncMode] = useState(false);
  const [activeRunId, setActiveRunId] = useState<number | null>(null);
  const [initialRun, setInitialRun] = useState<AIGenerationRun | null>(null);

  const generateMutation = useMutation({
    mutationFn: createAIGeneration,
    onSuccess: (run) => {
      setInitialRun(run);
      setActiveRunId(run.id);
    },
  });

  const polledRunQuery = useQuery({
    queryKey: ['ai-generation-run', activeRunId],
    queryFn: () => getAIGenerationRun(activeRunId!),
    enabled: Boolean(activeRunId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === 'PENDING' || status === 'RUNNING' ? 2000 : false;
    },
  });

  const run = polledRunQuery.data ?? initialRun;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    generateMutation.mutate({
      subject: subject.trim(),
      topic: topic.trim(),
      quantity,
      question_type: questionType,
      difficulty,
      language,
      competency: competency.trim(),
      additional_instruction: additionalInstruction.trim(),
      async_mode: asyncMode,
    });
  };

  return (
    <Box>
      <PageHeader
        title="AI Question Generator"
        description="Hasilkan kandidat draf soal terstruktur melalui Gemini API. Seluruh soal masuk sebagai DRAFT dan wajib direview manual."
      />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(320px, 420px) minmax(0, 1fr)' },
          gap: 3,
          mt: 3,
          alignItems: 'start',
        }}
      >
        <Card sx={{ p: 3, borderRadius: 3 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2 }}>
            Spesifikasi Soal
          </Typography>

          {generateMutation.isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {getApiErrorMessage(generateMutation.error, 'Gagal menjalankan AI generation.')}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2}>
              <TextField
                label="Mata Pelajaran / Subject"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                fullWidth
              />
              <TextField
                label="Topik"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                fullWidth
              />
              <Stack direction="row" spacing={1.5}>
                <TextField
                  label="Jumlah (1-20)"
                  type="number"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                  fullWidth
                />
                <TextField
                  label="Bahasa"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  fullWidth
                />
              </Stack>
              <TextField
                select
                label="Tipe Soal"
                value={questionType}
                onChange={(e) => setQuestionType(e.target.value as QuestionType)}
                fullWidth
              >
                <MenuItem value="SINGLE_CHOICE">Single Choice</MenuItem>
                <MenuItem value="MULTIPLE_CHOICE">Multiple Choice</MenuItem>
                <MenuItem value="TRUE_FALSE">True / False</MenuItem>
                <MenuItem value="SHORT_ANSWER">Short Answer</MenuItem>
                <MenuItem value="ESSAY">Essay</MenuItem>
              </TextField>
              <TextField
                select
                label="Tingkat Kesulitan"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                fullWidth
              >
                <MenuItem value="VERY_EASY">Very Easy</MenuItem>
                <MenuItem value="EASY">Easy</MenuItem>
                <MenuItem value="MEDIUM">Medium</MenuItem>
                <MenuItem value="HARD">Hard</MenuItem>
                <MenuItem value="VERY_HARD">Very Hard</MenuItem>
              </TextField>
              <TextField
                label="Kompetensi (Opsional)"
                value={competency}
                onChange={(e) => setCompetency(e.target.value)}
                fullWidth
              />
              <TextField
                label="Catatan Tambahan Materi (Opsional, maks 500 karakter)"
                multiline
                minRows={2}
                value={additionalInstruction}
                onChange={(e) => setAdditionalInstruction(e.target.value.slice(0, 500))}
                fullWidth
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={asyncMode}
                    onChange={(e) => setAsyncMode(e.target.checked)}
                  />
                }
                label="Jalankan async di background (202 Accepted)"
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={generateMutation.isPending}
                startIcon={
                  generateMutation.isPending ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <AutoAwesomeOutlinedIcon />
                  )
                }
              >
                {generateMutation.isPending ? 'Menghasilkan soal...' : 'Generate Draf Soal'}
              </Button>
            </Stack>
          </Box>
        </Card>

        <Card sx={{ p: 3, borderRadius: 3 }}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
              Hasil Batch AI Generation
            </Typography>
            {run && (
              <Chip
                size="small"
                label={`Run #${run.id} • ${run.status}`}
                color={
                  run.status === 'COMPLETED'
                    ? 'success'
                    : run.status === 'FAILED'
                      ? 'error'
                      : 'warning'
                }
              />
            )}
          </Stack>

          {!run ? (
            <Alert severity="info">
              Isi formulir di sebelah kiri untuk menghasilkan kandidat draf soal baru.
            </Alert>
          ) : (
            <Stack spacing={2}>
              {run.error_message && <Alert severity="error">{run.error_message}</Alert>}

              {(run.status === 'PENDING' || run.status === 'RUNNING') && (
                <Alert severity="info">
                  Proses AI sedang berjalan di background. Status diperbarui otomatis setiap 2 detik...
                </Alert>
              )}

              {run.candidates.map((candidate) => (
                <Card
                  key={candidate.id}
                  variant="outlined"
                  sx={{ p: 2, borderRadius: 2, bgcolor: '#f8f9ff' }}
                >
                  <Stack
                    direction="row"
                    sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                      Kandidat #{candidate.candidate_number}
                    </Typography>
                    <Stack direction="row" spacing={1}>
                      <Chip
                        size="small"
                        label={candidate.status}
                        color={candidate.status === 'IMPORTED' ? 'success' : 'error'}
                      />
                      {candidate.question_version && (
                        <Button
                          component={RouterLink}
                          to="/staff/questions"
                          size="small"
                          variant="outlined"
                        >
                          Buka di Review Queue (v#{candidate.question_version})
                        </Button>
                      )}
                    </Stack>
                  </Stack>

                  {candidate.normalized_payload?.question_text && (
                    <Typography variant="body2" sx={{ mb: 1, whiteSpace: 'pre-line' }}>
                      {candidate.normalized_payload.question_text}
                    </Typography>
                  )}

                  {candidate.validation_errors.length > 0 && (
                    <Alert severity="warning" sx={{ mt: 1 }}>
                      {candidate.validation_errors.join('; ')}
                    </Alert>
                  )}
                </Card>
              ))}
            </Stack>
          )}
        </Card>
      </Box>
    </Box>
  );
}
