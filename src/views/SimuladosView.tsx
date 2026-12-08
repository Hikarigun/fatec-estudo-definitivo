import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Clock,
  CheckCircle2,
  Flag,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Award,
  Sparkles,
  Sliders,
  Pause,
  FileCheck2,
  History,
  Grid,
  X,
} from 'lucide-react';
import {
  ALL_SUBJECTS,
  type OfficialExam,
  type OptionKey,
  type Question,
  type SimuladoRecord,
  type Subject,
  type UserState,
} from '../types';
import { SUBJECT_META, computeWeightedScore, getPeso2Subjects } from '../data/courses';
import { QuestionCard } from '../components/QuestionCard';

interface SimuladosViewProps {
  officialExams: OfficialExam[];
  allQuestions: Question[];
  state: UserState;
  initialExamId?: string;
  onSaveSimulado: (
    record: SimuladoRecord,
    results: { id: string; selected: OptionKey; correct: boolean }[]
  ) => void;
  onToggleBookmark: (id: string) => void;
  onZoomImage: (src: string, alt: string, caption?: string) => void;
}

interface ActiveSession {
  mode: 'oficial' | 'inedito' | 'personalizado';
  studyFeedback: boolean;
  title: string;
  examId?: string;
  questions: Question[];
  durationSecLimit: number;
  elapsedSec: number;
  paused: boolean;
  currentIndex: number;
  answers: Record<string, OptionKey>;
  flagged: Set<string>;
  finished: boolean;
  resultRecord?: SimuladoRecord;
}

