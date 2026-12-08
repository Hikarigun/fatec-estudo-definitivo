import React, { useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  XCircle,
  Lightbulb,
  BookOpen,
  Scissors,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { OptionKey, Question, Subject } from '../types';
import { OPTION_KEYS } from '../types';
import { SUBJECT_META } from '../data/courses';
import { MathMarkdown } from './MathMarkdown';
import { ZoomableExamImage } from './ImageLightbox';

interface QuestionCardProps {
  question: Question;
  displayIndex?: number;
  peso2Subjects: [Subject, Subject];
  selectedOption?: OptionKey;
  mode: 'study' | 'exam' | 'review';
  isBookmarked?: boolean;
  onSelect: (option: OptionKey) => void;
  onToggleBookmark?: () => void;
  onZoomImage: (src: string, alt: string, caption?: string) => void;
  extraActions?: React.ReactNode;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  displayIndex,
  peso2Subjects,
  selectedOption,
  mode,
  isBookmarked = false,
  onSelect,
  onToggleBookmark,
  onZoomImage,
  extraActions,
}) => {
  const [eliminated, setEliminated] = useState<Set<OptionKey>>(new Set());
  const [showExplanation, setShowExplanation] = useState(mode === 'review');
  const [contextCollapsed, setContextCollapsed] = useState(false);

  const meta = SUBJECT_META[question.subject];
  const isPeso2 = peso2Subjects.includes(question.subject);
  const revealed = mode === 'review' || (mode === 'study' && !!selectedOption);
  const isCorrect = selectedOption === question.correctAnswer;

  const toggleEliminate = (e: React.MouseEvent, opt: OptionKey) => {
    e.stopPropagation();
    setEliminated((prev) => {
      const next = new Set(prev);
      if (next.has(opt)) next.delete(opt);
      else next.add(opt);
      return next;
    });
  };

  const diffBadge =
    question.difficulty === 'facil'
      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
      : question.difficulty === 'media'
      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
      : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300';

  const diffLabel =
    question.difficulty === 'facil'
      ? 'Fácil'
      : question.difficulty === 'media'
      ? 'Média'
      : 'Difícil';

  return (
    <article className="rounded-2xl border border-slate-200 bg-white shadow-sm transition dark:border-slate-800 dark:bg-slate-900">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 sm:px-6 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          {displayIndex !== undefined && (
            <span className="flex h-7 min-w-[2rem] items-center justify-center rounded-lg bg-slate-900 px-2 text-xs font-bold text-white dark:bg-slate-100 dark:text-slate-900">
              #{displayIndex}
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.bgLight} ${meta.bgDark} ${meta.textColor} ${meta.borderColor}`}
          >
            {question.subject}
          </span>
          {isPeso2 && (
            <span className="inline-flex items-center rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-bold tracking-wide text-white">
              PESO 2
            </span>
          )}
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              question.source === 'oficial'
                ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                : 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
            }`}
          >
            {question.source === 'oficial'
              ? `${question.examLabel || question.examId?.toUpperCase()} · Q${String(
                  question.number || 0
                ).padStart(2, '0')}`
              : 'Inédita Estilo FATEC'}
          </span>
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${diffBadge}`}>
            {diffLabel}
          </span>
          {question.rectified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
              <AlertTriangle className="h-3 w-3" />
              Gabarito Oficial Retificado
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden text-xs text-slate-500 sm:inline dark:text-slate-400">
            {question.topic}
          </span>
          {extraActions}
          {onToggleBookmark && (
            <button
              type="button"
              onClick={onToggleBookmark}
              title={isBookmarked ? 'Remover dos favoritos' : 'Salvar questão'}
              className={`rounded-lg p-1.5 transition ${
                isBookmarked
                  ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {isBookmarked ? (
                <BookmarkCheck className="h-4 w-4" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-4 sm:p-6">
        {/* Shared Context Box */}
        {question.sharedContext && (
          <div className="mb-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-50/80 dark:border-slate-700/80 dark:bg-slate-800/40">
            <button
              type="button"
              onClick={() => setContextCollapsed((c) => !c)}
              className="flex w-full items-center justify-between gap-2 bg-slate-100/90 px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-200/70 dark:bg-slate-800 dark:text-slate-200"
            >
              <span className="flex items-center gap-2">
                <BookOpen className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                {question.sharedContext.instruction}
                {question.sharedContext.title ? ` — ${question.sharedContext.title}` : ''}
              </span>
              {contextCollapsed ? (
                <ChevronDown className="h-4 w-4 shrink-0" />
              ) : (
                <ChevronUp className="h-4 w-4 shrink-0" />
              )}
            </button>
            {!contextCollapsed && (
              <div className="px-4 py-3 text-sm text-slate-800 dark:text-slate-200">
                {question.sharedContext.body && (
                  <MathMarkdown content={question.sharedContext.body} />
                )}
                {question.sharedContext.images?.map((img, idx) => (
                  <div key={idx} className="text-center">
                    <ZoomableExamImage
                      src={img.src}
                      alt={img.alt}
                      caption={img.caption}
                      onZoom={onZoomImage}
                    />
                  </div>
                ))}
                {question.sharedContext.source && (
                  <p className="mt-2 text-right text-[11px] text-slate-500 dark:text-slate-400">
                    {question.sharedContext.source}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Statement */}
        <div className="text-[15px] leading-relaxed text-slate-800 dark:text-slate-100">
          <MathMarkdown content={question.statement} />
        </div>

        {/* Question Images */}
        {question.images && question.images.length > 0 && (
          <div className="my-4 flex flex-col items-center gap-3">
            {question.images.map((img, idx) => (
              <ZoomableExamImage
                key={idx}
                src={img.src}
                alt={img.alt}
                caption={img.caption}
                onZoom={onZoomImage}
              />
            ))}
          </div>
        )}

        {/* Inline SVG Diagram (for original visual questions) */}
        {question.svgDiagram && (
          <div className="my-4 flex justify-center">
            <div
              className="exam-image-frame w-full max-w-xl overflow-x-auto [&_svg]:mx-auto [&_svg]:block [&_svg]:h-auto [&_svg]:max-h-80 [&_svg]:w-full"
              dangerouslySetInnerHTML={{ __html: question.svgDiagram }}
            />
          </div>
        )}

        {/* Alternatives */}
        <div className="mt-5 space-y-2.5">
          {OPTION_KEYS.map((key) => {
            const optText = question.options[key];
            const optImg = question.optionImages?.[key];
            const isSelected = selectedOption === key;
            const isElim = eliminated.has(key);
            const isRightOpt = key === question.correctAnswer;

            let containerCls =
              'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-900 dark:hover:border-slate-600 dark:hover:bg-slate-800/60';
            let badgeCls =
              'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200';

            if (revealed) {
              if (isRightOpt) {
                containerCls =
                  'border-emerald-500 bg-emerald-50/90 ring-1 ring-emerald-500/30 dark:border-emerald-500/80 dark:bg-emerald-950/40';
                badgeCls = 'border-emerald-600 bg-emerald-600 text-white';
              } else if (isSelected && !isRightOpt) {
                containerCls =
                  'border-rose-500 bg-rose-50/90 ring-1 ring-rose-500/30 dark:border-rose-500/80 dark:bg-rose-950/40';
                badgeCls = 'border-rose-600 bg-rose-600 text-white';
              } else {
                containerCls =
                  'border-slate-200/70 bg-slate-50/50 opacity-75 dark:border-slate-800 dark:bg-slate-900/50';
              }
            } else if (isSelected) {
              containerCls =
                'border-rose-600 bg-rose-50/70 ring-1 ring-rose-600/30 dark:border-rose-500 dark:bg-rose-950/35';
              badgeCls = 'border-rose-600 bg-rose-600 text-white';
            }

            return (
              <div
                key={key}
                role="button"
                tabIndex={0}
                onClick={() => {
                  if (mode === 'review') return;
                  if (mode === 'study' && selectedOption) return;
                  onSelect(key);
                  if (mode === 'study') setShowExplanation(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (mode === 'review') return;
                    if (mode === 'study' && selectedOption) return;
                    onSelect(key);
                    if (mode === 'study') setShowExplanation(true);
                  }
                }}
                className={`group flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${containerCls} ${
                  mode !== 'review' && !(mode === 'study' && selectedOption)
                    ? 'cursor-pointer'
                    : ''
                } ${isElim && !revealed ? 'opacity-45' : ''}`}
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold transition ${badgeCls}`}
                >
                  {key}
                </span>

                <div
                  className={`min-w-0 flex-1 text-sm leading-relaxed text-slate-800 dark:text-slate-100 ${
                    isElim && !revealed ? 'line-through decoration-slate-500' : ''
                  }`}
                >
                  {optText && <MathMarkdown content={optText} inline />}
                  {optImg && (
                    <div className="mt-2" onClick={(e) => e.stopPropagation()}>
                      <ZoomableExamImage
                        src={optImg}
                        alt={`Alternativa ${key}`}
                        onZoom={onZoomImage}
                        compact
                      />
                    </div>
                  )}
                </div>

                {/* Right indicator: feedback or eliminate button */}
                <div className="flex shrink-0 items-center gap-1">
                  {revealed && isRightOpt && (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  )}
                  {revealed && isSelected && !isRightOpt && (
                    <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                  )}
                  {!revealed && (
                    <button
                      type="button"
                      onClick={(e) => toggleEliminate(e, key)}
                      title={isElim ? 'Restaurar alternativa' : 'Riscar / eliminar alternativa'}
                      className={`rounded-md p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200 ${
                        isElim ? 'text-rose-500 opacity-100' : 'opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      <Scissors className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Feedback + Resolution Drawer */}
        {revealed && (
          <div className="mt-5">
            <div
              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${
                !selectedOption
                  ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  : isCorrect
                  ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
              }`}
            >
              <div className="flex items-center gap-2">
                {!selectedOption ? (
                  <span>Gabarito oficial: Alternativa ({question.correctAnswer})</span>
                ) : isCorrect ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                    <span>Correto! Alternativa ({question.correctAnswer}).</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 shrink-0" />
                    <span>
                      Você marcou ({selectedOption}). Gabarito correto: ({question.correctAnswer}).
                    </span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowExplanation((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg bg-white/80 px-3 py-1 text-xs font-semibold text-slate-700 shadow-xs hover:bg-white dark:bg-slate-900/70 dark:text-slate-200"
              >
                {showExplanation ? 'Ocultar resolução' : 'Ver resolução comentada'}
                {showExplanation ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            {showExplanation && (
              <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-sm dark:border-slate-700/80 dark:bg-slate-800/50">
                <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  <BookOpen className="h-3.5 w-3.5 text-rose-600" />
                  Resolução Passo a Passo · {question.topic}
                  {question.subtopic ? ` (${question.subtopic})` : ''}
                </div>
                <div className="text-slate-800 dark:text-slate-200">
                  <MathMarkdown content={question.explanation} />
                </div>
                {question.tip && (
                  <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/90 p-3 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <div>
                      <span className="font-bold">Macete FATEC: </span>
                      <MathMarkdown content={question.tip} inline />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
