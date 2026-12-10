import { useState, type FormEvent } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import FunctionsOutlinedIcon from '@mui/icons-material/FunctionsOutlined';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';

import MathText from '@/components/ui/MathText';
import PageHeader from '@/components/ui/PageHeader';
import { getApiErrorMessage } from '@/core/api/apiError';
import type { QuestionType } from '@/domains/assessment/attempt/types/attempt.types';

import {
  createAIGeneration,
  getAIGenerationRun,
  getQuestionMetadata,
  type AIGenerationRun,
  type Difficulty,
  type ExamProfile,
} from '../api/staffApi';
import { AI_GENERATION_PRESETS, type AIGenerationPreset } from '../constants/aiPresets';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

const FALLBACK_EXAM_PROFILE_OPTIONS: { value: ExamProfile; label: string }[] = [
  { value: '', label: 'Umum (Tanpa Profil Khusus)' },
  { value: 'CPNS_TWK', label: 'Simulasi SKD CPNS — TWK' },
  { value: 'CPNS_TIU', label: 'Simulasi SKD CPNS — TIU' },
  { value: 'CPNS_TKP', label: 'Simulasi SKD CPNS — TKP (Skor 1–5)' },
  { value: 'UTBK_SNBT', label: 'Simulasi UTBK-SNBT' },
  { value: 'KEDINASAN', label: 'Simulasi Sekolah Kedinasan' },
];

