import { useEffect, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  MenuItem,
  Stack,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined';
import PublishOutlinedIcon from '@mui/icons-material/PublishOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';

import ErrorState from '@/components/ui/ErrorState';
import LoadingState from '@/components/ui/LoadingState';
import MathText from '@/components/ui/MathText';
import PageHeader from '@/components/ui/PageHeader';
import ServerTablePagination from '@/components/ui/ServerTablePagination';
import { getApiErrorMessage } from '@/core/api/apiError';
import { ADMIN_ROLES } from '@/core/auth/auth.types';
import { useAuthStore, userHasAnyRole } from '@/core/auth/authStore';
import { useDebouncedValue } from '@/core/hooks/useDebouncedValue';
import { downloadQuestionImportTemplate } from '@/domains/assessment/staff/api/staffApi';

import {
  bulkImportOrgQuestions,
  createOrgQuestion,
  createOrgQuestionBank,
  getOrgQuestionVersion,
  listOrgQuestionBanks,
  listOrgQuestions,
  publishOrgQuestion,
  retireOrgQuestion,
  reviewOrgQuestion,
  submitOrgQuestionForReview,
  updateOrgQuestionBank,
} from '../api/organizationApi';
import { useOrganizationDetail } from '../hooks/useOrganizations';
import { useOrgContextStore } from '../stores/orgContextStore';
import {
  getOrgRoleLabel,
  hasOrgRole,
  ORG_ADMIN_ROLES,
  ORG_STAFF_ROLES,
  ORG_TEACHING_ROLES,
  type OrganizationRecord,
  type OrgQuestionBankRecord,
  type OrgQuestionBulkImportResult,
  type OrgQuestionVersionItem,
} from '../types/organization.types';

const QUESTION_TYPE_OPTIONS = [
  { value: 'SINGLE_CHOICE', label: 'Pilihan Ganda (Tunggal)' },
  { value: 'MULTIPLE_CHOICE', label: 'Pilihan Ganda Kompleks' },
  { value: 'TRUE_FALSE', label: 'Benar / Salah' },
  { value: 'MATCHING', label: 'Menjodohkan (Matching)' },
  { value: 'SHORT_ANSWER', label: 'Isian Singkat' },
  { value: 'NUMERICAL', label: 'Numerik' },
  { value: 'ESSAY', label: 'Uraian (Essay)' },
];

const DIFFICULTY_OPTIONS = [
  { value: 'VERY_EASY', label: 'Sangat Mudah' },
  { value: 'EASY', label: 'Mudah' },
  { value: 'MEDIUM', label: 'Sedang' },
  { value: 'HARD', label: 'Sulit' },
  { value: 'VERY_HARD', label: 'Sangat Sulit' },
];

const STATUS_OPTIONS = [
  { value: '', label: 'Semua Status' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'PENDING_REVIEW', label: 'Menunggu Review' },
  { value: 'APPROVED', label: 'Disetujui (Approved)' },
  { value: 'PUBLISHED', label: 'Terbit (Published)' },
  { value: 'RETIRED', label: 'Diarsipkan (Archived)' },
];

function workflowChipColor(
  status: string,
): 'default' | 'warning' | 'info' | 'success' | 'error' {
  switch (status) {
    case 'PUBLISHED':
      return 'success';
    case 'APPROVED':
      return 'info';
    case 'PENDING_REVIEW':
      return 'warning';
    case 'RETIRED':
      return 'error';
    default:
      return 'default';
  }
}

export default function OrgQuestionBankPage() {
  const params = useParams();
  const orgId = Number(params.orgId);
  const validOrgId = Number.isInteger(orgId) && orgId > 0 ? orgId : null;
  const setActiveOrgId = useOrgContextStore((state) => state.setActiveOrgId);

  useEffect(() => {
    if (validOrgId) {
      setActiveOrgId(validOrgId);
    }
  }, [setActiveOrgId, validOrgId]);

  const orgQuery = useOrganizationDetail(validOrgId);

  if (!validOrgId) {
    return (
      <Alert severity="error" sx={{ borderRadius: 3 }}>
        ID organisasi pada URL tidak valid.
      </Alert>
    );
  }

  if (orgQuery.isLoading) {
    return <LoadingState message="Memuat bank soal institusi..." />;
  }

  if (orgQuery.isError || !orgQuery.data) {
    return (
      <ErrorState
        message={
          getApiErrorMessage(orgQuery.error, 'Gagal memuat data organisasi.') ?? 'Error'
        }
      />
    );
  }

  return <OrgQuestionBankContent key={orgQuery.data.id} org={orgQuery.data} />;
}

function OrgQuestionBankContent({ org }: { org: OrganizationRecord }) {
  const user = useAuthStore((state) => state.user);
  const isPlatformAdmin = userHasAnyRole(user, ADMIN_ROLES);
  const isStaff = hasOrgRole(org.my_role, ORG_STAFF_ROLES, isPlatformAdmin);
  const canTeach = hasOrgRole(org.my_role, ORG_TEACHING_ROLES, isPlatformAdmin);
  const canAutoPublish = hasOrgRole(org.my_role, ORG_ADMIN_ROLES, isPlatformAdmin);

  const [activeTab, setActiveTab] = useState(0);

  if (!isStaff) {
    return (
      <Alert severity="warning" sx={{ borderRadius: 3 }}>
        Bank soal institusi hanya dapat diakses oleh staf institusi. Peran Anda:{' '}
        <strong>{getOrgRoleLabel(org.my_role)}</strong>.
      </Alert>
    );
  }

  return (
    <Box sx={{ pb: 6 }}>
      <PageHeader
        title={`Bank Soal Institusi — ${org.name}`}
        description="Kelola soal privat organisasi, workflow review hingga publikasi, impor massal, serta akses baca bank soal global GIRAS sesuai paket langganan."
      />

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={(_, next: number) => setActiveTab(next)}>
          <Tab label="Daftar Soal" />
          <Tab label="Folder Bank Soal" />
        </Tabs>
      </Box>

      {activeTab === 0 && (
        <OrgQuestionsListTab
          org={org}
          canTeach={canTeach}
          canAutoPublish={canAutoPublish}
        />
      )}
      {activeTab === 1 && <OrgQuestionBanksTab org={org} canTeach={canTeach} />}
    </Box>
  );
}

/* ==================== TAB 0: DAFTAR SOAL ==================== */

function OrgQuestionsListTab({
  org,
  canTeach,
  canAutoPublish,
}: {
  org: OrganizationRecord;
  canTeach: boolean;
  canAutoPublish: boolean;
}) {
  const queryClient = useQueryClient();

  const [includePlatform, setIncludePlatform] = useState(false);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [bankFilter, setBankFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [createOpen, setCreateOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [selectedVersionId, setSelectedVersionId] = useState<number | null>(null);

  const banksQuery = useQuery({
    queryKey: ['org-question-banks-options', org.id, includePlatform],
    queryFn: () =>
      listOrgQuestionBanks(org.id, {
        include_platform: includePlatform,
        page: 1,
        page_size: 100,
      }),
    staleTime: 60_000,
  });

  const questionsQuery = useQuery({
    queryKey: [
      'org-questions',
      org.id,
      includePlatform,
      debouncedSearch,
      statusFilter,
      typeFilter,
      difficultyFilter,
      bankFilter,
      page,
      pageSize,
    ],
    queryFn: () =>
      listOrgQuestions(org.id, {
        include_platform: includePlatform,
        search: debouncedSearch || undefined,
        workflow_status: statusFilter || undefined,
        question_type: typeFilter || undefined,
        difficulty: difficultyFilter || undefined,
        question_bank_id: bankFilter ? Number(bankFilter) : undefined,
        page,
        page_size: pageSize,
      }),
    placeholderData: keepPreviousData,
  });

  const banks = banksQuery.data?.results ?? [];
  const orgOwnedBanks = banks.filter((bank) => bank.organization === org.id);
  const rows = questionsQuery.data?.results ?? [];
  const totalCount = questionsQuery.data?.count ?? 0;

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', lg: 'row' }}
        spacing={1.5}
        sx={{ mb: 2, justifyContent: 'space-between', alignItems: { lg: 'center' } }}
      >
        <FormControlLabel
          control={
            <Switch
              checked={includePlatform}
              onChange={(event) => {
                setIncludePlatform(event.target.checked);
                setPage(1);
              }}
            />
          }
          label={
            <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
              <PublicOutlinedIcon fontSize="small" color="primary" />
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                Sertakan Bank Soal Global GIRAS (Read-Only)
              </Typography>
            </Stack>
          }
        />

        {canTeach && (
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<UploadFileOutlinedIcon />}
              onClick={() => setImportOpen(true)}
            >
              Import CSV / XLSX
            </Button>
            <Button
              variant="contained"
              startIcon={<AddOutlinedIcon />}
              onClick={() => setCreateOpen(true)}
            >
              Buat Soal Baru
            </Button>
          </Stack>
        )}
      </Stack>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ mb: 2, flexWrap: 'wrap' }}>
        <TextField
          size="small"
          placeholder="Cari kode atau teks soal..."
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          sx={{ minWidth: 230 }}
        />
        <TextField
          select
          size="small"
          label="Status"
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPage(1);
          }}
          sx={{ minWidth: 165 }}
        >
          {STATUS_OPTIONS.map((opt) => (
            <MenuItem key={opt.value || 'ALL'} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          size="small"
          label="Tipe Soal"
          value={typeFilter}
          onChange={(event) => {
            setTypeFilter(event.target.value);
            setPage(1);
          }}
          sx={{ minWidth: 175 }}
        >
          <MenuItem value="">Semua Tipe</MenuItem>
          {QUESTION_TYPE_OPTIONS.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          size="small"
          label="Kesulitan"
          value={difficultyFilter}
          onChange={(event) => {
            setDifficultyFilter(event.target.value);
            setPage(1);
          }}
          sx={{ minWidth: 145 }}
        >
          <MenuItem value="">Semua</MenuItem>
          {DIFFICULTY_OPTIONS.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          size="small"
          label="Bank Soal"
          value={bankFilter}
          onChange={(event) => {
            setBankFilter(event.target.value);
            setPage(1);
          }}
          sx={{ minWidth: 185 }}
        >
          <MenuItem value="">Semua Bank</MenuItem>
          {banks.map((bank) => (
            <MenuItem key={bank.id} value={String(bank.id)}>
              {bank.code} &mdash; {bank.name}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      {questionsQuery.isLoading ? (
        <LoadingState message="Memuat daftar soal..." />
      ) : questionsQuery.isError ? (
        <ErrorState
          message={getApiErrorMessage(questionsQuery.error, 'Gagal memuat daftar soal.') ?? 'Error'}
        />
      ) : (
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Kode</TableCell>
                  <TableCell>Sumber</TableCell>
                  <TableCell>Cuplikan Pertanyaan</TableCell>
                  <TableCell>Tipe</TableCell>
                  <TableCell>Kesulitan</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Aksi</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        Belum ada soal sesuai filter.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((item: OrgQuestionVersionItem) => {
                    const isGlobal = item.visibility === 'PLATFORM_PUBLIC';
                    return (
                      <TableRow key={item.id} hover>
                        <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700 }}>
                          {item.question_code}
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            v{item.version_number}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            variant={isGlobal ? 'outlined' : 'filled'}
                            color={isGlobal ? 'info' : 'primary'}
                            label={isGlobal ? 'Bank Global (RO)' : 'Institusi'}
                          />
                        </TableCell>
                        <TableCell sx={{ maxWidth: 360 }}>
                          <Box
                            sx={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              fontSize: 13,
                            }}
                          >
                            <MathText text={item.question_text} />
                          </Box>
                        </TableCell>
                        <TableCell>{item.question_type}</TableCell>
                        <TableCell>{item.difficulty}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            color={workflowChipColor(item.workflow_status)}
                            label={item.canonical_status || item.workflow_status}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="Lihat detail & workflow soal">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => setSelectedVersionId(item.id)}
                            >
                              <VisibilityOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </Box>
          <ServerTablePagination
            count={totalCount}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(next) => {
              setPageSize(next);
              setPage(1);
            }}
          />
        </Card>
      )}

      <OrgCreateQuestionDialog
        open={createOpen}
        orgId={org.id}
        banks={orgOwnedBanks}
        onClose={() => setCreateOpen(false)}
        onCreated={() => {
          void queryClient.invalidateQueries({ queryKey: ['org-questions', org.id] });
        }}
      />

      <OrgQuestionDetailDialog
        open={Boolean(selectedVersionId)}
        orgId={org.id}
        versionId={selectedVersionId}
        canTeach={canTeach}
        onClose={() => setSelectedVersionId(null)}
        onUpdated={() => {
          void queryClient.invalidateQueries({ queryKey: ['org-questions', org.id] });
        }}
      />

      <OrgQuestionBulkImportDialog
        open={importOpen}
        orgId={org.id}
        banks={orgOwnedBanks}
        canAutoPublish={canAutoPublish}
        onClose={() => setImportOpen(false)}
        onImported={() => {
          void queryClient.invalidateQueries({ queryKey: ['org-questions', org.id] });
        }}
      />
    </Box>
  );
}

/* ==================== DIALOG: CREATE ORG QUESTION ==================== */

function OrgCreateQuestionDialog({
  open,
  orgId,
  banks,
  onClose,
  onCreated,
}: {
  open: boolean;
  orgId: number;
  banks: OrgQuestionBankRecord[];
  onClose: () => void;
  onCreated: () => void;
}) {
  const [questionText, setQuestionText] = useState('');
  const [questionType, setQuestionType] = useState('SINGLE_CHOICE');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [bankId, setBankId] = useState('');
  const [explanation, setExplanation] = useState('');
  const [expectedAnswer, setExpectedAnswer] = useState('');
  const [options, setOptions] = useState([
    { option_text: '', match_target: '', is_correct: true },
    { option_text: '', match_target: '', is_correct: false },
    { option_text: '', match_target: '', is_correct: false },
    { option_text: '', match_target: '', is_correct: false },
  ]);
  const [error, setError] = useState('');

  const isChoiceType = ['SINGLE_CHOICE', 'MULTIPLE_CHOICE', 'TRUE_FALSE'].includes(questionType);
  const isMatchingType = questionType === 'MATCHING';

  const createMutation = useMutation({
    mutationFn: () =>
      createOrgQuestion(orgId, {
        question_text: questionText.trim(),
        question_type: questionType,
        difficulty,
        explanation: explanation.trim(),
        question_bank_id: bankId ? Number(bankId) : null,
        ...(!isChoiceType && !isMatchingType && expectedAnswer.trim()
          ? { expected_answer_text: expectedAnswer.trim() }
          : {}),
        ...(isMatchingType
          ? {
              options: options
                .filter((opt) => opt.option_text.trim() && opt.match_target.trim())
                .map((opt, idx) => ({
                  option_text: opt.option_text.trim(),
                  match_target: opt.match_target.trim(),
                  is_correct: true,
                  order: idx + 1,
                })),
            }
          : isChoiceType
            ? {
                options: options
                  .filter((opt) => opt.option_text.trim())
                  .map((opt, idx) => ({
                    option_text: opt.option_text.trim(),
                    is_correct: opt.is_correct,
                    order: idx + 1,
                  })),
              }
            : {}),
      }),
    onSuccess: () => {
      onCreated();
      setQuestionText('');
      setExplanation('');
      setExpectedAnswer('');
      setOptions([
        { option_text: '', match_target: '', is_correct: true },
        { option_text: '', match_target: '', is_correct: false },
        { option_text: '', match_target: '', is_correct: false },
        { option_text: '', match_target: '', is_correct: false },
      ]);
      setError('');
      onClose();
    },
    onError: (err) => {
      setError(getApiErrorMessage(err, 'Gagal membuat soal baru.') ?? 'Gagal membuat soal.');
    },
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 800 }}>Buat Soal Baru Institusi</DialogTitle>
      <DialogContent dividers>
        <Stack sx={{ gap: 2, pt: 0.5 }}>
          {error && <Alert severity="error">{error}</Alert>}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              select
              fullWidth
              label="Tipe Soal"
              value={questionType}
              onChange={(event) => {
                const next = event.target.value;
                setQuestionType(next);
                if (next === 'TRUE_FALSE') {
                  setOptions([
                    { option_text: 'Benar', match_target: '', is_correct: true },
                    { option_text: 'Salah', match_target: '', is_correct: false },
                  ]);
                } else if (next === 'MATCHING') {
                  setOptions([
                    { option_text: '', match_target: '', is_correct: true },
                    { option_text: '', match_target: '', is_correct: true },
                    { option_text: '', match_target: '', is_correct: true },
                  ]);
                }
              }}
            >
              {QUESTION_TYPE_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              fullWidth
              label="Tingkat Kesulitan"
              value={difficulty}
              onChange={(event) => setDifficulty(event.target.value)}
            >
              {DIFFICULTY_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              fullWidth
              label="Folder Bank Soal (Opsional)"
              value={bankId}
              onChange={(event) => setBankId(event.target.value)}
            >
              <MenuItem value="">Tanpa folder</MenuItem>
              {banks.map((bank) => (
                <MenuItem key={bank.id} value={String(bank.id)}>
                  {bank.code} &mdash; {bank.name}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          <TextField
            required
            multiline
            minRows={3}
            label="Teks Pertanyaan (mendukung rumus KaTeX $...$)"
            value={questionText}
            onChange={(event) => setQuestionText(event.target.value)}
          />

          {isMatchingType ? (
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                Pasangan Menjodohkan (Premis Kiri ↔ Target Kanan)
              </Typography>
              <Stack sx={{ gap: 1 }}>
                {options.map((opt, idx) => (
                  <Stack key={idx} direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                    <TextField
                      fullWidth
                      size="small"
                      label={`Premis Kiri #${idx + 1}`}
                      value={opt.option_text}
                      onChange={(event) => {
                        const val = event.target.value;
                        setOptions((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, option_text: val } : item)),
                        );
                      }}
                    />
                    <TextField
                      fullWidth
                      size="small"
                      label={`Pasangan Kanan #${idx + 1}`}
                      value={opt.match_target}
                      onChange={(event) => {
                        const val = event.target.value;
                        setOptions((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, match_target: val } : item)),
                        );
                      }}
                    />
                  </Stack>
                ))}
                {options.length < 8 && (
                  <Box>
                    <Button
                      size="small"
                      onClick={() =>
                        setOptions((prev) => [
                          ...prev,
                          { option_text: '', match_target: '', is_correct: true },
                        ])
                      }
                    >
                      + Tambah Pasangan
                    </Button>
                  </Box>
                )}
              </Stack>
            </Box>
          ) : isChoiceType ? (
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                Pilihan Jawaban (centang kunci benar)
              </Typography>
              <Stack sx={{ gap: 1 }}>
                {options.map((opt, idx) => (
                  <Stack key={idx} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <Checkbox
                      checked={opt.is_correct}
                      onChange={(event) => {
                        const checked = event.target.checked;
                        setOptions((prev) =>
                          prev.map((item, i) => {
                            if (questionType === 'SINGLE_CHOICE' || questionType === 'TRUE_FALSE') {
                              return { ...item, is_correct: i === idx ? checked : false };
                            }
                            return i === idx ? { ...item, is_correct: checked } : item;
                          }),
                        );
                      }}
                    />
                    <TextField
                      fullWidth
                      size="small"
                      label={`Opsi ${String.fromCharCode(65 + idx)}`}
                      value={opt.option_text}
                      onChange={(event) => {
                        const val = event.target.value;
                        setOptions((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, option_text: val } : item)),
                        );
                      }}
                    />
                  </Stack>
                ))}
                {questionType !== 'TRUE_FALSE' && options.length < 5 && (
                  <Box>
                    <Button
                      size="small"
                      onClick={() =>
                        setOptions((prev) => [
                          ...prev,
                          { option_text: '', match_target: '', is_correct: false },
                        ])
                      }
                    >
                      + Tambah Opsi E
                    </Button>
                  </Box>
                )}
              </Stack>
            </Box>
          ) : (
            <TextField
              label={
                questionType === 'ESSAY'
                  ? 'Pedoman / Kunci Jawaban Uraian (Opsional)'
                  : 'Kunci Jawaban Eksak / Angka'
              }
              value={expectedAnswer}
              onChange={(event) => setExpectedAnswer(event.target.value)}
            />
          )}

          <TextField
            multiline
            minRows={2}
            label="Pembahasan (Opsional)"
            value={explanation}
            onChange={(event) => setExplanation(event.target.value)}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={createMutation.isPending}>
          Batal
        </Button>
        <Button
          variant="contained"
          disabled={!questionText.trim() || createMutation.isPending}
          onClick={() => createMutation.mutate()}
        >
          {createMutation.isPending ? 'Menyimpan...' : 'Simpan Draft Soal'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/* ==================== DIALOG: QUESTION DETAIL & WORKFLOW ==================== */

function OrgQuestionDetailDialog({
  open,
  orgId,
  versionId,
  canTeach,
  onClose,
  onUpdated,
}: {
  open: boolean;
  orgId: number;
  versionId: number | null;
  canTeach: boolean;
  onClose: () => void;
  onUpdated: () => void;
}) {
  const [actionError, setActionError] = useState('');
  const [comment, setComment] = useState('');

  const detailQuery = useQuery({
    queryKey: ['org-question-detail', orgId, versionId],
    queryFn: () => getOrgQuestionVersion(orgId, versionId as number),
    enabled: open && Boolean(versionId),
  });

  const actionMutation = useMutation({
    mutationFn: async (action: 'submit' | 'approve' | 'publish' | 'retire') => {
      if (!versionId) throw new Error('Version tidak valid');
      if (action === 'submit') {
        return submitOrgQuestionForReview(orgId, versionId, comment);
      }
      if (action === 'approve') {
        const res = await reviewOrgQuestion(orgId, versionId, {
          decision: 'APPROVED',
          comments: comment || 'Disetujui oleh staf institusi',
          content_accuracy_score: 5,
          answer_key_accuracy_score: 5,
          academic_relevance_score: 5,
          language_clarity_score: 5,
          ambiguity_score: 5,
          difficulty_appropriateness_score: 5,
          reference_verified: true,
        });
        return res.version;
      }
      if (action === 'publish') {
        return publishOrgQuestion(orgId, versionId, comment);
      }
      return retireOrgQuestion(orgId, versionId, comment);
    },
    onSuccess: () => {
      setActionError('');
      setComment('');
      onUpdated();
      void detailQuery.refetch();
    },
    onError: (err) => {
      setActionError(getApiErrorMessage(err, 'Gagal menjalankan transisi status soal.') ?? 'Gagal.');
    },
  });

  const detail = detailQuery.data;
  const isOrgOwned = detail ? detail.organization === orgId : false;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 800 }}>
        Detail Soal {detail ? `${detail.question_code} (v${detail.version_number})` : ''}
      </DialogTitle>
      <DialogContent dividers>
        {detailQuery.isLoading ? (
          <LoadingState message="Memuat detail soal..." />
        ) : detailQuery.isError || !detail ? (
          <ErrorState
            message={getApiErrorMessage(detailQuery.error, 'Gagal memuat detail soal.') ?? 'Error'}
          />
        ) : (
          <Stack sx={{ gap: 2 }}>
            <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
              <Chip
                size="small"
                color={detail.visibility === 'PLATFORM_PUBLIC' ? 'info' : 'primary'}
                label={
                  detail.visibility === 'PLATFORM_PUBLIC'
                    ? 'Bank Global GIRAS (Read-Only)'
                    : 'Milik Institusi'
                }
              />
              <Chip
                size="small"
                color={workflowChipColor(detail.workflow_status)}
                label={detail.canonical_status || detail.workflow_status}
              />
              <Chip size="small" variant="outlined" label={detail.question_type} />
              <Chip size="small" variant="outlined" label={detail.difficulty} />
            </Stack>

            <Box sx={{ p: 2, borderRadius: 2, bgcolor: '#f8fafc', border: '1px solid #e2e8f0' }}>
              <MathText text={detail.question_text} />
            </Box>

            {detail.options.length > 0 && (
              <Stack sx={{ gap: 0.75 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  Opsi Jawaban
                </Typography>
                {detail.options.map((opt, idx) => (
                  <Box
                    key={opt.id}
                    sx={{
                      p: 1.25,
                      borderRadius: 1.5,
                      border: '1px solid',
                      borderColor: opt.is_correct ? '#22c55e' : '#e2e8f0',
                      bgcolor: opt.is_correct ? '#f0fdf4' : '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <Typography sx={{ fontWeight: 800, minWidth: 20 }}>
                      {String.fromCharCode(65 + idx)}.
                    </Typography>
                    <Box sx={{ flex: 1 }}>
                      <MathText text={opt.option_text} />
                      {detail.question_type === 'MATCHING' && opt.match_target && (
                        <Typography variant="caption" color="primary" sx={{ fontWeight: 700, display: 'block' }}>
                          → {opt.match_target}
                        </Typography>
                      )}
                    </Box>
                    {opt.is_correct && (
                      <Chip size="small" color="success" label="Kunci" />
                    )}
                    {opt.option_score && (
                      <Chip size="small" variant="outlined" label={`Skor ${opt.option_score}`} />
                    )}
                  </Box>
                ))}
              </Stack>
            )}

            {detail.expected_answer_text && (
              <Alert severity="info">
                <strong>Kunci Jawaban:</strong> {detail.expected_answer_text}
              </Alert>
            )}

            {detail.explanation && (
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                  Pembahasan
                </Typography>
                <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: '#eff6ff' }}>
                  <MathText text={detail.explanation} />
                </Box>
              </Box>
            )}

            {canTeach && isOrgOwned && (
              <>
                <Divider />
                {actionError && <Alert severity="error">{actionError}</Alert>}
                <TextField
                  size="small"
                  label="Catatan Workflow (Opsional)"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                />
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
                  {detail.workflow_status === 'DRAFT' && (
                    <Button
                      variant="outlined"
                      disabled={actionMutation.isPending}
                      onClick={() => actionMutation.mutate('submit')}
                    >
                      Ajukan Review
                    </Button>
                  )}
                  {detail.workflow_status === 'PENDING_REVIEW' && (
                    <Button
                      variant="contained"
                      color="info"
                      startIcon={<CheckCircleOutlineOutlinedIcon />}
                      disabled={actionMutation.isPending}
                      onClick={() => actionMutation.mutate('approve')}
                    >
                      Setujui (Approve)
                    </Button>
                  )}
                  {detail.workflow_status === 'APPROVED' && (
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<PublishOutlinedIcon />}
                      disabled={actionMutation.isPending}
                      onClick={() => actionMutation.mutate('publish')}
                    >
                      Publikasikan Soal
                    </Button>
                  )}
                  {detail.workflow_status === 'PUBLISHED' && (
                    <Button
                      variant="outlined"
                      color="error"
                      disabled={actionMutation.isPending}
                      onClick={() => actionMutation.mutate('retire')}
                    >
                      Arsipkan (Retire)
                    </Button>
                  )}
                </Stack>
              </>
            )}
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>Tutup</Button>
      </DialogActions>
    </Dialog>
  );
}

/* ==================== DIALOG: ORG QUESTION BULK IMPORT ==================== */

function OrgQuestionBulkImportDialog({
  open,
  orgId,
  banks,
  canAutoPublish,
  onClose,
  onImported,
}: {
  open: boolean;
  orgId: number;
  banks: OrgQuestionBankRecord[];
  canAutoPublish: boolean;
  onClose: () => void;
  onImported: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [bankId, setBankId] = useState('');
  const [autoPublish, setAutoPublish] = useState(false);
  const [result, setResult] = useState<OrgQuestionBulkImportResult | null>(null);
  const [error, setError] = useState('');

  const importMutation = useMutation({
    mutationFn: ({ targetFile, dryRun }: { targetFile: File; dryRun: boolean }) =>
      bulkImportOrgQuestions(orgId, targetFile, {
        question_bank_id: bankId ? Number(bankId) : null,
        auto_publish: canAutoPublish && autoPublish,
        dry_run: dryRun,
      }),
    onSuccess: (data) => {
      setResult(data);
      setError('');
      if (!data.dry_run && data.created_count > 0) {
        onImported();
      }
    },
    onError: (err) => {
      setError(getApiErrorMessage(err, 'Gagal mengimpor file soal.') ?? 'Import gagal.');
    },
  });

  const handleClose = () => {
    if (importMutation.isPending) return;
    setFile(null);
    setResult(null);
    setError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 800 }}>Import Massal Soal Institusi (CSV / XLSX)</DialogTitle>
      <DialogContent dividers>
        <Stack sx={{ gap: 2 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<DownloadOutlinedIcon />}
            onClick={() => void downloadQuestionImportTemplate()}
            sx={{ alignSelf: 'flex-start' }}
          >
            Unduh Template CSV Soal
          </Button>
          <TextField
            select
            size="small"
            label="Masukkan ke Folder Bank Soal (Opsional)"
            value={bankId}
            onChange={(event) => setBankId(event.target.value)}
          >
            <MenuItem value="">Tanpa folder bank</MenuItem>
            {banks.map((bank) => (
              <MenuItem key={bank.id} value={String(bank.id)}>
                {bank.code} &mdash; {bank.name}
              </MenuItem>
            ))}
          </TextField>
          {canAutoPublish && (
            <FormControlLabel
              control={
                <Checkbox
                  checked={autoPublish}
                  onChange={(event) => setAutoPublish(event.target.checked)}
                />
              }
              label="Langsung publikasikan soal valid (khusus Admin Institusi)"
            />
          )}
          <Box sx={{ p: 2, borderRadius: 2, border: '1px dashed #94a3b8', bgcolor: '#f8fafc' }}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Button component="label" variant="contained" size="small">
                Pilih File CSV / XLSX
                <input
                  type="file"
                  hidden
                  accept=".csv,.xlsx"
                  onChange={(event) => {
                    setFile(event.target.files?.[0] ?? null);
                    setResult(null);
                    setError('');
                  }}
                />
              </Button>
              <Typography variant="body2" color="text.secondary">
                {file ? file.name : 'Belum ada file dipilih'}
              </Typography>
            </Stack>
          </Box>
          {error && <Alert severity="error">{error}</Alert>}
          {result && (
            <Alert severity={result.failed_count > 0 ? 'warning' : 'success'}>
              {result.dry_run
                ? `Validasi selesai: ${result.valid_rows} dari ${result.total_rows} baris valid.`
                : `Import selesai: ${result.created_count} soal dibuat (${result.failed_count} gagal).`}
            </Alert>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} disabled={importMutation.isPending}>
          Tutup
        </Button>
        <Button
          variant="outlined"
          disabled={!file || importMutation.isPending}
          onClick={() => file && importMutation.mutate({ targetFile: file, dryRun: true })}
        >
          Validasi (Dry Run)
        </Button>
        <Button
          variant="contained"
          disabled={!file || importMutation.isPending}
          onClick={() => file && importMutation.mutate({ targetFile: file, dryRun: false })}
        >
          Jalankan Import
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/* ==================== TAB 1: FOLDER BANK SOAL ==================== */

function OrgQuestionBanksTab({ org, canTeach }: { org: OrganizationRecord; canTeach: boolean }) {
  const queryClient = useQueryClient();
  const [includePlatform, setIncludePlatform] = useState(false);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<OrgQuestionBankRecord | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState('');

  const banksQuery = useQuery({
    queryKey: ['org-question-banks', org.id, includePlatform, debouncedSearch, page, pageSize],
    queryFn: () =>
      listOrgQuestionBanks(org.id, {
        include_platform: includePlatform,
        search: debouncedSearch || undefined,
        page,
        page_size: pageSize,
      }),
    placeholderData: keepPreviousData,
  });

  const saveMutation = useMutation({
    mutationFn: () =>
      editing
        ? updateOrgQuestionBank(org.id, editing.id, {
            code: code.trim().toUpperCase(),
            name: name.trim(),
            description: description.trim(),
            is_active: isActive,
          })
        : createOrgQuestionBank(org.id, {
            code: code.trim().toUpperCase(),
            name: name.trim(),
            description: description.trim(),
            visibility: 'ORG_PRIVATE',
            is_active: true,
          }),
    onSuccess: () => {
      setDialogOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['org-question-banks', org.id] });
      void queryClient.invalidateQueries({ queryKey: ['org-question-banks-options', org.id] });
    },
    onError: (err) => {
      setFormError(getApiErrorMessage(err, 'Gagal menyimpan bank soal.') ?? 'Gagal menyimpan.');
    },
  });

  const rows = banksQuery.data?.results ?? [];
  const totalCount = banksQuery.data?.count ?? 0;

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ mb: 2, justifyContent: 'space-between', alignItems: { sm: 'center' } }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ alignItems: { sm: 'center' } }}>
          <TextField
            size="small"
            placeholder="Cari kode atau nama bank soal..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            sx={{ minWidth: 240 }}
          />
          <FormControlLabel
            control={
              <Switch
                checked={includePlatform}
                onChange={(event) => {
                  setIncludePlatform(event.target.checked);
                  setPage(1);
                }}
              />
            }
            label="Sertakan Bank Global"
          />
        </Stack>

        {canTeach && (
          <Button
            variant="contained"
            startIcon={<AddOutlinedIcon />}
            onClick={() => {
              setEditing(null);
              setCode('');
              setName('');
              setDescription('');
              setIsActive(true);
              setFormError('');
              setDialogOpen(true);
            }}
          >
            Tambah Folder Bank
          </Button>
        )}
      </Stack>

      {banksQuery.isLoading ? (
        <LoadingState message="Memuat folder bank soal..." />
      ) : banksQuery.isError ? (
        <ErrorState
          message={getApiErrorMessage(banksQuery.error, 'Gagal memuat bank soal.') ?? 'Error'}
        />
      ) : (
        <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid #e5eeff' }}>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Kode</TableCell>
                  <TableCell>Nama Bank Soal</TableCell>
                  <TableCell>Sumber</TableCell>
                  <TableCell>Deskripsi</TableCell>
                  <TableCell>Status</TableCell>
                  {canTeach && <TableCell align="right">Aksi</TableCell>}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={canTeach ? 6 : 5} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        Belum ada folder bank soal.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((bank) => {
                    const isOwned = bank.organization === org.id;
                    return (
                      <TableRow key={bank.id} hover>
                        <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700 }}>
                          {bank.code}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{bank.name}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            color={isOwned ? 'primary' : 'info'}
                            variant={isOwned ? 'filled' : 'outlined'}
                            label={isOwned ? 'Institusi' : 'Bank Global (RO)'}
                          />
                        </TableCell>
                        <TableCell>{bank.description || '-'}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            color={bank.is_active ? 'success' : 'default'}
                            label={bank.is_active ? 'Aktif' : 'Nonaktif'}
                          />
                        </TableCell>
                        {canTeach && (
                          <TableCell align="right">
                            {isOwned && (
                              <Tooltip title="Edit folder bank soal">
                                <IconButton
                                  size="small"
                                  onClick={() => {
                                    setEditing(bank);
                                    setCode(bank.code);
                                    setName(bank.name);
                                    setDescription(bank.description);
                                    setIsActive(bank.is_active);
                                    setFormError('');
                                    setDialogOpen(true);
                                  }}
                                >
                                  <EditOutlinedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </Box>
          <ServerTablePagination
            count={totalCount}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(next) => {
              setPageSize(next);
              setPage(1);
            }}
          />
        </Card>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editing ? `Edit Bank Soal ${editing.code}` : 'Tambah Folder Bank Soal Institusi'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack sx={{ gap: 2, pt: 0.5 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField
              required
              label="Kode Bank Soal"
              placeholder="mis. MAT-XII-2026"
              value={code}
              onChange={(event) => setCode(event.target.value)}
            />
            <TextField
              required
              label="Nama Bank Soal"
              placeholder="mis. Bank Soal Matematika Kelas XII"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <TextField
              multiline
              minRows={2}
              label="Deskripsi"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            {editing && (
              <FormControlLabel
                control={
                  <Switch
                    checked={isActive}
                    onChange={(event) => setIsActive(event.target.checked)}
                  />
                }
                label="Aktif"
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDialogOpen(false)} disabled={saveMutation.isPending}>
            Batal
          </Button>
          <Button
            variant="contained"
            disabled={!code.trim() || !name.trim() || saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            {saveMutation.isPending ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
