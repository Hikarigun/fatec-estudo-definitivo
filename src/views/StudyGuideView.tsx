import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Calculator,
  Eye,
  EyeOff,
} from 'lucide-react';
import type { Subject, SubjectGuide } from '../types';
import { SUBJECT_META } from '../data/courses';
import { MathMarkdown } from '../components/MathMarkdown';

interface StudyGuideViewProps {
  guides: SubjectGuide[];
  readSectionIds: string[];
  peso2Subjects: [Subject, Subject];
  initialSubject?: Subject;
  onToggleRead: (sectionId: string) => void;
  onPracticeSubject: (subject: Subject) => void;
}

export const StudyGuideView: React.FC<StudyGuideViewProps> = ({
  guides,
  readSectionIds,
  peso2Subjects,
  initialSubject,
  onToggleRead,
  onPracticeSubject,
}) => {
  const [activeSubject, setActiveSubject] = useState<Subject>(
    initialSubject ?? guides[0]?.subject ?? 'Matemática'
  );
  const [activeSectionId, setActiveSectionId] = useState<string>('');
  const [showSolution, setShowSolution] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (initialSubject) setActiveSubject(initialSubject);
  }, [initialSubject]);

  const currentGuide = guides.find((g) => g.subject === activeSubject) ?? guides[0];

  useEffect(() => {
    if (currentGuide && !currentGuide.sections.some((s) => s.id === activeSectionId)) {
      setActiveSectionId(currentGuide.sections[0]?.id ?? '');
    }
  }, [currentGuide, activeSectionId]);

  if (!currentGuide) return null;

  const currentSection =
    currentGuide.sections.find((s) => s.id === activeSectionId) ?? currentGuide.sections[0];
  const isRead = currentSection ? readSectionIds.includes(currentSection.id) : false;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <BookOpen className="h-6 w-6 text-rose-600" />
            Apostila Definitiva FATEC — Explicações Completas
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Teoria completa, fórmulas-chave, pegadinhas clássicas da Fundação FAT e exemplos resolvidos nas 10 disciplinas.
          </p>
        </div>
      </header>

      {/* Subject Selector Strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {guides.map((g) => {
          const meta = SUBJECT_META[g.subject];
          const active = g.subject === currentGuide.subject;
          const isP2 = peso2Subjects.includes(g.subject);
          const readCount = g.sections.filter((s) => readSectionIds.includes(s.id)).length;
          return (
            <button
              key={g.subject}
              type="button"
              onClick={() => {
                setActiveSubject(g.subject);
                setActiveSectionId(g.sections[0]?.id ?? '');
              }}
              className={`rounded-xl border p-3 text-left transition ${
                active
                  ? 'border-rose-600 bg-rose-50/80 ring-1 ring-rose-600/30 dark:border-rose-500 dark:bg-rose-950/35'
                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs leading-tight font-extrabold text-slate-900 dark:text-white">
                  {g.subject}
                </span>
                {isP2 && (
                  <span className="rounded bg-rose-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
                    ×2
                  </span>
                )}
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>{meta.newFormatCount}q na prova</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {readCount}/{g.sections.length}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Subject Overview Banner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {currentGuide.subject}
              </h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {currentGuide.examWeightNewFormat} questões no novo formato
              </span>
              {peso2Subjects.includes(currentGuide.subject) && (
                <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-bold text-white">
                  PESO 2 NO SEU CURSO
                </span>
              )}
            </div>
            <p className="mt-1 text-sm font-medium text-rose-700 dark:text-rose-400">
              {currentGuide.tagline}
            </p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {currentGuide.overview}
            </p>
            <p className="mt-2 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
              <strong>Perfil da Banca FAT:</strong> {currentGuide.fatecProfile}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onPracticeSubject(currentGuide.subject)}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-rose-700 md:self-center"
          >
            Praticar questões de {currentGuide.subject}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Chapter TOC + Reader */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Chapter List */}
        <aside className="space-y-2 lg:col-span-4">
          <p className="px-1 text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Capítulos ({currentGuide.sections.length})
          </p>
          {currentGuide.sections.map((sec, idx) => {
            const active = sec.id === currentSection?.id;
            const done = readSectionIds.includes(sec.id);
            const incColor =
              sec.incidence === 'Altíssima'
                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                : sec.incidence === 'Alta'
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSectionId(sec.id)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                  active
                    ? 'border-rose-600 bg-rose-50/70 ring-1 ring-rose-600/25 dark:border-rose-500 dark:bg-rose-950/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
                }`}
              >
                <span className="mt-0.5 shrink-0">
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Circle className="h-4 w-4 text-slate-300 dark:text-slate-600" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-400">
                      Capítulo {idx + 1}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${incColor}`}>
                      {sec.incidence}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                    {sec.title}
                  </p>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Active Chapter Content */}
        {currentSection && (
          <article className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                  Incidência na FATEC: {currentSection.incidence}
                </span>
                <h3 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                  {currentSection.title}
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {currentSection.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleRead(currentSection.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  isRead
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-slate-900 text-white hover:bg-rose-600 dark:bg-slate-800'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {isRead ? 'Capítulo estudado ✓' : 'Marcar como estudado'}
              </button>
            </div>

            {/* Deep Theory Content */}
            <div className="text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">
              <MathMarkdown content={currentSection.content} />
            </div>

            {/* Key Formulas / Rules */}
            {currentSection.keyFormulas && currentSection.keyFormulas.length > 0 && (
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/25">
                <h4 className="flex items-center gap-2 text-xs font-bold tracking-wider text-blue-800 uppercase dark:text-blue-300">
                  <Calculator className="h-4 w-4" />
                  Fórmulas & Regras Essenciais para Memorizar
                </h4>
                <ul className="mt-2.5 space-y-2 text-sm text-slate-800 dark:text-slate-100">
                  {currentSection.keyFormulas.map((f, idx) => (
                    <li
                      key={idx}
                      className="rounded-lg bg-white/85 px-3 py-2 shadow-2xs dark:bg-slate-900/80"
                    >
                      <MathMarkdown content={f} inline />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* FATEC Traps */}
            {currentSection.fatecTraps && currentSection.fatecTraps.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-900/60 dark:bg-amber-950/25">
                <h4 className="flex items-center gap-2 text-xs font-bold tracking-wider text-amber-800 uppercase dark:text-amber-300">
                  <AlertTriangle className="h-4 w-4" />
                  Pegadinhas Clássicas da Fundação FAT
                </h4>
                <ul className="mt-2 space-y-1.5 text-sm text-amber-950 dark:text-amber-100">
                  {currentSection.fatecTraps.map((trap, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-bold text-amber-600">•</span>
                      <span>
                        <MathMarkdown content={trap} inline />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Worked Example */}
            {currentSection.workedExample && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-700 dark:bg-slate-800/50">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                    <Sparkles className="h-4 w-4 text-rose-600" />
                    Exemplo Resolvido no Estilo FATEC
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      setShowSolution((prev) => ({
                        ...prev,
                        [currentSection.id]: !prev[currentSection.id],
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1 text-xs font-bold text-rose-600 shadow-2xs hover:bg-rose-50 dark:bg-slate-900 dark:text-rose-400"
                  >
                    {showSolution[currentSection.id] ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Ocultar solução
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Ver resolução passo a passo
                      </>
                    )}
                  </button>
                </div>
                <div className="mt-2.5 text-sm text-slate-800 dark:text-slate-200">
                  <MathMarkdown content={currentSection.workedExample.question} />
                </div>
                {showSolution[currentSection.id] && (
                  <div className="mt-3 border-t border-slate-200 pt-3 text-sm text-emerald-950 dark:border-slate-700 dark:text-emerald-100">
                    <MathMarkdown content={currentSection.workedExample.solution} />
                  </div>
                )}
              </div>
            )}
          </article>
        )}
      </div>
    </div>
  );
};
