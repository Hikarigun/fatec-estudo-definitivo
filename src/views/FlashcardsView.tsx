import React, { useEffect, useMemo, useState } from 'react';
import { Layers, RotateCw, Lightbulb, Sparkles, CheckCircle2 } from 'lucide-react';
import {
  ALL_SUBJECTS,
  type Flashcard,
  type FlashcardProgress,
  type Subject,
} from '../types';
import { SUBJECT_META } from '../data/courses';
import { MathMarkdown } from '../components/MathMarkdown';

interface FlashcardsViewProps {
  cards: Flashcard[];
  progress: Record<string, FlashcardProgress>;
  peso2Subjects: [Subject, Subject];
  onReview: (cardId: string, result: 'again' | 'hard' | 'good' | 'easy') => void;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  cards,
  progress,
  peso2Subjects,
  onReview,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<Subject | 'all'>('all');
  const [onlyDue, setOnlyDue] = useState(true);
  const [flipped, setFlipped] = useState(false);
  const [cursor, setCursor] = useState(0);

  const deck = useMemo(() => {
    const now = Date.now();
    return cards.filter((c) => {
      if (subjectFilter !== 'all' && c.subject !== subjectFilter) return false;
      if (onlyDue) {
        const p = progress[c.id];
        if (p && p.nextReview > now) return false;
      }
      return true;
    });
  }, [cards, subjectFilter, onlyDue, progress]);

  const safeIdx = deck.length > 0 ? cursor % deck.length : 0;
  const current = deck[safeIdx];

  const handleRate = (res: 'again' | 'hard' | 'good' | 'easy') => {
    if (!current) return;
    onReview(current.id, res);
    setFlipped(false);
    if (!onlyDue) {
      setCursor((c) => (c + 1) % Math.max(1, deck.length));
    }
  };

