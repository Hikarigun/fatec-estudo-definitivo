import type { FatecCourse, Subject } from '../types';

export const FATEC_COURSES: FatecCourse[] = [
  {
    id: 'ia',
    name: 'Inteligência Artificial',
    axis: 'Informação e Comunicação',
    peso2: ['Matemática', 'Raciocínio Lógico'],
    note: 'Eixo TI — Matemática (8q × peso 2 = 16 pts!) e Raciocínio Lógico (5q × peso 2 = 10 pts!).',
  },
  {
    id: 'ads',
    name: 'Análise e Desenvolvimento de Sistemas (ADS)',
    axis: 'Informação e Comunicação',
    peso2: ['Matemática', 'Raciocínio Lógico'],
    note: 'Curso mais concorrido da FATEC. Domine Matemática e Raciocínio Lógico + Português (8q)!',
  },
  {
    id: 'dsm',
    name: 'Desenvolvimento de Software Multiplataforma (DSM)',
    axis: 'Informação e Comunicação',
    peso2: ['Matemática', 'Raciocínio Lógico'],
    note: 'Foco forte em Matemática, Lógica e Interpretação.',
  },
  {
    id: 'cd',
    name: 'Ciência de Dados / Big Data',
    axis: 'Informação e Comunicação',
    peso2: ['Matemática', 'Raciocínio Lógico'],
    note: 'Alta pontuação em Matemática (estatística, funções, porcentagem) e Lógica.',
  },
  {
    id: 'bd',
    name: 'Banco de Dados / Redes / Segurança da Informação',
    axis: 'Informação e Comunicação',
    peso2: ['Matemática', 'Raciocínio Lógico'],
  },
  {
    id: 'jogos',
    name: 'Jogos Digitais / Sistemas para Internet',
    axis: 'Informação e Comunicação',
    peso2: ['Matemática', 'Inglês'],
    note: 'Atenção: verifique no edital se o segundo Peso 2 da sua unidade é Inglês ou Raciocínio Lógico.',
  },
  {
    id: 'ge',
    name: 'Gestão Empresarial / Gestão Financeira / RH',
    axis: 'Gestão e Negócios',
    peso2: ['Matemática', 'Português'],
    note: 'SUPER COMBO no novo formato: 8q Matemática × 2 + 8q Português × 2 = 32 de 76 pontos!',
  },
  {
    id: 'comex',
    name: 'Comércio Exterior / Gestão Comercial',
    axis: 'Gestão e Negócios',
    peso2: ['Português', 'Inglês'],
  },
  {
    id: 'log',
    name: 'Logística / Gestão Portuária / Transporte Terrestre',
    axis: 'Gestão e Negócios',
    peso2: ['Matemática', 'Geografia'],
  },
  {
    id: 'mec',
    name: 'Mecatrônica / Automação / Projetos Mecânicos',
    axis: 'Controle e Processos Industriais',
    peso2: ['Matemática', 'Física'],
  },
  {
    id: 'quim',
    name: 'Processos Químicos / Polímeros / Meio Ambiente',
    axis: 'Produção Industrial / Ambiente',
    peso2: ['Química', 'Biologia'],
  },
  {
    id: 'agro',
    name: 'Agronegócio / Alimentos',
    axis: 'Recursos Naturais',
    peso2: ['Biologia', 'Química'],
  },
  {
    id: 'eventos',
    name: 'Eventos / Gestão de Turismo / Secretariado',
    axis: 'Turismo e Hospitalidade',
    peso2: ['Português', 'História'],
  },
  {
    id: 'custom',
    name: 'Personalizado (Escolha suas 2 matérias Peso 2)',
    axis: 'Configuração Livre',
    peso2: ['Matemática', 'Português'],
  },
];

export const SUBJECT_META: Record<
  Subject,
  {
    short: string;
    color: string;
    bgLight: string;
    bgDark: string;
    textColor: string;
    borderColor: string;
    newFormatCount: number;
  }
