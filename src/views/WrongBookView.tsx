import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Trash2 } from 'lucide-react';
import {
  ALL_SUBJECTS,
  type OptionKey,
  type Question,
  type Subject,
  type UserState,
} from '../types';
import { getPeso2Subjects } from '../data/courses';
import { QuestionCard } from '../components/QuestionCard';

interface WrongBookViewProps {
  allQuestions: Question[];
  state: UserState;
  onRecordAttempt: (questionId: string, selected: OptionKey, correct: boolean) => void;
  onRemoveWrong: (questionId: string) => void;
  onToggleBookmark: (questionId: string) => void;
  onZoomImage: (src: string, alt: string, caption?: string) => void;
}

export const WrongBookView: React.FC<WrongBookViewProps> = ({
  allQuestions,
  state,
  onRecordAttempt,
  onRemoveWrong,
  onToggleBookmark,
  onZoomImage,
}) => {
  const peso2 = getPeso2Subjects(state.selectedCourseId, state.customPeso2);
  const [subject, setSubject] = useState<Subject | 'all'>('all');
  const [retrySelection, setRetrySelection] = useState<Record<string, OptionKey>>({});

  const wrongQuestions = useMemo(() => {
    const set = new Set(state.wrongBookIds);
    return allQuestions.filter((q) => set.has(q.id));
  }, [allQuestions, state.wrongBookIds]);

  const filtered = useMemo(
    () => wrongQuestions.filter((q) => subject === 'all' || q.subject === subject),
    [wrongQuestions, subject]
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <AlertCircle className="h-6 w-6 text-amber-500" />
            Caderno Automático de Erros
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Toda questão que você errar nos simulados ou no banco vem direto para cá. Zerar este caderno até sábado é o caminho mais rápido para subir +15 pontos!
          </p>
        </div>
        <span className="rounded-xl bg-amber-100 px-3.5 py-1.5 text-xs font-extrabold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
          {wrongQuestions.length} pendência(s)
        </span>
      </header>

      {wrongQuestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSubject('all')}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
              subject === 'all'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'bg-white border border-slate-200 text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300'
            }`}
          >
            Todas ({wrongQuestions.length})
          </button>
          {ALL_SUBJECTS.map((s) => {
            const cnt = wrongQuestions.filter((q) => q.subject === s).length;
            if (cnt === 0) return null;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setSubject(s)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                  subject === s
                    ? 'bg-amber-500 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300'
                }`}
              >
                {s} ({cnt})
              </button>
            );
          })}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-emerald-200 bg-white p-12 text-center shadow-xs dark:border-emerald-900/50 dark:bg-slate-900">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <h2 className="mt-3 text-lg font-extrabold text-slate-900 dark:text-white">
            Caderno de Erros Limpo!
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Resolva simulados e questões — qualquer erro aparecerá aqui automaticamente para você dominar o assunto.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((q, idx) => (
            <QuestionCard
              key={q.id}
              question={q}
              displayIndex={idx + 1}
              peso2Subjects={peso2}
              selectedOption={retrySelection[q.id]}
              mode="study"
              isBookmarked={state.bookmarkedIds.includes(q.id)}
              onSelect={(opt) => {
                setRetrySelection((prev) => ({ ...prev, [q.id]: opt }));
                onRecordAttempt(q.id, opt, opt === q.correctAnswer);
              }}
              onToggleBookmark={() => onToggleBookmark(q.id)}
              onZoomImage={onZoomImage}
              extraActions={
                <button
                  type="button"
                  onClick={() => onRemoveWrong(q.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300"
                >
                  <Trash2 className="h-3 w-3" />
                  Dominada!
                </button>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};
