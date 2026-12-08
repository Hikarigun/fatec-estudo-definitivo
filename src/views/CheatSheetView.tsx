import React, { useMemo, useState } from 'react';
import { Sparkles, Search, Eye, EyeOff, Printer } from 'lucide-react';
import { ALL_SUBJECTS, type CheatSheetGroup, type Subject } from '../types';
import { SUBJECT_META } from '../data/courses';
import { MathMarkdown } from '../components/MathMarkdown';

interface CheatSheetViewProps {
  groups: CheatSheetGroup[];
  peso2Subjects: [Subject, Subject];
}

export const CheatSheetView: React.FC<CheatSheetViewProps> = ({
  groups,
  peso2Subjects,
}) => {
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState<Subject | 'all'>('all');
  const [recallMode, setRecallMode] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return groups
      .filter((g) => subject === 'all' || g.subject === subject)
      .map((g) => ({
        ...g,
        items: q
          ? g.items.filter(
              (it) =>
                it.label.toLowerCase().includes(q) ||
                it.formula.toLowerCase().includes(q) ||
                it.whenToUse.toLowerCase().includes(q) ||
                g.title.toLowerCase().includes(q)
            )
          : g.items,
      }))
      .filter((g) => g.items.length > 0);
  }, [groups, query, subject]);

  const toggleReveal = (key: string) => {
    setRevealedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <Sparkles className="h-6 w-6 text-amber-500" />
            Folha de Fórmulas & Macetes de Bolso
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Resumo cirúrgico das 10 matérias para revisar no sábado à noite e no domingo de manhã. Ative o Modo Memória Ativa para testar a memorização!
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setRecallMode((v) => !v);
              setRevealedKeys(new Set());
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              recallMode
                ? 'bg-rose-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            {recallMode ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            {recallMode ? 'Modo Memória Ativa ON' : 'Modo Memória Ativa'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 sm:inline-flex dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Printer className="h-4 w-4" />
            Imprimir
          </button>
        </div>
      </header>

      {/* Search + subject pills */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar fórmula ou regra (ex: Pitágoras, Ohm, crase, De Morgan, pH, escala, conectivo)..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-rose-500 dark:border-slate-800 dark:bg-slate-900"
          />
        </div>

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
            Todas
          </button>
          {ALL_SUBJECTS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSubject(s)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                subject === s
                  ? 'bg-rose-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300'
              }`}
            >
              {s}
              {peso2Subjects.includes(s) ? ' ★' : ''}
            </button>
          ))}
        </div>
      </div>

      {/* Groups */}
      <div className="grid gap-5 lg:grid-cols-2">
        {filtered.map((group) => {
          const meta = SUBJECT_META[group.subject];
          return (
            <section
              key={group.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {group.title}
                </h2>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.bgLight} ${meta.bgDark} ${meta.textColor} ${meta.borderColor}`}
                >
                  {group.subject}
                </span>
              </div>

              <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                {group.items.map((item, idx) => {
                  const key = `${group.id}-${idx}`;
                  const hidden = recallMode && !revealedKeys.has(key);
                  return (
                    <div
                      key={key}
                      onClick={() => recallMode && toggleReveal(key)}
                      className={`py-3 ${recallMode ? 'cursor-pointer' : ''}`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          <MathMarkdown content={item.label} inline />
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          <MathMarkdown content={item.whenToUse} inline />
                        </span>
                      </div>
                      <div
                        className={`mt-1.5 rounded-xl px-3 py-2 text-sm transition ${
                          hidden
                            ? 'select-none bg-slate-200 text-transparent blur-xs dark:bg-slate-800'
                            : 'bg-slate-50 text-slate-900 dark:bg-slate-800/60 dark:text-slate-100'
                        }`}
                      >
                        <MathMarkdown content={item.formula} inline />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
