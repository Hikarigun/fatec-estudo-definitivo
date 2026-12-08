import type {
  CheatSheetGroup,
  EssayPrompt,
  Flashcard,
  OfficialExam,
  Question,
  StudyPlanDay,
  SubjectGuide,
} from '../types';

import exam1sem24 from './exams/1sem24.json';
import exam2sem24 from './exams/2sem24.json';
import exam2sem25 from './exams/2sem25.json';
import exam1sem26 from './exams/1sem26.json';
import exam2sem26 from './exams/2sem26.json';

import origMatLog from './original/mat-log.json';
import origPortIng from './original/port-ing.json';
import origNatureza from './original/natureza.json';
import origHumanasMulti from './original/humanas-multi.json';

import guidesExatas from './study/guides-exatas.json';
import guidesNatureza from './study/guides-natureza.json';
import guidesHumanas from './study/guides-humanas.json';

import flashcardsData from './study/flashcards.json';
import cheatSheetData from './study/cheatsheet.json';
import studyPlanData from './study/study-plan.json';
import originalEssaysData from './study/original-essays.json';

export const OFFICIAL_EXAMS: OfficialExam[] = [
  exam1sem24 as unknown as OfficialExam,
  exam2sem24 as unknown as OfficialExam,
  exam2sem25 as unknown as OfficialExam,
  exam1sem26 as unknown as OfficialExam,
  exam2sem26 as unknown as OfficialExam,
];

export const ORIGINAL_QUESTIONS: Question[] = [
  ...(origMatLog as unknown as Question[]),
  ...(origPortIng as unknown as Question[]),
  ...(origNatureza as unknown as Question[]),
  ...(origHumanasMulti as unknown as Question[]),
];

export const OFFICIAL_QUESTIONS: Question[] = OFFICIAL_EXAMS.flatMap((e) => e.questions);

export const ALL_QUESTIONS: Question[] = [
  ...OFFICIAL_QUESTIONS,
  ...ORIGINAL_QUESTIONS,
];

export const ALL_ESSAYS: EssayPrompt[] = [
  ...[...OFFICIAL_EXAMS].reverse().map((e) => e.essay),
  ...(originalEssaysData as unknown as EssayPrompt[]),
];

// Ordered by impact in the new 60-question FATEC format
const GUIDE_ORDER = [
  'Matemática',
  'Português',
  'Raciocínio Lógico',
  'Multidisciplinar',
  'Inglês',
  'Física',
  'Química',
  'Biologia',
  'História',
  'Geografia',
];

const rawGuides: SubjectGuide[] = [
  ...(guidesExatas as unknown as SubjectGuide[]),
  ...(guidesNatureza as unknown as SubjectGuide[]),
  ...(guidesHumanas as unknown as SubjectGuide[]),
];

export const SUBJECT_GUIDES: SubjectGuide[] = [...rawGuides].sort(
  (a, b) => GUIDE_ORDER.indexOf(a.subject) - GUIDE_ORDER.indexOf(b.subject)
);

export const FLASHCARDS: Flashcard[] = flashcardsData as unknown as Flashcard[];
export const CHEAT_SHEET: CheatSheetGroup[] = cheatSheetData as unknown as CheatSheetGroup[];
export const STUDY_PLAN: StudyPlanDay[] = studyPlanData as unknown as StudyPlanDay[];