  // Keyboard shortcuts: Space flips, 1-4 rates
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!current) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped) {
        if (e.key === '1') handleRate('again');
        else if (e.key === '2') handleRate('hard');
        else if (e.key === '3') handleRate('good');
        else if (e.key === '4') handleRate('easy');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, flipped, onlyDue, deck.length]);

  const masteredCount = useMemo(
    () => Object.values(progress).filter((p) => p.box >= 3).length,
    [progress]
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <Layers className="h-6 w-6 text-violet-600" />
            Flashcards SRS (Repetição Espaçada)
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {cards.length} cartões cirúrgicos de fórmulas, conectivos, falsos cognatos, lógica e conceitos-chave. Calibrados para revisão rápida até domingo!
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="rounded-xl bg-emerald-100 px-3 py-1.5 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            Dominados: {masteredCount}/{cards.length}
          </span>
          <button
            type="button"
            onClick={() => {
              setOnlyDue((v) => !v);
              setCursor(0);
              setFlipped(false);
            }}
            className={`rounded-xl px-3 py-1.5 transition ${
              onlyDue
                ? 'bg-violet-600 text-white'
                : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {onlyDue ? `Devidos agora (${deck.length})` : `Todos (${deck.length})`}
          </button>
        </div>
      </header>

      {/* Subject filter pills */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => {
            setSubjectFilter('all');
            setCursor(0);
            setFlipped(false);
          }}
          className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
            subjectFilter === 'all'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
              : 'bg-white border border-slate-200 text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300'
          }`}
        >
          Todas ({cards.length})
        </button>
        {ALL_SUBJECTS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setSubjectFilter(s);
              setCursor(0);
              setFlipped(false);
            }}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              subjectFilter === s
                ? 'bg-violet-600 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-violet-300 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300'
            }`}
          >
            {s}
            {peso2Subjects.includes(s) ? ' ★' : ''}
          </button>
        ))}
      </div>

      {/* Card Stage */}
      {!current ? (
        <div className="mx-auto max-w-xl rounded-2xl border border-emerald-200 bg-white p-10 text-center shadow-xs dark:border-emerald-900/50 dark:bg-slate-900">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <h2 className="mt-3 text-xl font-extrabold text-slate-900 dark:text-white">
            Zero cartões pendentes neste filtro!
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Você revisou tudo que estava agendado para agora. Volte mais tarde ou pratique no modo livre.
          </p>
          <button
            type="button"
            onClick={() => {
              setOnlyDue(false);
              setCursor(0);
            }}
            className="mt-4 rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-violet-700"
          >
            Revisar todos os cartões mesmo assim
          </button>
        </div>
      ) : (
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              Cartão <strong>{safeIdx + 1}</strong> de <strong>{deck.length}</strong>
            </span>
            <span>Atalhos: Espaço (virar) · 1–4 (avaliar)</span>
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => setFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setFlipped((f) => !f);
            }}
            className="min-h-[300px] cursor-pointer rounded-3xl border border-slate-200 bg-white p-6 shadow-md transition hover:border-violet-300 sm:p-8 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-violet-700"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                    SUBJECT_META[current.subject].bgLight
                  } ${SUBJECT_META[current.subject].bgDark} ${
                    SUBJECT_META[current.subject].textColor
                  } ${SUBJECT_META[current.subject].borderColor}`}
                >
                  {current.subject}
                </span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {current.topic}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-violet-600 dark:text-violet-400">
                <RotateCw className="h-3.5 w-3.5" />
                {flipped ? 'VERSO (RESPOSTA)' : 'FRENTE (PERGUNTA)'}
              </span>
            </div>

            {!flipped ? (
              <div className="flex min-h-[200px] flex-col items-center justify-center py-6 text-center">
                <div className="text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
                  <MathMarkdown content={current.front} />
                </div>
                <p className="mt-6 text-xs font-medium text-slate-400">
                  Tente lembrar a resposta e clique no cartão para virar
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
                  <MathMarkdown content={current.front} inline />
                </div>
                <div className="text-base leading-relaxed text-slate-900 dark:text-slate-100">
                  <MathMarkdown content={current.back} />
                </div>
                {current.mnemonic && (
                  <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                    <div>
                      <strong>Macete: </strong>
                      <MathMarkdown
                        content={current.mnemonic.replace(/^(?:macete\s*:?\s*)+/i, '')}
                        inline
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {!flipped ? (
            <button
              type="button"
              onClick={() => setFlipped(true)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-violet-700"
            >
              <Sparkles className="h-4 w-4" />
              Mostrar Resposta
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => handleRate('again')}
                className="rounded-2xl border border-rose-200 bg-rose-50 py-3 text-center transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40"
              >
                <p className="text-sm font-extrabold text-rose-700 dark:text-rose-300">1 · Errei</p>
                <p className="text-[11px] text-rose-600/80 dark:text-rose-400">Ver em 5 min</p>
              </button>
              <button
                type="button"
                onClick={() => handleRate('hard')}
                className="rounded-2xl border border-amber-200 bg-amber-50 py-3 text-center transition hover:bg-amber-100 dark:border-amber-900/60 dark:bg-amber-950/40"
              >
                <p className="text-sm font-extrabold text-amber-800 dark:text-amber-300">2 · Difícil</p>
                <p className="text-[11px] text-amber-700/80 dark:text-amber-400">Ver em 3h</p>
              </button>
              <button
                type="button"
                onClick={() => handleRate('good')}
                className="rounded-2xl border border-blue-200 bg-blue-50 py-3 text-center transition hover:bg-blue-100 dark:border-blue-900/60 dark:bg-blue-950/40"
              >
                <p className="text-sm font-extrabold text-blue-700 dark:text-blue-300">3 · Bom</p>
                <p className="text-[11px] text-blue-600/80 dark:text-blue-400">Ver em 12h+</p>
              </button>
              <button
                type="button"
                onClick={() => handleRate('easy')}
                className="rounded-2xl border border-emerald-200 bg-emerald-50 py-3 text-center transition hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/40"
              >
                <p className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300">4 · Fácil</p>
                <p className="text-[11px] text-emerald-600/80 dark:text-emerald-400">Ver em 48h+</p>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
