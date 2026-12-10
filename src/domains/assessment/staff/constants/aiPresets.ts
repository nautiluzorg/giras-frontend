import type { QuestionType } from '@/domains/assessment/attempt/types/attempt.types';

import type { Difficulty, ExamProfile } from '../api/staffApi';

export interface AIGenerationPreset {
  id: string;
  label: string;
  badge: string;
  categoryCode: string;
  examProfile: ExamProfile;
  subject: string;
  topic: string;
  questionType: QuestionType;
  optionCount: number;
  weightedScoring: boolean;
  useKatex: boolean;
  difficulty: Difficulty;
  competency: string;
  additionalInstruction: string;
}

export const AI_GENERATION_PRESETS: AIGenerationPreset[] = [
  {
    id: 'cpns-twk',
    label: 'SKD CPNS — TWK',
    badge: '5 Opsi A-E',
    categoryCode: 'CPNS',
    examProfile: 'CPNS_TWK',
    subject: 'Tes Wawasan Kebangsaan (TWK)',
    topic: 'Integritas, Nasionalisme & Pilar Negara',
    questionType: 'SINGLE_CHOICE',
    optionCount: 5,
    weightedScoring: false,
    useKatex: false,
    difficulty: 'HARD',
    competency: 'Penalaran HOTS implementasi Pancasila, UUD 1945, dan bela negara',
    additionalInstruction:
      'Gunakan studi kasus kontemporer di lingkungan masyarakat atau instansi pemerintah Indonesia.',
  },
  {
    id: 'cpns-tiu',
    label: 'SKD CPNS — TIU Numerik',
    badge: '5 Opsi + KaTeX',
    categoryCode: 'CPNS',
    examProfile: 'CPNS_TIU',
    subject: 'Tes Intelegensia Umum (TIU)',
    topic: 'Deret Angka, Perbandingan Kuantitatif & Soal Cerita',
    questionType: 'SINGLE_CHOICE',
    optionCount: 5,
    weightedScoring: false,
    useKatex: true,
    difficulty: 'MEDIUM',
    competency: 'Kemampuan numerik dan logika deduktif simulasi persiapan SKD CPNS',
    additionalInstruction:
      'Sertakan perhitungan langkah demi langkah menggunakan LaTeX pada pembahasan.',
  },
  {
    id: 'cpns-tkp',
    label: 'SKD CPNS — TKP (1–5)',
    badge: 'Bobot Skor 1-5',
    categoryCode: 'CPNS',
    examProfile: 'CPNS_TKP',
    subject: 'Tes Karakteristik Pribadi (TKP)',
    topic: 'Pelayanan Publik, Jejaring Kerja & Profesionalisme ASN',
    questionType: 'SINGLE_CHOICE',
    optionCount: 5,
    weightedScoring: true,
    useKatex: false,
    difficulty: 'MEDIUM',
    competency: 'Pengambilan keputusan etis dan orientasi pelayanan publik ASN',
    additionalInstruction:
      'Buat skenario dilema kerja ASN yang realistis dengan 5 opsi positif bergradasi skor 5 sampai 1.',
  },
  {
    id: 'utbk-pm',
    label: 'UTBK — Penalaran Matematika',
    badge: '5 Opsi + KaTeX',
    categoryCode: 'UTBK',
    examProfile: 'UTBK_SNBT',
    subject: 'Penalaran Matematika',
    topic: 'Fungsi, Peluang & Statistika Kontekstual',
    questionType: 'SINGLE_CHOICE',
    optionCount: 5,
    weightedScoring: false,
    useKatex: true,
    difficulty: 'HARD',
    competency: 'Pemodelan matematika masalah dunia nyata untuk simulasi persiapan UTBK-SNBT',
    additionalInstruction:
      'Sajikan konteks cerita realistis dengan data numerik jelas dan rumus berformat KaTeX.',
  },
  {
    id: 'utbk-lbi',
    label: 'UTBK — Literasi Bahasa Indonesia',
    badge: '5 Opsi A-E',
    categoryCode: 'UTBK',
    examProfile: 'UTBK_SNBT',
    subject: 'Literasi dalam Bahasa Indonesia',
    topic: 'Pemahaman Bacaan, Simpulan & Gagasan Utama',
    questionType: 'SINGLE_CHOICE',
    optionCount: 5,
    weightedScoring: false,
    useKatex: false,
    difficulty: 'MEDIUM',
    competency: 'Evaluasi argumen dan inferensi teks eksposisi/informatif',
    additionalInstruction:
      'Sertakan paragraf kutipan singkat (3-5 kalimat) di awal pertanyaan sebelum pokok soal.',
  },
  {
    id: 'kedinasan',
    label: 'Sekolah Kedinasan',
    badge: '5 Opsi A-E',
    categoryCode: 'KEDINASAN',
    examProfile: 'KEDINASAN',
    subject: 'SKD & Akademik Kedinasan',
    topic: 'Logika Analitis & Silogisme',
    questionType: 'SINGLE_CHOICE',
    optionCount: 5,
    weightedScoring: false,
    useKatex: false,
    difficulty: 'HARD',
    competency: 'Penalaran analitis dan penarikan kesimpulan logis (STAN/STIS/IPDN)',
    additionalInstruction:
      'Hindari ambiguitas logika; pastikan hanya satu simpulan yang valid secara deduktif.',
  },
  {
    id: 'sd',
    label: 'Sekolah — SD',
    badge: '4 Opsi A-D',
    categoryCode: 'SD',
    examProfile: 'SEKOLAH_SD',
    subject: 'Matematika SD',
    topic: 'Pecahan, Keliling & Luas Bangun Datar',
    questionType: 'SINGLE_CHOICE',
    optionCount: 4,
    weightedScoring: false,
    useKatex: true,
    difficulty: 'EASY',
    competency: 'Numerasi dasar Kurikulum Merdeka Fase B/C',
    additionalInstruction:
      'Gunakan bahasa sederhana dan konteks kehidupan sehari-hari siswa SD kelas 4-6.',
  },
  {
    id: 'smp',
    label: 'Sekolah — SMP',
    badge: '4 Opsi A-D',
    categoryCode: 'SMP',
    examProfile: 'SEKOLAH_SMP',
    subject: 'IPA / Matematika SMP',
    topic: 'Persamaan Linear & Sistem Persamaan Dua Variabel',
    questionType: 'SINGLE_CHOICE',
    optionCount: 4,
    weightedScoring: false,
    useKatex: true,
    difficulty: 'MEDIUM',
    competency: 'Pemecahan masalah aljabar Kurikulum Merdeka Fase D',
    additionalInstruction:
      'Sertakan langkah penyelesaian yang mudah diikuti siswa kelas 7-9.',
  },
  {
    id: 'sma',
    label: 'Sekolah — SMA',
    badge: '5 Opsi + KaTeX',
    categoryCode: 'SMA',
    examProfile: 'SEKOLAH_SMA',
    subject: 'Matematika / Fisika SMA',
    topic: 'Limit, Turunan Fungsi & Kinematika',
    questionType: 'SINGLE_CHOICE',
    optionCount: 5,
    weightedScoring: false,
    useKatex: true,
    difficulty: 'HARD',
    competency: 'Analisis konsep tingkat lanjut Kurikulum Merdeka Fase E/F',
    additionalInstruction:
      'Tulis seluruh ekspresi simbolik menggunakan format KaTeX ($...$ atau $$...$$).',
  },
];
