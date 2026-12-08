import React, { useMemo, useState, useEffect } from 'react';
import { Search, Filter, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  ALL_SUBJECTS,
  type Difficulty,
  type OfficialExam,
  type OptionKey,
  type Question,
  type Subject,
  type UserState,
} from '../types';
import { getPeso2Subjects } from '../data/courses';
import { QuestionCard } from '../components/QuestionCard';

interface QuestionBankViewProps {
  allQuestions: Question[];
  officialExams: OfficialExam[];
  state: UserState;
  initialSubject?: Subject;
  onRecordAttempt: (questionId: string, selected: OptionKey, correct: boolean) => void;
  onToggleBookmark: (questionId: string) => void;
  onZoomImage: (src: string, alt: string, caption?: string) => void;
}

const PAGE_SIZE = 10;

export const QuestionBankView: React.FC<QuestionBankViewProps> = ({
  allQuestions,
  officialExams,
  state,
  initialSubject,
  onRecordAttempt,
  onToggleBookmark,
  onZoomImage,
}) => {
  const peso2 = getPeso2Subjects(state.selectedCourseId, state.customPeso2);

  const [query, setQuery] = useState('');
  const [source, setSource] = useState<'all' | 'oficial' | 'inedita'>('all');
  const [examId, setExamId] = useState<string>('all');
  const [subject, setSubject] = useState<Subject | 'all'>(initialSubject ?? 'all');
  const [topic, setTopic] = useState<string>('all');
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all');
  const [status, setStatus] = useState<'all' | 'unseen' | 'wrong' | 'correct' | 'bookmarked'>('all');
  const [page, setPage] = useState(1);
  // Session-local answers so student can retry questions in the bank cleanly
  const [localSelections, setLocalSelections] = useState<Record<string, OptionKey>>({});

  useEffect(() => {
    if (initialSubject) {
      setSubject(initialSubject);
      setTopic('all');
      setPage(1);
    }
  }, [initialSubject]);

  const availableTopics = useMemo(() => {
    const set = new Set<string>();
    for (const q of allQuestions) {
      if (subject === 'all' || q.subject === subject) {
        if (q.topic) set.add(q.topic);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [allQuestions, subject]);

  const filtered = useMemo(() => {
    const qLower = query.trim().toLowerCase();
    return allQuestions.filter((q) => {
      if (source !== 'all' && q.source !== source) return false;
      if (examId !== 'all' && q.examId !== examId) return false;
      if (subject !== 'all' && q.subject !== subject) return false;
      if (topic !== 'all' && q.topic !== topic) return false;
      if (difficulty !== 'all' && q.difficulty !== difficulty) return false;
      const att = state.attempts[q.id];
      if (status === 'unseen' && att) return false;
      if (status === 'wrong' && (!att || att.correct)) return false;
      if (status === 'correct' && (!att || !att.correct)) return false;
      if (status === 'bookmarked' && !state.bookmarkedIds.includes(q.id)) return false;
      if (qLower) {
        const hay = `${q.statement} ${q.topic} ${q.subtopic || ''} ${q.sharedContext?.body || ''} ${Object.values(
          q.options
        ).join(' ')}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [allQuestions, query, source, examId, subject, topic, difficulty, status, state.attempts, state.bookmarkedIds]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const resetFilters = () => {
    setQuery('');
    setSource('all');
    setExamId('all');
    setSubject('all');
    setTopic('all');
    setDifficulty('all');
    setStatus('all');
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Banco Completo de Questões
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Todas as questões das 5 provas oficiais + centenas de questões inéditas calibradas, com resolução comentada.
          </p>
        </div>
        <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          {filtered.length} de {allQuestions.length} questões
        </span>
      </header>

      {/* Filter Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Buscar por palavra-chave, assunto, fórmula, autor..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-rose-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:focus:bg-slate-900"
            />
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Limpar filtros
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <select
            value={source}
            onChange={(e) => {
              setSource(e.target.value as 'all' | 'oficial' | 'inedita');
              if (e.target.value === 'inedita') setExamId('all');
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="all">Origem: Todas</option>
            <option value="oficial">Só Oficiais (5 provas)</option>
            <option value="inedita">Só Inéditas</option>
          </select>

          <select
            value={examId}
            onChange={(e) => {
              setExamId(e.target.value);
              if (e.target.value !== 'all') setSource('oficial');
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="all">Prova: Todas</option>
            {[...officialExams].reverse().map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.shortTitle} ({ex.totalQuestions}q)
              </option>
            ))}
          </select>

          <select
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value as Subject | 'all');
              setTopic('all');
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="all">Disciplina: Todas</option>
            {ALL_SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s} {peso2.includes(s) ? '★ Peso 2' : ''}
              </option>
            ))}
          </select>

          <select
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="all">Assunto: Todos</option>
            {availableTopics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => {
              setDifficulty(e.target.value as Difficulty | 'all');
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="all">Nível: Todos</option>
            <option value="facil">Fácil</option>
            <option value="media">Média</option>
            <option value="dificil">Difícil</option>
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as 'all' | 'unseen' | 'wrong' | 'correct' | 'bookmarked');
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="all">Status: Todos</option>
            <option value="unseen">Não respondidas</option>
            <option value="wrong">Erradas</option>
            <option value="correct">Acertadas</option>
            <option value="bookmarked">Favoritas ★</option>
          </select>
        </div>
      </section>

      {/* Questions List */}
      {pageItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
          <Filter className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 font-bold text-slate-700 dark:text-slate-200">
            Nenhuma questão encontrada com esses filtros
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white"
          >
            Mostrar todas
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {pageItems.map((q, idx) => {
            const selected = localSelections[q.id];
            const prevAtt = state.attempts[q.id];
            return (
              <QuestionCard
                key={q.id}
                question={q}
                displayIndex={(safePage - 1) * PAGE_SIZE + idx + 1}
                peso2Subjects={peso2}
                selectedOption={selected}
                mode="study"
                isBookmarked={state.bookmarkedIds.includes(q.id)}
                onSelect={(opt) => {
                  setLocalSelections((prev) => ({ ...prev, [q.id]: opt }));
                  onRecordAttempt(q.id, opt, opt === q.correctAnswer);
                }}
                onToggleBookmark={() => onToggleBookmark(q.id)}
                onZoomImage={onZoomImage}
                extraActions={
                  selected ? (
                    <button
                      type="button"
                      onClick={() =>
                        setLocalSelections((prev) => {
                          const next = { ...prev };
                          delete next[q.id];
                          return next;
                        })
                      }
                      className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    >
                      Refazer
                    </button>
                  ) : prevAtt ? (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        prevAtt.correct
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}
                    >
                      {prevAtt.correct ? 'Já acertou' : 'Já errou'}
                    </span>
                  ) : null
                }
              />
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold disabled:opacity-40 dark:border-slate-700"
          >
            <ChevronLeft className="h-4 w-4" />
            Anterior
          </button>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Página {safePage} de {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => {
              setPage((p) => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold disabled:opacity-40 dark:border-slate-700"
          >
            Próxima
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};
