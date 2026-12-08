export type Subject =
  | 'Português'
  | 'Matemática'
  | 'Raciocínio Lógico'
  | 'Multidisciplinar'
  | 'Inglês'
  | 'Física'
  | 'Química'
  | 'Biologia'
  | 'História'
  | 'Geografia';

export const ALL_SUBJECTS: Subject[] = [
  'Português',
  'Matemática',
  'Raciocínio Lógico',
  'Multidisciplinar',
  'Inglês',
  'Física',
  'Química',
  'Biologia',
  'História',
  'Geografia',
];

export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';
export const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D', 'E'];

export type Difficulty = 'facil' | 'media' | 'dificil';

export interface QuestionImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface SharedContext {
  id: string;
  instruction: string;
  title?: string;
  body: string;
  source?: string;
  images?: QuestionImage[];
}

export interface Question {
  id: string;
  source: 'oficial' | 'inedita';
  examId?: string;
  examLabel?: string;
  number?: number;
  subject: Subject;
  topic: string;
  subtopic?: string;
  difficulty: Difficulty;
  rectified?: boolean;
  sharedContext?: SharedContext;
  statement: string;
  images?: QuestionImage[];
  svgDiagram?: string;
  options: Record<OptionKey, string>;
  optionImages?: Partial<Record<OptionKey, string>>;
  correctAnswer: OptionKey;
  explanation: string;
  tip?: string;
}

export interface EssayText {
  label: string;
  title?: string;
  body?: string;
  image?: string;
  imageAlt?: string;
  source?: string;
}

export interface EssayGuidance {
  thesisIdeas: string[];
  arguments: string[];
  repertoire: string[];
  pitfalls: string[];
  sampleTitle: string;
  sampleEssay: string;
}

export interface EssayPrompt {
  id: string;
  source: 'oficial' | 'inedita';
  examId?: string;
  examLabel: string;
  theme: string;
  genres: string[];
  texts: EssayText[];
  instructions: string[];
  guidance: EssayGuidance;
}

export interface OfficialExam {
  id: string;
  title: string;
  shortTitle: string;
  date: string;
  durationMinutes: number;
  totalQuestions: number;
  formatNote: string;
  questions: Question[];
  essay: EssayPrompt;
}

export interface StudySection {
  id: string;
  title: string;
  incidence: 'Altíssima' | 'Alta' | 'Média';
  summary: string;
  content: string; // Rich Markdown + KaTeX
  keyFormulas?: string[]; // KaTeX formulas or crisp rules
  fatecTraps: string[]; // Pegadinhas clássicas da Fundação FAT
  workedExample: {
    question: string;
    solution: string;
  };
}

export interface SubjectGuide {
  subject: Subject;
  tagline: string;
  examWeightNewFormat: number; // 8 for Port/Mat, 9 for Multi, 5 for others
  overview: string;
  fatecProfile: string;
  topTopics: string[];
  sections: StudySection[];
}

export interface Flashcard {
  id: string;
  subject: Subject;
  topic: string;
  front: string; // Markdown + KaTeX
  back: string;  // Markdown + KaTeX
  mnemonic?: string;
}

export interface CheatSheetGroup {
  id: string;
  subject: Subject;
  title: string;
  items: {
    label: string;
    formula: string; // Markdown + KaTeX
    whenToUse: string;
  }[];
}

export interface StudyPlanDay {
  dayIndex: number; // 1..6 (Terça 08/12 até Domingo 13/12)
  dayLabel: string; // "Dia 1 — Terça (08/12)"
  title: string;
  goal: string;
  estimatedHours: string;
  tasks: {
    id: string;
    title: string;
    detail: string;
    category: 'teoria' | 'simulado' | 'questoes' | 'redacao' | 'revisao';
    targetRoute?: string;
    subject?: Subject;
    durationMin: number;
  }[];
}

export interface FatecCourse {
  id: string;
  name: string;
  axis: string;
  peso2: [Subject, Subject];
  note?: string;
}

export interface QuestionAttempt {
  questionId: string;
  selected: OptionKey;
  correct: boolean;
  timestamp: number;
  timeSpentSec?: number;
}

export interface SimuladoRecord {
  id: string;
  mode: 'oficial' | 'inedito' | 'personalizado';
  title: string;
  examId?: string;
  date: number;
  totalQuestions: number;
  correctCount: number;
  weightedScorePct: number; // Considering chosen course's Peso 2
  rawScorePct: number;
  durationSec: number;
  answers: Record<string, OptionKey>;
  questionIds: string[];
  bySubject: Record<string, { total: number; correct: number }>;
}

export interface FlashcardProgress {
  cardId: string;
  box: 1 | 2 | 3 | 4 | 5; // Leitner box
  nextReview: number; // epoch ms
  reviews: number;
  lastResult: 'again' | 'hard' | 'good' | 'easy';
}

export interface EssayDraft {
  promptId: string;
  title: string;
  body: string;
  genre: 'dissertativo' | 'narrativo';
  updatedAt: number;
  selfScores: {
    temaGenero: number;    // 0..20
    argumentacao: number;  // 0..20
    coesao: number;        // 0..20
    normaCulta: number;    // 0..20
    tituloEstrutura: number; // 0..20
  };
}

export interface UserState {
  selectedCourseId: string;
  customPeso2?: [Subject, Subject];
  darkMode: boolean;
  attempts: Record<string, QuestionAttempt>; // latest attempt per questionId
  wrongBookIds: string[]; // questions currently in Caderno de Erros
  bookmarkedIds: string[];
  simuladoHistory: SimuladoRecord[];
  completedPlanTasks: string[];
  readGuideSections: string[];
  flashcards: Record<string, FlashcardProgress>;
  essayDrafts: Record<string, EssayDraft>;
  dailyStreak: { lastDate: string; count: number };
}