export default function AIGenerationPage() {
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [examProfile, setExamProfile] = useState<ExamProfile>('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [questionBankId, setQuestionBankId] = useState<string>('');
  const [subject, setSubject] = useState('Matematika');
  const [topic, setTopic] = useState('Aljabar');
  const [quantity, setQuantity] = useState(5);
  const [questionType, setQuestionType] = useState<QuestionType>('SINGLE_CHOICE');
  const [optionCount, setOptionCount] = useState(5);
  const [weightedScoring, setWeightedScoring] = useState(false);
  const [useKatex, setUseKatex] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>('MEDIUM');
  const [language, setLanguage] = useState('id');
  const [competency, setCompetency] = useState('');
  const [additionalInstruction, setAdditionalInstruction] = useState('');
  const [asyncMode, setAsyncMode] = useState(false);
  const [activeRunId, setActiveRunId] = useState<number | null>(null);
  const [initialRun, setInitialRun] = useState<AIGenerationRun | null>(null);

  const metadataQuery = useQuery({
    queryKey: ['question-metadata'],
    queryFn: getQuestionMetadata,
    staleTime: 5 * 60 * 1000,
  });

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
  const metadata = metadataQuery.data;

  const examProfileOptions =
    metadata?.prompt_profiles && metadata.prompt_profiles.length > 0
      ? [
          { value: '', label: 'Umum (Tanpa Profil Khusus)' },
          ...metadata.prompt_profiles.map((prof) => ({
            value: prof.code,
            label: prof.name,
          })),
        ]
      : FALLBACK_EXAM_PROFILE_OPTIONS;

  const applyPreset = (preset: AIGenerationPreset) => {
    setActivePresetId(preset.id);
    setExamProfile(preset.examProfile);
    setSubject(preset.subject);
    setTopic(preset.topic);
    setQuestionType(preset.questionType);
    setOptionCount(preset.optionCount);
    setWeightedScoring(preset.weightedScoring);
    setUseKatex(preset.useKatex);
    setDifficulty(preset.difficulty);
    setCompetency(preset.competency);
    setAdditionalInstruction(preset.additionalInstruction);

    const matchedCategory = metadata?.categories.find(
      (cat) => cat.code.toUpperCase() === preset.categoryCode.toUpperCase(),
    );
    if (matchedCategory) {
      setCategoryId(String(matchedCategory.id));
    }
  };

  const handleWeightedToggle = (checked: boolean) => {
    setWeightedScoring(checked);
    if (checked) {
      setQuestionType('SINGLE_CHOICE');
      setOptionCount(5);
    }
  };

  const handleQuestionTypeChange = (nextType: QuestionType) => {
    setQuestionType(nextType);
    if (nextType !== 'SINGLE_CHOICE' && weightedScoring) {
      setWeightedScoring(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    generateMutation.mutate({
      subject: subject.trim(),
      topic: topic.trim(),
      quantity,
      question_type: questionType,
      option_count: weightedScoring ? 5 : optionCount,
      weighted_scoring: weightedScoring,
      use_katex: useKatex,
      exam_profile: examProfile,
      category_id: categoryId ? Number(categoryId) : null,
      question_bank_id: questionBankId ? Number(questionBankId) : null,
      difficulty,
      language,
      competency: competency.trim(),
      additional_instruction: additionalInstruction.trim(),
      async_mode: asyncMode,
    });
  };

  const showOptionCountSelector =
    questionType === 'SINGLE_CHOICE' || questionType === 'MULTIPLE_CHOICE';

  return (
    <Box>
      <PageHeader
        title="AI Question Generator"
        description="Hasilkan draf soal berstandar Tryout Nasional (CPNS TWK/TIU/TKP 1–5, UTBK-SNBT, Kedinasan, SD/SMP/SMA) melalui Gemini API. Seluruh soal masuk sebagai DRAFT untuk direview."
      />

      {metadata && (
        <Alert
          severity={metadata.ai_configured ? 'success' : 'warning'}
          sx={{ mt: 2, borderRadius: 2.5 }}
        >
          {metadata.ai_configured ? (
            <>
              Gemini API <strong>aktif</strong> menggunakan model{' '}
              <strong>{metadata.ai_model}</strong>. Siap menghasilkan draf soal terstruktur.
            </>
          ) : (
            <>
              <strong>GEMINI_API_KEY belum terisi</strong> pada environment backend (
              <code>.env</code>). Tambahkan key dari Google AI Studio (model default:{' '}
              <strong>{metadata.ai_model}</strong>) agar proses generate dapat berjalan.
            </>
          )}
        </Alert>
      )}

      <Card sx={{ p: 2.5, borderRadius: 3, mt: 2.5 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1.5 }}>
          <TuneOutlinedIcon color="primary" fontSize="small" />
          <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
            Preset Cepat Standar Tryout Indonesia (1-Klik)
          </Typography>
        </Stack>
        <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
          {AI_GENERATION_PRESETS.map((preset) => {
            const isSelected = activePresetId === preset.id;
            return (
              <Chip
                key={preset.id}
                label={`${preset.label} • ${preset.badge}`}
                clickable
                color={isSelected ? 'primary' : 'default'}
                variant={isSelected ? 'filled' : 'outlined'}
                onClick={() => applyPreset(preset)}
                sx={{ fontWeight: isSelected ? 700 : 500 }}
              />
            );
          })}
        </Stack>
      </Card>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(340px, 440px) minmax(0, 1fr)' },
          gap: 3,
          mt: 2.5,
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
                select
                label="Profil Simulasi Ujian"
                value={examProfile}
                onChange={(e) => {
                  const nextProfile = e.target.value as ExamProfile;
                  setExamProfile(nextProfile);
                  const matched = metadata?.prompt_profiles?.find((p) => p.code === nextProfile);
                  if (matched) {
                    setOptionCount(matched.default_option_count);
                    setWeightedScoring(matched.default_weighted_scoring);
                  }
                }}
                fullWidth
              >
                {examProfileOptions.map((item) => (
                  <MenuItem key={item.value || 'GENERAL'} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </TextField>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <TextField
                  select
                  label="Kategori Bank Soal"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  fullWidth
                >
                  <MenuItem value="">— Otomatis / Kosong —</MenuItem>
                  {(metadata?.categories ?? []).map((cat) => (
                    <MenuItem key={cat.id} value={String(cat.id)}>
                      {cat.code} — {cat.name}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  label="Simpan ke Bank Soal"
                  value={questionBankId}
                  onChange={(e) => setQuestionBankId(e.target.value)}
                  fullWidth
                >
                  <MenuItem value="">— Tidak ditautkan —</MenuItem>
                  {(metadata?.question_banks ?? []).map((bank) => (
                    <MenuItem key={bank.id} value={String(bank.id)}>
                      {bank.code} — {bank.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>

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

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <TextField
                  select
                  label="Tipe Soal"
                  value={questionType}
                  onChange={(e) => handleQuestionTypeChange(e.target.value as QuestionType)}
                  fullWidth
                >
                  <MenuItem value="SINGLE_CHOICE">Single Choice</MenuItem>
                  <MenuItem value="MULTIPLE_CHOICE">Multiple Choice</MenuItem>
                  <MenuItem value="TRUE_FALSE">True / False</MenuItem>
                  <MenuItem value="SHORT_ANSWER">Short Answer</MenuItem>
                  <MenuItem value="NUMERICAL">Numerical (Isian Angka)</MenuItem>
                  <MenuItem value="ESSAY">Essay</MenuItem>
                </TextField>

                {showOptionCountSelector && (
                  <TextField
                    select
                    label="Jumlah Opsi"
                    value={weightedScoring ? 5 : optionCount}
                    disabled={weightedScoring}
                    onChange={(e) => setOptionCount(Number(e.target.value))}
                    fullWidth
                  >
                    <MenuItem value={4}>4 Opsi (A–D • SD/SMP)</MenuItem>
                    <MenuItem value={5}>5 Opsi (A–E • CPNS/UTBK/SMA)</MenuItem>
                  </TextField>
                )}
              </Stack>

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
                <MenuItem value="HARD">Hard (HOTS)</MenuItem>
                <MenuItem value="VERY_HARD">Very Hard (Olimpiade/UTBK)</MenuItem>
              </TextField>

              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: '#f8fafc',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Stack spacing={0.5}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={weightedScoring}
                        onChange={(e) => handleWeightedToggle(e.target.checked)}
                      />
                    }
                    label="Skoring Berbobot (Model TKP CPNS: skor 5, 4, 3, 2, 1)"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={useKatex}
                        onChange={(e) => setUseKatex(e.target.checked)}
                      />
                    }
                    label={
                      <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                        <FunctionsOutlinedIcon fontSize="small" color="primary" />
                        <span>Format Rumus Matematika (KaTeX $...$)</span>
                      </Stack>
                    }
                  />
                </Stack>
              </Box>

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
              Pilih preset cepat di atas atau isi spesifikasi soal di sebelah kiri untuk menghasilkan
              kandidat draf soal baru. Rumus KaTeX & bobot skor TKP akan langsung dipratinjau di sini.
            </Alert>
          ) : (
            <Stack spacing={2}>
              {run.error_message && <Alert severity="error">{run.error_message}</Alert>}

              {(run.status === 'PENDING' || run.status === 'RUNNING') && (
                <Alert severity="info">
                  Proses AI sedang berjalan di background. Status diperbarui otomatis setiap 2 detik...
                </Alert>
              )}

              {run.candidates.map((candidate) => {
                const payload = candidate.normalized_payload;
                const options = payload?.options ?? [];
                const isWeighted = options.some(
                  (opt) => opt.option_score !== null && opt.option_score !== undefined,
                );

                return (
                  <Card
                    key={candidate.id}
                    variant="outlined"
                    sx={{ p: 2.25, borderRadius: 2.5, bgcolor: '#f8f9ff' }}
                  >
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      spacing={1}
                      sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, mb: 1.5 }}
                    >
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                          Kandidat #{candidate.candidate_number}
                        </Typography>
                        {isWeighted && (
                          <Chip size="small" label="Berbobot TKP" color="secondary" variant="outlined" />
                        )}
                      </Stack>
                      <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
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
                            Review Queue (v#{candidate.question_version})
                          </Button>
                        )}
                      </Stack>
                    </Stack>

                    {payload?.question_text && (
                      <Box sx={{ mb: 1.5 }}>
                        <MathText
                          text={payload.question_text}
                          sx={{ fontSize: '0.94rem', lineHeight: 1.65 }}
                        />
                      </Box>
                    )}

                    {options.length > 0 && (
                      <Stack spacing={0.75} sx={{ mb: 1.5 }}>
                        {options.map((opt, idx) => {
                          const letter = OPTION_LETTERS[idx] ?? String(idx + 1);
                          const hasScore =
                            opt.option_score !== null && opt.option_score !== undefined;
                          const isTop = opt.is_correct;
                          return (
                            <Box
                              key={`${candidate.id}-opt-${opt.order}`}
                              sx={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                justifyContent: 'space-between',
                                gap: 1.5,
                                px: 1.5,
                                py: 0.9,
                                borderRadius: 1.5,
                                bgcolor: isTop ? 'rgba(22, 163, 74, 0.08)' : '#ffffff',
                                border: '1px solid',
                                borderColor: isTop ? 'success.main' : 'divider',
                              }}
                            >
                              <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
                                <Typography
                                  variant="body2"
                                  sx={{ fontWeight: 800, minWidth: 20, color: isTop ? 'success.dark' : 'text.secondary' }}
                                >
                                  {letter}.
                                </Typography>
                                <MathText text={opt.option_text} sx={{ fontSize: '0.88rem' }} />
                              </Stack>
                              <Stack direction="row" spacing={0.5} sx={{ flexShrink: 0 }}>
                                {hasScore && (
                                  <Chip
                                    size="small"
                                    label={`Skor ${opt.option_score}`}
                                    color={opt.option_score === 5 ? 'success' : 'default'}
                                    variant={opt.option_score === 5 ? 'filled' : 'outlined'}
                                  />
                                )}
                                {!hasScore && isTop && (
                                  <Chip size="small" label="Benar" color="success" />
                                )}
                              </Stack>
                            </Box>
                          );
                        })}
                      </Stack>
                    )}

                    {payload?.expected_answer_text && (
                      <Alert severity="success" sx={{ mb: 1.5, py: 0.25 }}>
                        Kunci Jawaban: <strong>{payload.expected_answer_text}</strong>
                      </Alert>
                    )}

                    {payload?.explanation && (
                      <>
                        <Divider sx={{ my: 1 }} />
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                          Pembahasan:
                        </Typography>
                        <MathText
                          text={payload.explanation}
                          sx={{ fontSize: '0.85rem', color: 'text.secondary', mt: 0.25 }}
                        />
                      </>
                    )}

                    {candidate.validation_errors.length > 0 && (
                      <Alert severity="warning" sx={{ mt: 1 }}>
                        {candidate.validation_errors.join('; ')}
                      </Alert>
                    )}
                  </Card>
                );
              })}
            </Stack>
          )}
        </Card>
      </Box>
    </Box>
  );
}
