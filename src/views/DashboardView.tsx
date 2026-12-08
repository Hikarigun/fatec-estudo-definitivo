import React, { useMemo, useState } from 'react';
import {
  Flame,
  Target,
  Clock,
  TrendingUp,
  AlertCircle,
  BookOpen,
  FileCheck2,
  Layers,
  PenTool,
  ArrowRight,
  BarChart3,
  Award,
  Sparkles,
  CheckCircle2,
  Sliders,
} from 'lucide-react';
import {
  ALL_SUBJECTS,
  type OfficialExam,
  type Question,
  type Subject,
  type UserState,
} from '../types';
import { FATEC_COURSES, SUBJECT_META, getPeso2Subjects } from '../data/courses';

export type NavRoute =
  | 'dashboard'
  | 'plano'
  | 'simulados'
  | 'questoes'
  | 'apostila'
  | 'redacao'
  | 'flashcards'
  | 'erros'
  | 'formulas';

interface DashboardViewProps {
  state: UserState;
  officialExams: OfficialExam[];
  allQuestions: Question[];
  totalFlashcards: number;
  totalPlanTasks: number;
  totalGuideSections: number;
  onNavigate: (route: NavRoute, payload?: { subject?: Subject; examId?: string }) => void;
  onOpenCourseModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  officialExams,
  allQuestions,
  totalFlashcards,
  totalPlanTasks,
  totalGuideSections,
  onNavigate,
  onOpenCourseModal,
}) => {
  const [xraySubject, setXraySubject] = useState<Subject>('Matemática');

  const peso2 = getPeso2Subjects(state.selectedCourseId, state.customPeso2);
  const currentCourse =
    FATEC_COURSES.find((c) => c.id === state.selectedCourseId) ?? FATEC_COURSES[0];

  // Countdown to Sunday Dec 13, 2026 13:00 BRT
  const countdown = useMemo(() => {
    const examDate = new Date('2026-12-13T13:00:00-03:00').getTime();
    const diff = examDate - Date.now();
    if (diff <= 0) return { days: 0, hours: 0, passed: true };
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    return { days, hours, passed: false };
  }, []);

  const stats = useMemo(() => {
    const attempts = Object.values(state.attempts);
    const totalAnswered = attempts.length;
    const totalCorrect = attempts.filter((a) => a.correct).length;
    const accuracy = totalAnswered > 0 ? (totalCorrect / totalAnswered) * 100 : 0;

    const bySubject = {} as Record<
      Subject,
      { total: number; answered: number; correct: number; accuracy: number; urgency: number }
    >;
    for (const s of ALL_SUBJECTS) {
      const qs = allQuestions.filter((q) => q.subject === s);
      let answered = 0;
      let correct = 0;
      for (const q of qs) {
        const att = state.attempts[q.id];
        if (att) {
          answered++;
          if (att.correct) correct++;
        }
      }
      const acc = answered > 0 ? (correct / answered) * 100 : -1;
      const weight = peso2.includes(s) ? 2 : 1;
      const examCount = SUBJECT_META[s].newFormatCount;
      // Higher urgency for Peso 2, high question count, and low/untested accuracy
      const weaknessFactor = acc < 0 ? 0.65 : (100 - acc) / 100;
      const urgency = weight * examCount * (0.35 + weaknessFactor);
      bySubject[s] = { total: qs.length, answered, correct, accuracy: acc, urgency };
    }

    const prioritySubjects = [...ALL_SUBJECTS]
      .sort((a, b) => bySubject[b].urgency - bySubject[a].urgency)
      .slice(0, 4);

    const avgNpc =
      state.simuladoHistory.length > 0
        ? state.simuladoHistory.reduce((acc, s) => acc + s.weightedScorePct, 0) /
          state.simuladoHistory.length
        : null;

    const now = Date.now();
    const dueFlashcards =
      totalFlashcards -
      Object.values(state.flashcards).filter((f) => f.nextReview > now).length;

    return {
      totalAnswered,
      totalCorrect,
      accuracy,
      bySubject,
      prioritySubjects,
      avgNpc,
      dueFlashcards: Math.max(0, dueFlashcards),
    };
  }, [state, allQuestions, peso2, totalFlashcards]);

  // Real data-driven Raio-X across the 5 official exams
  const xrayData = useMemo(() => {
    const officialQs = officialExams.flatMap((e) => e.questions);
    const subjQs = officialQs.filter((q) => q.subject === xraySubject);
    const topicMap = new Map<string, number>();
    for (const q of subjQs) {
      const t = q.topic || 'Geral';
      topicMap.set(t, (topicMap.get(t) || 0) + 1);
    }
    const topics = Array.from(topicMap.entries())
      .map(([topic, count]) => ({ topic, count, pct: (count / Math.max(1, subjQs.length)) * 100 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    return {
      totalOfficial: officialQs.length,
      subjectCount: subjQs.length,
      topics,
    };
  }, [officialExams, xraySubject]);

  const officialCount = useMemo(
    () => allQuestions.filter((q) => q.source === 'oficial').length,
    [allQuestions]
  );
  const originalCount = allQuestions.length - officialCount;

  const planPct = totalPlanTasks > 0 ? Math.round((state.completedPlanTasks.length / totalPlanTasks) * 100) : 0;
  const guidePct = totalGuideSections > 0 ? Math.round((state.readGuideSections.length / totalGuideSections) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-rose-700 via-rose-800 to-slate-900 p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-amber-400/15 blur-2xl" />

        <div className="relative flex flex-col justify-between gap-6 xl:flex-row xl:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>
                {officialExams.length} Provas Oficiais ({officialCount} questões reais) +{' '}
                {originalCount} Inéditas + 10 Disciplinas
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Reta Final FATEC — Tudo que você precisa para gabaritar no domingo
            </h1>
            <p className="mt-2 text-sm text-rose-100/90 sm:text-base">
              Curso ativo: <strong className="text-white">{currentCourse.name}</strong> · Peso 2 em{' '}
              <span className="rounded bg-white/20 px-1.5 py-0.5 font-semibold text-white">
                {peso2[0]}
              </span>{' '}
              e{' '}
              <span className="rounded bg-white/20 px-1.5 py-0.5 font-semibold text-white">
                {peso2[1]}
              </span>
              .
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('simulados', { examId: '2sem26' })}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-rose-800 shadow-sm transition hover:bg-rose-50"
              >
                <FileCheck2 className="h-4 w-4" />
                Simulado 2SEM26 (60q)
              </button>
              <button
                type="button"
                onClick={() => onNavigate('plano')}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600/80 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-rose-600"
              >
                <Target className="h-4 w-4" />
                Plano 5 Dias ({planPct}%)
              </button>
              <button
                type="button"
                onClick={onOpenCourseModal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900/40 px-3.5 py-2.5 text-xs font-semibold text-rose-100 ring-1 ring-white/20 transition hover:bg-slate-900/60"
              >
                <Sliders className="h-3.5 w-3.5" />
                Alterar Curso / Simular Nota
              </button>
            </div>
          </div>

          {/* Countdown card */}
          <div className="shrink-0 rounded-2xl border border-white/15 bg-slate-950/35 p-4 backdrop-blur-xs sm:min-w-[220px]">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-rose-200 uppercase">
              <Clock className="h-4 w-4 text-amber-300" />
              Prova: Domingo 13/12 · 13h
            </div>
            {countdown.passed ? (
              <p className="mt-2 text-lg font-extrabold text-amber-300">É dia de prova! Boa sorte!</p>
            ) : (
              <div className="mt-2 flex items-baseline gap-3">
                <div>
                  <span className="text-3xl font-extrabold text-white">{countdown.days}</span>
                  <span className="ml-1 text-xs text-rose-200">dias</span>
                </div>
                <div>
                  <span className="text-3xl font-extrabold text-amber-300">{countdown.hours}</span>
                  <span className="ml-1 text-xs text-rose-200">horas</span>
                </div>
              </div>
            )}
            <p className="mt-2 text-[11px] text-rose-100/80">
              Novo formato vigente: 60 questões (8 Port + 8 Mat + 9 Multi + 35 demais) + Redação · 5h
            </p>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Questões Feitas
            </span>
            <CheckCircle2 className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {stats.totalAnswered}
            <span className="text-sm font-normal text-slate-400"> / {allQuestions.length}</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Aproveitamento:{' '}
            <strong className="text-slate-800 dark:text-slate-200">
              {stats.totalAnswered > 0 ? `${stats.accuracy.toFixed(0)}%` : '—'}
            </strong>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Média NPC (Peso 2)
            </span>
            <Award className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {stats.avgNpc !== null ? `${stats.avgNpc.toFixed(1)}` : '—'}
            <span className="text-sm font-normal text-slate-400"> / 100</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {state.simuladoHistory.length} simulado(s) concluído(s)
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('erros')}
          className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:border-rose-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-rose-700"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Caderno de Erros
            </span>
            <AlertCircle className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {state.wrongBookIds.length}
          </p>
          <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
            {state.wrongBookIds.length > 0 ? 'Clique para revisar →' : 'Nenhum erro pendente!'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('flashcards')}
          className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:border-violet-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-violet-700"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Flashcards & Apostila
            </span>
            <Flame className="h-4 w-4 text-orange-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {stats.dueFlashcards}
            <span className="text-xs font-normal text-slate-400"> p/ revisar</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Apostila: <strong>{guidePct}%</strong> lida · {state.dailyStreak.count || 1}d streak
          </p>
        </button>
      </section>

      {/* Main 2-column grid: Smart Priority + Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Priority Subjects Radar */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <TrendingUp className="h-5 w-5 text-rose-600" />
                Onde Focar Agora (Prioridade Inteligente)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Calculado pelo Peso 2 do seu curso + número de questões no formato 60q + sua taxa de acerto.
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {stats.prioritySubjects.map((subj, idx) => {
              const info = stats.bySubject[subj];
              const meta = SUBJECT_META[subj];
              const isP2 = peso2.includes(subj);
              return (
                <div
                  key={subj}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white dark:bg-slate-100 dark:text-slate-900">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {subj}
                      </span>
                      {isP2 && (
                        <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          PESO 2
                        </span>
                      )}
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {meta.newFormatCount}q na prova
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${info.accuracy >= 0 ? Math.max(4, info.accuracy) : 0}%`,
                            backgroundColor: meta.color,
                          }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {info.answered > 0
                          ? `${info.accuracy.toFixed(0)}% (${info.correct}/${info.answered})`
                          : 'Ainda não praticada'}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('apostila', { subject: subj })}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Teoria
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('questoes', { subject: subj })}
                      className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                    >
                      Praticar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* All 10 subjects compact performance strip */}
          <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <p className="mb-2.5 text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
              Mapa Geral das 10 Disciplinas
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {ALL_SUBJECTS.map((s) => {
                const info = stats.bySubject[s];
                const isP2 = peso2.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onNavigate('questoes', { subject: s })}
                    className={`rounded-xl border p-2.5 text-left transition hover:border-rose-400 ${
                      isP2
                        ? 'border-rose-200 bg-rose-50/40 dark:border-rose-900/60 dark:bg-rose-950/20'
                        : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                        {SUBJECT_META[s].short}
                      </span>
                      {isP2 && (
                        <span className="text-[9px] font-extrabold text-rose-600 dark:text-rose-400">
                          ×2
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
                      {info.answered > 0 ? `${info.accuracy.toFixed(0)}%` : '—'}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      {info.answered}/{info.total}q
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Quick Launch Hub */}
        <section className="flex flex-col gap-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Atalhos de Estudo Rápido
            </h2>
            <div className="mt-3 grid gap-2.5">
              {[
                {
                  title: 'Apostila Definitiva (10 Matérias)',
                  desc: `${totalGuideSections} capítulos com fórmulas, exemplos e pegadinhas da FAT`,
                  icon: BookOpen,
                  color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/50 dark:text-blue-400',
                  route: 'apostila' as NavRoute,
                },
                {
                  title: 'Estúdio de Redação FATEC',
                  desc: '5 temas oficiais + 5 inéditos, editor com contador de linhas e modelos 95+',
                  icon: PenTool,
                  color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/50 dark:text-rose-400',
                  route: 'redacao' as NavRoute,
                },
                {
                  title: 'Flashcards SRS (Repetição Espaçada)',
                  desc: `${totalFlashcards} cartões de fórmulas, conectivos, biologia, inglês e lógica`,
                  icon: Layers,
                  color: 'text-violet-600 bg-violet-50 dark:bg-violet-950/50 dark:text-violet-400',
                  route: 'flashcards' as NavRoute,
                },
                {
                  title: 'Folha de Fórmulas & Bolso',
                  desc: 'Resumo cirúrgico para revisar no sábado à noite e domingo cedo',
                  icon: Sparkles,
                  color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-400',
                  route: 'formulas' as NavRoute,
                },
              ].map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  className="group flex items-center gap-3.5 rounded-xl border border-slate-200/80 p-3 text-left transition hover:border-rose-300 hover:bg-slate-50 dark:border-slate-800 dark:hover:border-rose-800 dark:hover:bg-slate-800/50"
                >
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.color}`}>
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-rose-600" />
                </button>
              ))}
            </div>
          </div>

          {/* Real 5 Official Essay Themes Alert */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/50 dark:bg-amber-950/25">
            <p className="text-xs font-bold tracking-wider text-amber-800 uppercase dark:text-amber-300">
              Temas Reais das Últimas 5 Redações FATEC
            </p>
            <ul className="mt-2 space-y-1.5 text-xs text-amber-950 dark:text-amber-100">
              {officialExams.map((ex) => (
                <li key={ex.id} className="flex items-start gap-2">
                  <span className="shrink-0 rounded bg-amber-200/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-900 dark:bg-amber-900/70 dark:text-amber-200">
                    {ex.shortTitle}
                  </span>
                  <span className="line-clamp-2">{ex.essay.theme}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Real Data-Driven Raio-X of the 5 Official FATEC Exams */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <BarChart3 className="h-5 w-5 text-rose-600" />
              Raio-X Estatístico Real das 5 Provas Oficiais (2024–2026)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Análise gerada diretamente das {xrayData.totalOfficial} questões reais extraídas dos PDFs oficiais da Fundação FAT.
            </p>
          </div>
          <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Evolução: <strong>54q</strong> (2024) → <strong>64q</strong> (2SEM25) →{' '}
            <strong className="text-rose-600 dark:text-rose-400">60q (2026 — Atual)</strong>
          </div>
        </div>

        {/* Subject filter tabs */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {ALL_SUBJECTS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setXraySubject(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                xraySubject === s
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-6 md:grid-cols-12">
          <div className="space-y-3 md:col-span-8">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                Assuntos mais cobrados em <strong className="text-slate-800 dark:text-slate-200">{xraySubject}</strong> ({xrayData.subjectCount} questões reais nas 5 provas)
              </span>
              <span>Peso atual: {SUBJECT_META[xraySubject].newFormatCount}q / prova</span>
            </div>
            {xrayData.topics.map((item) => (
              <div key={item.topic} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {item.topic}
                  </span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {item.count}q ({item.pct.toFixed(0)}%)
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(8, item.pct)}%`,
                      backgroundColor: SUBJECT_META[xraySubject].color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 md:col-span-4 dark:border-slate-800 dark:bg-slate-800/40">
            <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              Padrão de Ouro do Novo Formato (60q)
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-300">
              <li>
                • <strong>Português (8q) + Matemática (8q)</strong> = <strong>26,7%</strong> da prova antes mesmo do Peso 2!
              </li>
              <li>
                • <strong>Multidisciplinar (9q)</strong> = <strong>15%</strong> da prova (agora 1 questão ao final de cada bloco de disciplina).
              </li>
              <li>
                • <strong>Demais 7 matérias</strong> = <strong>5 questões</strong> cada (35 questões no total).
              </li>
              <li>
                • <strong>Questões agrupadas por matéria</strong> desde 1SEM26: muito mais fácil gerenciar ritmo e começar pelas suas Peso 2!
              </li>
              <li>
                • <strong>Redação vale 20% da Nota Final</strong> e exige <strong>TÍTULO obrigatório</strong> (zerar a redação elimina o candidato!).
              </li>
            </ul>
            <button
              type="button"
              onClick={() => onNavigate('questoes', { subject: xraySubject })}
              className="mt-4 w-full rounded-xl bg-slate-900 py-2 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
            >
              Resolver todas de {xraySubject} →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