> = {
  'Português': {
    short: 'PORT',
    color: '#e11d48',
    bgLight: 'bg-rose-50',
    bgDark: 'dark:bg-rose-950/40',
    textColor: 'text-rose-700 dark:text-rose-300',
    borderColor: 'border-rose-200 dark:border-rose-800/60',
    newFormatCount: 8,
  },
  'Matemática': {
    short: 'MAT',
    color: '#2563eb',
    bgLight: 'bg-blue-50',
    bgDark: 'dark:bg-blue-950/40',
    textColor: 'text-blue-700 dark:text-blue-300',
    borderColor: 'border-blue-200 dark:border-blue-800/60',
    newFormatCount: 8,
  },
  'Raciocínio Lógico': {
    short: 'LOG',
    color: '#7c3aed',
    bgLight: 'bg-violet-50',
    bgDark: 'dark:bg-violet-950/40',
    textColor: 'text-violet-700 dark:text-violet-300',
    borderColor: 'border-violet-200 dark:border-violet-800/60',
    newFormatCount: 5,
  },
  'Multidisciplinar': {
    short: 'MULTI',
    color: '#d97706',
    bgLight: 'bg-amber-50',
    bgDark: 'dark:bg-amber-950/40',
    textColor: 'text-amber-700 dark:text-amber-300',
    borderColor: 'border-amber-200 dark:border-amber-800/60',
    newFormatCount: 9,
  },
  'Inglês': {
    short: 'ING',
    color: '#0891b2',
    bgLight: 'bg-cyan-50',
    bgDark: 'dark:bg-cyan-950/40',
    textColor: 'text-cyan-700 dark:text-cyan-300',
    borderColor: 'border-cyan-200 dark:border-cyan-800/60',
    newFormatCount: 5,
  },
  'Física': {
    short: 'FIS',
    color: '#4f46e5',
    bgLight: 'bg-indigo-50',
    bgDark: 'dark:bg-indigo-950/40',
    textColor: 'text-indigo-700 dark:text-indigo-300',
    borderColor: 'border-indigo-200 dark:border-indigo-800/60',
    newFormatCount: 5,
  },
  'Química': {
    short: 'QUIM',
    color: '#059669',
    bgLight: 'bg-emerald-50',
    bgDark: 'dark:bg-emerald-950/40',
    textColor: 'text-emerald-700 dark:text-emerald-300',
    borderColor: 'border-emerald-200 dark:border-emerald-800/60',
    newFormatCount: 5,
  },
  'Biologia': {
    short: 'BIO',
    color: '#16a34a',
    bgLight: 'bg-green-50',
    bgDark: 'dark:bg-green-950/40',
    textColor: 'text-green-700 dark:text-green-300',
    borderColor: 'border-green-200 dark:border-green-800/60',
    newFormatCount: 5,
  },
  'História': {
    short: 'HIST',
    color: '#b45309',
    bgLight: 'bg-orange-50',
    bgDark: 'dark:bg-orange-950/40',
    textColor: 'text-orange-700 dark:text-orange-300',
    borderColor: 'border-orange-200 dark:border-orange-800/60',
    newFormatCount: 5,
  },
  'Geografia': {
    short: 'GEO',
    color: '#0d9488',
    bgLight: 'bg-teal-50',
    bgDark: 'dark:bg-teal-950/40',
    textColor: 'text-teal-700 dark:text-teal-300',
    borderColor: 'border-teal-200 dark:border-teal-800/60',
    newFormatCount: 5,
  },
};

export function getPeso2Subjects(
  courseId: string,
  customPeso2?: [Subject, Subject]
): [Subject, Subject] {
  if (courseId === 'custom' && customPeso2) return customPeso2;
  const found = FATEC_COURSES.find((c) => c.id === courseId);
  return found ? found.peso2 : ['Matemática', 'Raciocínio Lógico'];
}

/**
 * Official FATEC weighted objective score (NPC):
 * Each question of the 2 Peso-2 subjects counts 2 points; all others count 1 point.
 * Normalized to 0..100 scale: NPC = (100 * weightedCorrect) / maxWeightedPoints
 * Final FATEC score (NF) = (8 * NPC + 2 * Redação) / 10 (plus optional Afro/Escola Pública bonus!).
 */
export function computeWeightedScore(
  questions: { id: string; subject: Subject; correctAnswer: string }[],
  answers: Record<string, string>,
  peso2: [Subject, Subject]
) {
  let rawCorrect = 0;
  let weightedCorrect = 0;
  let weightedMax = 0;
  const bySubject: Record<string, { total: number; correct: number }> = {};

  for (const q of questions) {
    const w = peso2.includes(q.subject) ? 2 : 1;
    weightedMax += w;
    if (!bySubject[q.subject]) bySubject[q.subject] = { total: 0, correct: 0 };
    bySubject[q.subject].total += 1;

    if (answers[q.id] === q.correctAnswer) {
      rawCorrect += 1;
      weightedCorrect += w;
      bySubject[q.subject].correct += 1;
    }
  }

  return {
    rawCorrect,
    total: questions.length,
    rawScorePct: questions.length > 0 ? (rawCorrect / questions.length) * 100 : 0,
    weightedCorrect,
    weightedMax,
    weightedScorePct: weightedMax > 0 ? (weightedCorrect / weightedMax) * 100 : 0,
    bySubject,
  };
}