function formatTimer(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const SimuladosView: React.FC<SimuladosViewProps> = ({
  officialExams,
  allQuestions,
  state,
  initialExamId,
  onSaveSimulado,
  onToggleBookmark,
  onZoomImage,
}) => {
  const peso2 = getPeso2Subjects(state.selectedCourseId, state.customPeso2);

  const [session, setSession] = useState<ActiveSession | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'correct'>('all');
  const [showMobileGrid, setShowMobileGrid] = useState(false);

  // Custom generator controls
  const [genSubjects, setGenSubjects] = useState<Subject[]>([...ALL_SUBJECTS]);
  const [genSource, setGenSource] = useState<'all' | 'oficial' | 'inedita'>('all');
  const [genStatus, setGenStatus] = useState<'all' | 'unseen' | 'wrong'>('all');
  const [genCount, setGenCount] = useState<number>(20);
  const [genStudyMode, setGenStudyMode] = useState<boolean>(false);

  // Exam timer tick
  useEffect(() => {
    if (!session || session.finished || session.paused) return;
    const id = window.setInterval(() => {
      setSession((prev) => (prev ? { ...prev, elapsedSec: prev.elapsedSec + 1 } : null));
    }, 1000);
    return () => window.clearInterval(id);
  }, [session?.finished, session?.paused, Boolean(session)]);

  // Keyboard navigation during active simulado
  useEffect(() => {
    if (!session || session.finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') {
        setSession((s) =>
          s ? { ...s, currentIndex: Math.min(s.questions.length - 1, s.currentIndex + 1) } : null
        );
      } else if (e.key === 'ArrowLeft') {
        setSession((s) =>
          s ? { ...s, currentIndex: Math.max(0, s.currentIndex - 1) } : null
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [session?.finished, Boolean(session)]);

  const originalQuestions = useMemo(
    () => allQuestions.filter((q) => q.source === 'inedita'),
    [allQuestions]
  );

  // Build up to 3 curated 60-question Original Simulations matching the exact 2026 FATEC blueprint!
  const curatedOriginals = useMemo(() => {
    const blueprint: Record<Subject, number> = {
      'Biologia': 5,
      'Matemática': 8,
      'Geografia': 5,
      'Química': 5,
      'Inglês': 5,
      'Física': 5,
      'História': 5,
      'Raciocínio Lógico': 5,
      'Português': 8,
      'Multidisciplinar': 9,
    };

    const bySubj: Record<Subject, Question[]> = {} as Record<Subject, Question[]>;
    for (const s of ALL_SUBJECTS) {
      bySubj[s] = originalQuestions.filter((q) => q.subject === s);
    }

    const sims: { id: string; title: string; subtitle: string; questions: Question[] }[] = [];
    const labels = [
      { id: 'sim-inedito-1', title: 'Simulado Inédito #1 — Padrão 2026/2027', subtitle: '60 questões inéditas no novo formato oficial agrupado por disciplina' },
      { id: 'sim-inedito-2', title: 'Simulado Inédito #2 — Alta Incidência FAT', subtitle: '60 questões inéditas calibradas nos temas mais recorrentes de 2024–2026' },
      { id: 'sim-inedito-3', title: 'Simulado Inédito #3 — Desafio Reta Final', subtitle: '60 questões inéditas com foco em pegadinhas, gráficos e multidisciplinar' },
    ];

    for (let idx = 0; idx < 3; idx++) {
      const qs: Question[] = [];
      const order: Subject[] = [
        'Biologia',
        'Matemática',
        'Geografia',
        'Química',
        'Inglês',
        'Física',
        'História',
        'Raciocínio Lógico',
        'Português',
      ];
      const multiPool = bySubj['Multidisciplinar'];
      let multiCursor = idx * 9;

      for (const s of order) {
        const needed = blueprint[s];
        const pool = bySubj[s];
        const start = idx * needed;
        for (let k = 0; k < needed; k++) {
          if (pool.length > 0) {
            qs.push(pool[(start + k) % pool.length]);
          }
        }
        // Append 1 Multidisciplinar after each block, just like 1SEM26/2SEM26!
        if (multiPool.length > 0) {
          qs.push(multiPool[multiCursor % multiPool.length]);
          multiCursor++;
        }
      }

      // Deduplicate by id in case pool is smaller than 3x
      const unique = Array.from(new Map(qs.map((q) => [q.id, q])).values());
      if (unique.length >= 20) {
        sims.push({ ...labels[idx], questions: unique });
      }
    }
    return sims;
  }, [originalQuestions]);

  const startOfficialExam = (exam: OfficialExam, studyFeedback: boolean) => {
    setSession({
      mode: 'oficial',
      studyFeedback,
      title: `${exam.title} (${exam.totalQuestions}q)`,
      examId: exam.id,
      questions: exam.questions,
      durationSecLimit: exam.durationMinutes * 60,
      elapsedSec: 0,
      paused: false,
      currentIndex: 0,
      answers: {},
      flagged: new Set(),
      finished: false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startCuratedOriginal = (
    sim: { id: string; title: string; questions: Question[] },
    studyFeedback: boolean
  ) => {
    setSession({
      mode: 'inedito',
      studyFeedback,
      title: sim.title,
      examId: sim.id,
      questions: sim.questions,
      durationSecLimit: 240 * 60,
      elapsedSec: 0,
      paused: false,
      currentIndex: 0,
      answers: {},
      flagged: new Set(),
      finished: false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const customCandidates = useMemo(() => {
    return allQuestions.filter((q) => {
      if (!genSubjects.includes(q.subject)) return false;
      if (genSource !== 'all' && q.source !== genSource) return false;
      if (genStatus === 'unseen' && state.attempts[q.id]) return false;
      if (genStatus === 'wrong' && !state.wrongBookIds.includes(q.id)) return false;
      return true;
    });
  }, [allQuestions, genSubjects, genSource, genStatus, state.attempts, state.wrongBookIds]);

  const startCustomSimulado = () => {
    if (customCandidates.length === 0) return;
    const picked = shuffle(customCandidates).slice(0, Math.min(genCount, customCandidates.length));
    setSession({
      mode: 'personalizado',
      studyFeedback: genStudyMode,
      title: `Simulado Personalizado (${picked.length} questões)`,
      questions: picked,
      durationSecLimit: Math.max(20, picked.length * 4) * 60,
      elapsedSec: 0,
      paused: false,
      currentIndex: 0,
      answers: {},
      flagged: new Set(),
      finished: false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const reopenHistoryRecord = (rec: SimuladoRecord) => {
    const qMap = new Map(allQuestions.map((q) => [q.id, q]));
    const qs = rec.questionIds.map((id) => qMap.get(id)).filter((q): q is Question => Boolean(q));
    if (qs.length === 0) return;
    setReviewFilter('all');
    setSession({
      mode: rec.mode,
      studyFeedback: false,
      title: rec.title,
      examId: rec.examId,
      questions: qs,
      durationSecLimit: rec.durationSec,
      elapsedSec: rec.durationSec,
      paused: true,
      currentIndex: 0,
      answers: rec.answers,
      flagged: new Set(),
      finished: true,
      resultRecord: rec,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finishSession = () => {
    if (!session) return;
    const scored = computeWeightedScore(session.questions, session.answers, peso2);
    const record: SimuladoRecord = {
      id: `sim-${Date.now()}`,
      mode: session.mode,
      title: session.title,
      examId: session.examId,
      date: Date.now(),
      totalQuestions: scored.total,
      correctCount: scored.rawCorrect,
      weightedScorePct: scored.weightedScorePct,
      rawScorePct: scored.rawScorePct,
      durationSec: session.elapsedSec,
      answers: session.answers,
      questionIds: session.questions.map((q) => q.id),
      bySubject: scored.bySubject,
    };

    const answeredResults = session.questions
      .filter((q) => Boolean(session.answers[q.id]))
      .map((q) => ({
        id: q.id,
        selected: session.answers[q.id],
        correct: session.answers[q.id] === q.correctAnswer,
      }));

    onSaveSimulado(record, answeredResults);
    setReviewFilter('all');
    setSession({ ...session, finished: true, paused: true, resultRecord: record });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ==================== ACTIVE EXAM RUNNER ====================
  if (session && !session.finished) {
    const currentQ = session.questions[session.currentIndex];
    const answeredCount = Object.keys(session.answers).length;
    const isFlagged = session.flagged.has(currentQ.id);

    const toggleFlag = () => {
      setSession((prev) => {
        if (!prev) return null;
        const next = new Set(prev.flagged);
        if (next.has(currentQ.id)) next.delete(currentQ.id);
        else next.add(currentQ.id);
        return { ...prev, flagged: next };
      });
    };

    const selectAnswer = (opt: OptionKey) => {
      setSession((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          answers: { ...prev.answers, [currentQ.id]: opt },
        };
      });
    };

    const remaining = Math.max(0, session.durationSecLimit - session.elapsedSec);

    return (
      <div className="space-y-4">
        {/* Sticky Control Bar */}
        <div className="sticky top-14 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur-xs lg:top-4 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
              {session.title}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Respondidas: <strong>{answeredCount}/{session.questions.length}</strong> ·{' '}
              {session.studyFeedback ? 'Modo Estudo Guiado' : 'Modo Prova Real'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 font-mono text-xs font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-100">
              <Clock className="h-3.5 w-3.5 text-rose-600" />
              <span>{formatTimer(remaining)}</span>
              <button
                type="button"
                onClick={() => setSession((s) => (s ? { ...s, paused: !s.paused } : null))}
                className="ml-1 rounded p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700"
                title={session.paused ? 'Retomar cronômetro' : 'Pausar cronômetro'}
              >
                {session.paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowMobileGrid((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold lg:hidden dark:border-slate-700"
            >
              <Grid className="h-3.5 w-3.5" />
              Cartão
            </button>

            <button
              type="button"
              onClick={() => {
                if (
                  answeredCount === session.questions.length ||
                  window.confirm(
                    `Você respondeu ${answeredCount} de ${session.questions.length} questões. Deseja finalizar e corrigir agora?`
                  )
                ) {
                  finishSession();
                }
              }}
              className="rounded-xl bg-rose-600 px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-rose-700"
            >
              Finalizar & Corrigir
            </button>
          </div>
        </div>

        {/* Main 2-col layout */}
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-9">
            <QuestionCard
              key={currentQ.id}
              question={currentQ}
              displayIndex={session.currentIndex + 1}
              peso2Subjects={peso2}
              selectedOption={session.answers[currentQ.id]}
              mode={session.studyFeedback ? 'study' : 'exam'}
              isBookmarked={state.bookmarkedIds.includes(currentQ.id)}
              onSelect={selectAnswer}
              onToggleBookmark={() => onToggleBookmark(currentQ.id)}
              onZoomImage={onZoomImage}
              extraActions={
                <button
                  type="button"
                  onClick={toggleFlag}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition ${
                    isFlagged
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{isFlagged ? 'Marcada' : 'Revisar'}</span>
                </button>
              }
            />

            {/* Prev / Next Footer */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={session.currentIndex === 0}
                onClick={() =>
                  setSession((s) => (s ? { ...s, currentIndex: s.currentIndex - 1 } : null))
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <ChevronLeft className="h-4 w-4" />
                Anterior
              </button>

              <span className="text-xs font-semibold text-slate-500">
                Questão {session.currentIndex + 1} de {session.questions.length}
              </span>

              {session.currentIndex < session.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setSession((s) => (s ? { ...s, currentIndex: s.currentIndex + 1 } : null))
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900"
                >
                  Próxima
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={finishSession}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Entregar Prova
                </button>
              )}
            </div>
          </div>

          {/* Side Answer Sheet (Folha de Respostas) */}
          <aside
            className={`${
              showMobileGrid
                ? 'fixed inset-x-4 bottom-4 top-20 z-40 overflow-y-auto shadow-2xl'
                : 'hidden lg:block'
            } rounded-2xl border border-slate-200 bg-white p-4 lg:sticky lg:top-24 lg:col-span-3 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto dark:border-slate-800 dark:bg-slate-900`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                Folha de Respostas
              </h3>
              {showMobileGrid && (
                <button
                  type="button"
                  onClick={() => setShowMobileGrid(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="mt-3 grid grid-cols-5 gap-1.5">
              {session.questions.map((q, idx) => {
                const ans = session.answers[q.id];
                const flg = session.flagged.has(q.id);
                const cur = idx === session.currentIndex;
                let cls =
                  'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';
                if (session.studyFeedback && ans) {
                  cls =
                    ans === q.correctAnswer
                      ? 'border-emerald-500 bg-emerald-600 text-white'
                      : 'border-rose-500 bg-rose-600 text-white';
                } else if (ans) {
                  cls = 'border-rose-600 bg-rose-600 text-white';
                }
                if (flg) cls += ' ring-2 ring-amber-400';
                if (cur) cls += ' ring-2 ring-slate-900 dark:ring-white font-extrabold';

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setSession((s) => (s ? { ...s, currentIndex: idx } : null));
                      setShowMobileGrid(false);
                    }}
                    className={`flex h-9 flex-col items-center justify-center rounded-lg border text-[11px] font-bold transition ${cls}`}
                  >
                    <span>{idx + 1}</span>
                    {ans && <span className="text-[9px] leading-none opacity-90">{ans}</span>}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-rose-600" /> Respondida ({answeredCount})
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded border-2 border-amber-400 bg-slate-100" /> Marcada p/ revisão ({session.flagged.size})
              </div>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Sair do simulado sem salvar?')) setSession(null);
                }}
                className="mt-2 w-full rounded-lg border border-slate-200 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Abandonar simulado
              </button>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // ==================== RESULTS & REVIEW SCREEN ====================
  if (session && session.finished && session.resultRecord) {
    const rec = session.resultRecord;
    const filteredQs = session.questions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => {
        const correct = session.answers[q.id] === q.correctAnswer;
        if (reviewFilter === 'wrong') return !correct;
        if (reviewFilter === 'correct') return correct;
        return true;
      });

    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                <Award className="h-3.5 w-3.5" />
                Simulado Corrigido
              </span>
              <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                {rec.title}
              </h1>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Tempo total: {formatTimer(rec.durationSec)} · Peso 2 aplicado em{' '}
                <strong>{peso2.join(' e ')}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSession(null)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Voltar aos Simulados
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-rose-50 p-4 dark:bg-rose-950/30">
              <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                Nota Ponderada (NPC)
              </p>
              <p className="mt-1 text-3xl font-extrabold text-rose-700 dark:text-rose-300">
                {rec.weightedScorePct.toFixed(1)}
              </p>
              <p className="text-[11px] text-rose-600/80 dark:text-rose-400">escala 0–100 oficial</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Acertos Brutos
              </p>
              <p className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
                {rec.correctCount}
                <span className="text-base font-normal text-slate-400">/{rec.totalQuestions}</span>
              </p>
              <p className="text-[11px] text-slate-500">{rec.rawScorePct.toFixed(1)}% de acertos</p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-950/30">
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                Nota Final c/ Redação 80
              </p>
              <p className="mt-1 text-3xl font-extrabold text-emerald-700 dark:text-emerald-300">
                {((8 * rec.weightedScorePct + 2 * 80) / 10).toFixed(1)}
              </p>
              <p className="text-[11px] text-emerald-600/80 dark:text-emerald-400">sem bônus EP/Afro</p>
            </div>
            <div className="rounded-xl bg-amber-50 p-4 dark:bg-amber-950/30">
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                Erros salvos p/ revisão
              </p>
              <p className="mt-1 text-3xl font-extrabold text-amber-800 dark:text-amber-300">
                {rec.totalQuestions - rec.correctCount}
              </p>
              <p className="text-[11px] text-amber-700/80 dark:text-amber-400">enviados ao Caderno de Erros</p>
            </div>
          </div>

          {/* Breakdown by subject */}
          <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {Object.entries(rec.bySubject).map(([subj, info]) => {
              const pct = info.total > 0 ? (info.correct / info.total) * 100 : 0;
              const isP2 = peso2.includes(subj as Subject);
              return (
                <div
                  key={subj}
                  className={`rounded-xl border p-3 ${
                    isP2
                      ? 'border-rose-300 bg-rose-50/40 dark:border-rose-800 dark:bg-rose-950/20'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-xs font-bold">
                    <span className="truncate">{subj}</span>
                    {isP2 && <span className="text-[10px] text-rose-600">×2</span>}
                  </div>
                  <p className="mt-1 text-sm font-extrabold">
                    {info.correct}/{info.total}{' '}
                    <span className="text-xs font-normal text-slate-500">({pct.toFixed(0)}%)</span>
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Filter pills */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Gabarito Comentado ({filteredQs.length} questões)
          </h2>
          <div className="flex gap-2">
            {[
              { id: 'all', label: `Todas (${session.questions.length})` },
              { id: 'wrong', label: `Errei / Branco (${rec.totalQuestions - rec.correctCount})` },
              { id: 'correct', label: `Acertei (${rec.correctCount})` },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setReviewFilter(f.id as 'all' | 'wrong' | 'correct')}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                  reviewFilter === f.id
                    ? 'bg-rose-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filteredQs.map(({ q, idx }) => (
            <QuestionCard
              key={q.id}
              question={q}
              displayIndex={idx + 1}
              peso2Subjects={peso2}
              selectedOption={session.answers[q.id]}
              mode="review"
              isBookmarked={state.bookmarkedIds.includes(q.id)}
              onSelect={() => {}}
              onToggleBookmark={() => onToggleBookmark(q.id)}
              onZoomImage={onZoomImage}
            />
          ))}
        </div>
      </div>
    );
  }

  // ==================== HUB SCREEN ====================
  return (
    <div className="space-y-8">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
          <FileCheck2 className="h-6 w-6 text-rose-600" />
          Central de Simulados FATEC
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Resolva as 5 provas oficiais completas, faça simulados inéditos no padrão 2026/2027 (60q) ou monte seu treino personalizado.
        </p>
      </header>

      {/* Section 1: 5 Official Past Exams */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            1. Provas Oficiais Completas da FATEC ({officialExams.length} provas · 292 questões reais)
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[...officialExams].reverse().map((exam) => {
            const isNewFormat = exam.totalQuestions === 60;
            const isHighlighted = initialExamId === exam.id;
            const prevBest = state.simuladoHistory
              .filter((h) => h.examId === exam.id)
              .sort((a, b) => b.weightedScorePct - a.weightedScorePct)[0];

            return (
              <div
                key={exam.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition dark:bg-slate-900 ${
                  isHighlighted
                    ? 'border-rose-500 ring-2 ring-rose-500/25'
                    : isNewFormat
                    ? 'border-rose-200 dark:border-rose-900/60'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-xs font-bold text-white dark:bg-slate-100 dark:text-slate-900">
                      {exam.shortTitle}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isNewFormat && (
                        <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                          Novo Formato 60q
                        </span>
                      )}
                      <span className="text-xs font-semibold text-slate-500">{exam.date}</span>
                    </div>
                  </div>
                  <h3 className="mt-3 text-base font-extrabold text-slate-900 dark:text-white">
                    {exam.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {exam.formatNote}
                  </p>
                  {prevBest && (
                    <p className="mt-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Melhor marca: {prevBest.correctCount}/{prevBest.totalQuestions} · NPC{' '}
                      {prevBest.weightedScorePct.toFixed(1)}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => startOfficialExam(exam, false)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Modo Prova
                  </button>
                  <button
                    type="button"
                    onClick={() => startOfficialExam(exam, true)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    Modo Estudo
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Curated Original 60q Simulados */}
      {curatedOriginals.length > 0 && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Sparkles className="h-5 w-5 text-purple-600" />
            2. Simulados Inéditos no Novo Formato Oficial (60 questões cada)
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {curatedOriginals.map((sim) => (
              <div
                key={sim.id}
                className="flex flex-col justify-between rounded-2xl border border-purple-200 bg-gradient-to-b from-purple-50/50 to-white p-5 shadow-xs dark:border-purple-900/50 dark:from-purple-950/20 dark:to-slate-900"
              >
                <div>
                  <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-800 dark:bg-purple-950/70 dark:text-purple-300">
                    100% Inédito · {sim.questions.length}q
                  </span>
                  <h3 className="mt-2.5 text-base font-extrabold text-slate-900 dark:text-white">
                    {sim.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{sim.subtitle}</p>
                </div>
                <div className="mt-4 flex gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => startCuratedOriginal(sim, false)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-purple-600 px-3 py-2 text-xs font-bold text-white hover:bg-purple-700"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Modo Prova
                  </button>
                  <button
                    type="button"
                    onClick={() => startCuratedOriginal(sim, true)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-purple-200 bg-white px-3 py-2 text-xs font-bold text-purple-700 hover:bg-purple-50 dark:border-purple-800 dark:bg-slate-900 dark:text-purple-300"
                  >
                    Modo Estudo
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section 3: Custom Smart Generator */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Sliders className="h-5 w-5 text-rose-600" />
              3. Gerador de Simulado Personalizado
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Treine exatamente o que precisa: só Peso 2, só erros, só inéditas ou blocos curtos de 10–20 questões.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setGenSubjects([...peso2])}
              className="rounded-lg bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800 hover:bg-rose-200 dark:bg-rose-950/60 dark:text-rose-300"
            >
              Só Peso 2 ({peso2.map((s) => SUBJECT_META[s].short).join('+')})
            </button>
            <button
              type="button"
              onClick={() => setGenSubjects(['Português', 'Matemática'])}
              className="rounded-lg bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-800 hover:bg-blue-200 dark:bg-blue-950/60 dark:text-blue-300"
            >
              Combo Port + Mat (16q)
            </button>
            <button
              type="button"
              onClick={() => setGenSubjects([...ALL_SUBJECTS])}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            >
              Todas
            </button>
          </div>
        </div>

        {/* Subject checkboxes */}
        <div className="mt-4 flex flex-wrap gap-2">
          {ALL_SUBJECTS.map((s) => {
            const active = genSubjects.includes(s);
            return (
              <button
                key={s}
                type="button"
                onClick={() =>
                  setGenSubjects((prev) =>
                    prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
                  )
                }
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-rose-600 bg-rose-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {s}
                {peso2.includes(s) ? ' ★' : ''}
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500">Origem</label>
            <select
              value={genSource}
              onChange={(e) => setGenSource(e.target.value as 'all' | 'oficial' | 'inedita')}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="all">Oficiais + Inéditas</option>
              <option value="oficial">Apenas Provas Oficiais</option>
              <option value="inedita">Apenas Inéditas</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500">Filtro</label>
            <select
              value={genStatus}
              onChange={(e) => setGenStatus(e.target.value as 'all' | 'unseen' | 'wrong')}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="all">Todas disponíveis</option>
              <option value="unseen">Apenas ainda não feitas</option>
              <option value="wrong">Apenas do Caderno de Erros</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500">Quantidade</label>
            <select
              value={genCount}
              onChange={(e) => setGenCount(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {[10, 15, 20, 30, 45, 60].map((n) => (
                <option key={n} value={n}>
                  {n} questões
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500">Correção</label>
            <select
              value={genStudyMode ? 'study' : 'exam'}
              onChange={(e) => setGenStudyMode(e.target.value === 'study')}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="exam">Só ao finalizar (Prova)</option>
              <option value="study">Imediata (Estudo)</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <p className="text-xs text-slate-500">
            <strong>{customCandidates.length}</strong> questões encontradas com esses filtros.
          </p>
          <button
            type="button"
            disabled={customCandidates.length === 0}
            onClick={startCustomSimulado}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-rose-700 disabled:opacity-40"
          >
            <Play className="h-4 w-4" />
            Iniciar Simulado ({Math.min(genCount, customCandidates.length)}q)
          </button>
        </div>
      </section>

      {/* Section 4: History */}
      {state.simuladoHistory.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <History className="h-5 w-5 text-slate-500" />
            Histórico de Simulados Concluídos
          </h2>
          <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {state.simuladoHistory.map((h) => (
              <div
                key={h.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{h.title}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(h.date).toLocaleString('pt-BR')} · Tempo {formatTimer(h.durationSec)}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-rose-600 dark:text-rose-400">
                      NPC {h.weightedScorePct.toFixed(1)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {h.correctCount}/{h.totalQuestions} ({h.rawScorePct.toFixed(0)}%)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => reopenHistoryRecord(h)}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    Revisar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
