import React, { useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Circle,
  Clock,
  ArrowUpRight,
  ShieldAlert,
  Backpack,
  Timer,
  Sparkles,
} from 'lucide-react';
import type { StudyPlanDay, Subject } from '../types';
import type { NavRoute } from './DashboardView';

interface PlanViewProps {
  planDays: StudyPlanDay[];
  completedTaskIds: string[];
  peso2Subjects: [Subject, Subject];
  onToggleTask: (taskId: string) => void;
  onNavigate: (route: NavRoute, payload?: { subject?: Subject; examId?: string }) => void;
}

const CAT_BADGE: Record<string, string> = {
  simulado: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
  teoria: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300',
  questoes: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  redacao: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300',
  revisao: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
};

export const PlanView: React.FC<PlanViewProps> = ({
  planDays,
  completedTaskIds,
  peso2Subjects,
  onToggleTask,
  onNavigate,
}) => {
  const [tab, setTab] = useState<'cronograma' | 'manual'>('cronograma');
  const [activeDay, setActiveDay] = useState(1);

  const totalTasks = planDays.reduce((acc, d) => acc + d.tasks.length, 0);
  const completedCount = completedTaskIds.length;
  const pct = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const selectedDay = planDays.find((d) => d.dayIndex === activeDay) ?? planDays[0];

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
            <CalendarCheck className="h-6 w-6 text-rose-600" />
            Plano Intensivo de Reta Final (Terça → Domingo)
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
            Roteiro otimizado para maximizar sua nota em 5 dias, priorizando{' '}
            <strong>{peso2Subjects.join(' + ')}</strong> (Peso 2), Português/Matemática (16q) e Redação.
          </p>
        </div>

        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => setTab('cronograma')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === 'cronograma'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Cronograma ({pct}%)
          </button>
          <button
            type="button"
            onClick={() => setTab('manual')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === 'manual'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Manual Dia da Prova
          </button>
        </div>
      </header>

      {tab === 'cronograma' && selectedDay && (
        <>
          {/* Progress bar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-600 dark:text-slate-300">
                Progresso da Reta Final: {completedCount} de {totalTasks} metas concluídas
              </span>
              <span className="text-rose-600 dark:text-rose-400">{pct}%</span>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-600 to-amber-500 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>

            {/* Day selector pills */}
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {planDays.map((day) => {
                const doneInDay = day.tasks.filter((t) => completedTaskIds.includes(t.id)).length;
                const allDone = doneInDay === day.tasks.length && day.tasks.length > 0;
                const active = day.dayIndex === activeDay;
                return (
                  <button
                    key={day.dayIndex}
                    type="button"
                    onClick={() => setActiveDay(day.dayIndex)}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      active
                        ? 'border-rose-600 bg-rose-50/80 ring-1 ring-rose-600/30 dark:border-rose-500 dark:bg-rose-950/35'
                        : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
                        Dia {day.dayIndex}
                      </span>
                      {allDone ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <span className="text-[10px] text-slate-400">
                          {doneInDay}/{day.tasks.length}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs font-bold text-slate-900 dark:text-white">
                      {day.dayLabel.split('—')[1]?.trim() || day.dayLabel}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Day Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <span className="text-xs font-bold tracking-wider text-rose-600 uppercase dark:text-rose-400">
                  {selectedDay.dayLabel}
                </span>
                <h2 className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white">
                  {selectedDay.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{selectedDay.goal}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <Clock className="h-3.5 w-3.5 text-rose-600" />
                Estimativa: {selectedDay.estimatedHours}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {selectedDay.tasks.map((task) => {
                const done = completedTaskIds.includes(task.id);
                return (
                  <div
                    key={task.id}
                    className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition sm:flex-row sm:items-center ${
                      done
                        ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/20'
                        : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleTask(task.id)}
                        className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-600"
                        aria-label={done ? 'Desmarcar meta' : 'Concluir meta'}
                      >
                        {done ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                        ) : (
                          <Circle className="h-5 w-5" />
                        )}
                      </button>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-sm font-bold ${
                              done
                                ? 'text-slate-500 line-through dark:text-slate-400'
                                : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {task.title}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              CAT_BADGE[task.category] || CAT_BADGE.revisao
                            }`}
                          >
                            {task.category}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            ~{task.durationMin} min
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {task.detail}
                        </p>
                      </div>
                    </div>

                    {task.targetRoute && (
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(task.targetRoute as NavRoute, { subject: task.subject })
                        }
                        className="inline-flex shrink-0 items-center gap-1 self-end rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-600 sm:self-center dark:bg-slate-800 dark:hover:bg-rose-600"
                      >
                        Ir agora
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {tab === 'manual' && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* 5-Hour Time Strategy */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Timer className="h-5 w-5 text-rose-600" />
              Estratégia das 5 Horas de Prova (13h00 às 18h00)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Você tem 300 minutos para 60 questões + Redação (~3,5 min por questão + 75 min Redação + 15 min gabarito).
            </p>
            <div className="mt-4 space-y-3 text-sm">
              {[
                {
                  time: '13h00 – 13h10',
                  title: '1. Leia primeiro o tema da Redação!',
                  desc: 'Antes de resolver a 1ª questão, vá à página da Redação e leia o tema + coletânea. Seu cérebro vai incubando ideias e repertórios enquanto você faz a objetiva!',
                },
                {
                  time: '13h10 – 14h20',
                  title: `2. Ataque suas matérias PESO 2 (${peso2Subjects.join(' + ')}) com mente fresca`,
                  desc: 'No novo formato de 60q, as disciplinas vêm em blocos agrupados! Resolva primeiro suas duas Peso 2 + Português/Matemática (8q cada) enquanto sua concentração está em 100%.',
                },
                {
                  time: '14h20 – 15h30',
                  title: '3. Rascunho + Redação Definitiva (com TÍTULO!)',
                  desc: 'Faça o projeto de texto (tese + 2 argumentos + conclusão), escreva o rascunho no final do caderno (24–28 linhas), revise ortografia/crase/concordância e passe a limpo SEM assinar a folha!',
                },
                {
                  time: '15h30 – 17h20',
                  title: '4. Restante da Prova Objetiva (técnica das 2 passadas)',
                  desc: '1ª passada: resolva tudo que sabe em até 2–3 min. Travou em uma conta longa? Circule o número e PULE! 2ª passada: volte apenas nas puladas com calma.',
                },
                {
                  time: '17h20 – 17h50',
                  title: '5. Preenchimento do Gabarito + Revisão Final',
                  desc: 'Transfira em blocos de 5 em 5 conferindo número da questão. NUNCA deixe questão em branco! Preencha as quadrículas com traço forte e cheio de caneta azul ou preta.',
                },
              ].map((step) => (
                <div
                  key={step.time}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <span className="font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
                    {step.time}
                  </span>
                  <p className="mt-0.5 font-bold text-slate-900 dark:text-white">{step.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            {/* Checklist o que levar */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <Backpack className="h-5 w-5 text-emerald-600" />
                Checklist Oficial — O que levar no Domingo
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                <li>✅ <strong>Documento oficial original com foto</strong> (RG, CNH, Passaporte ou CTPS física — confira se está legível e atual).</li>
                <li>✅ <strong>2 canetas esferográficas de tinta preta ou azul</strong> (corpo transparente, testadas no sábado!).</li>
                <li>✅ <strong>Lápis preto e borracha</strong> (apenas para rascunho; gabarito e redação são SEMPRE à caneta!).</li>
                <li>✅ <strong>Água em garrafa transparente sem rótulo</strong> + lanche leve (chocolate meio amargo, castanhas, barra de cereal).</li>
                <li>✅ <strong>Chegue até 12h15</strong> — os portões fecham pontualmente às <strong>13h00</strong> sem tolerância!</li>
                <li>✅ <strong>Permanência mínima:</strong> só é permitido sair (e levar o caderno) a partir das <strong>15h30</strong> (2h30 de prova).</li>
              </ul>
            </div>

            {/* Official Disqualification Rules */}
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5 dark:border-rose-900/60 dark:bg-rose-950/25">
              <h2 className="flex items-center gap-2 text-base font-bold text-rose-800 dark:text-rose-300">
                <ShieldAlert className="h-5 w-5" />
                Atenção Máxima: O que ELIMINA ou ZERA (Regras da Capa Oficial)
              </h2>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-rose-950 dark:text-rose-100">
                <li>🚫 <strong>NÃO assine a Folha de Redação!</strong> Ela já vem personalizada com seus dados — assinar ou se identificar na Folha de Redação gera desclassificação!</li>
                <li>✍️ <strong>ASSINE a Folha de Respostas Definitiva</strong> e a lista de presença — esquecer de assinar a folha objetiva também elimina!</li>
                <li>🚫 <strong>Celular / Smartwatch:</strong> desligue COMPLETAMENTE (inclusive alarmes e vibração!) antes de entrar na sala e só ligue após sair do prédio.</li>
                <li>🚫 <strong>Proibidos na carteira:</strong> régua, esquadro, calculadora, boné, chapéu, gorro, óculos escuros e corretivo.</li>
                <li>🚫 <strong>Zerar qualquer parte</strong> (Objetiva OU Redação) desclassifica automaticamente — sempre entregue a Redação com título, em prosa e dentro do tema!</li>
              </ul>
            </div>

            {/* Smart Guessing Strategy */}
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 dark:border-amber-900/50 dark:bg-amber-950/25">
              <h2 className="flex items-center gap-2 text-base font-bold text-amber-900 dark:text-amber-300">
                <Sparkles className="h-5 w-5" />
                Técnica de Chute Inteligente (FATEC não desconta erro!)
              </h2>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-amber-950 dark:text-amber-100">
                <li>1. Como só contam os acertos, <strong>NUNCA deixe nada em branco</strong>.</li>
                <li>2. Elimine primeiro extremos absolutos (<em>"sempre", "nunca", "unicamente", "todos os casos"</em>) em questões de Humanas/Português/Biologia — raramente são gabarito na FAT.</li>
                <li>3. Em Matemática/Física, estime ordem de grandeza e unidade de medida antes de chutar — muitas vezes 3 alternativas são fisicamente impossíveis!</li>
                <li>4. Se faltar 3 minutos e sobrarem questões sem ler, conte qual letra (A–E) você marcou menos no gabarito e chute consistentemente nessa letra (distribuição da FATEC costuma ser balanceada entre A–E).</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
