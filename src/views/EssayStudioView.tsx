import React, { useEffect, useState } from 'react';
import {
  PenTool,
  Clock,
  Play,
  Pause,
  RotateCcw,
  BookOpen,
  Lightbulb,
  AlertTriangle,
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
} from 'lucide-react';
import type { EssayDraft, EssayPrompt } from '../types';
import { MathMarkdown } from '../components/MathMarkdown';
import { ZoomableExamImage } from '../components/ImageLightbox';

interface EssayStudioViewProps {
  prompts: EssayPrompt[];
  drafts: Record<string, EssayDraft>;
  onSaveDraft: (draft: EssayDraft) => void;
  onZoomImage: (src: string, alt: string, caption?: string) => void;
}

const DEFAULT_SCORES = {
  temaGenero: 16,
  argumentacao: 16,
  coesao: 16,
  normaCulta: 16,
  tituloEstrutura: 16,
};

export const EssayStudioView: React.FC<EssayStudioViewProps> = ({
  prompts,
  drafts,
  onSaveDraft,
  onZoomImage,
}) => {
  const [tab, setTab] = useState<'studio' | 'guia'>('studio');
  const [selectedId, setSelectedId] = useState<string>(prompts[0]?.id ?? '');
  const [showSample, setShowSample] = useState(false);
  const [showIdeas, setShowIdeas] = useState(false);

  // 60-minute essay timer
  const [timerSec, setTimerSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setTimerSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const currentPrompt = prompts.find((p) => p.id === selectedId) ?? prompts[0];
  const saved = currentPrompt ? drafts[currentPrompt.id] : undefined;

  const [title, setTitle] = useState(saved?.title ?? '');
  const [body, setBody] = useState(saved?.body ?? '');
  const [genre, setGenre] = useState<'dissertativo' | 'narrativo'>(saved?.genre ?? 'dissertativo');
  const [scores, setScores] = useState(saved?.selfScores ?? DEFAULT_SCORES);

  useEffect(() => {
    if (!currentPrompt) return;
    const d = drafts[currentPrompt.id];
    setTitle(d?.title ?? '');
    setBody(d?.body ?? '');
    setGenre(d?.genre ?? 'dissertativo');
    setScores(d?.selfScores ?? DEFAULT_SCORES);
    setShowSample(false);
    setShowIdeas(false);
  }, [currentPrompt?.id]);

  // Auto-save debounce
  useEffect(() => {
    if (!currentPrompt) return;
    if (!title && !body && !drafts[currentPrompt.id]) return;
    const id = window.setTimeout(() => {
      onSaveDraft({
        promptId: currentPrompt.id,
        title,
        body,
        genre,
        updatedAt: Date.now(),
        selfScores: scores,
      });
    }, 600);
    return () => window.clearTimeout(id);
  }, [title, body, genre, scores, currentPrompt?.id]);

  const words = body.trim() ? body.trim().split(/\s+/).length : 0;
  const paragraphs = body
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean).length;
  // Standard handwritten essay sheet averages ~10.5 words per line
  const estLines = Math.round(words / 10.5);
  const totalScore =
    scores.temaGenero +
    scores.argumentacao +
    scores.coesao +
    scores.normaCulta +
    scores.tituloEstrutura;

  const formatClock = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <PenTool className="h-6 w-6 text-rose-600" />
            Estúdio Completo de Redação FATEC
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
            5 provas oficiais (com coletânea e charges originais) + 5 temas inéditos quentes · Vale 20% da Nota Final e ZERAR elimina!
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('studio')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === 'studio'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Praticar Temas ({prompts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('guia')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === 'guia'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            Guia Mestre Nota 90+
          </button>
        </div>
      </header>

      {tab === 'guia' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Diferenças Cruciais: Redação FATEC × ENEM
            </h2>
            <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
              <li className="rounded-xl bg-rose-50 p-3 dark:bg-rose-950/30">
                <strong className="text-rose-700 dark:text-rose-300">1. TÍTULO É OBRIGATÓRIO!</strong>{' '}
                Todas as provas oficiais da FATEC exigem explicitamente <em>"Atribua um título para sua redação"</em>. Seja criativo ou claro (3 a 8 palavras), sem ponto final, centralizado na 1ª linha!
              </li>
              <li>
                <strong>2. Gênero: Dissertativo-Argumentativo OU Narrativo.</strong> A FATEC oferece as duas opções, mas <strong>prefira o Dissertativo-Argumentativo</strong>: tem estrutura previsível, facilita demonstrar repertório e reduz risco de tangenciar o tema!
              </li>
              <li>
                <strong>3. Proposta de Intervenção NÃO precisa ter 5 elementos engessados (como ENEM)</strong>, mas uma conclusão com síntese crítica + encaminhamento realista sempre eleva a nota!
              </li>
              <li>
                <strong>4. NUNCA assine a Folha de Redação!</strong> Ela já vem identificada — qualquer assinatura ou rubrica desclassifica o candidato.
              </li>
              <li>
                <strong>5. Extensão ideal:</strong> entre <strong>22 e 30 linhas</strong> (4 parágrafos equilibrados: Introdução 5–6 linhas, D1 7–8 linhas, D2 7–8 linhas, Conclusão 5–6 linhas).
              </li>
            </ul>

            <h3 className="pt-2 text-base font-bold text-slate-900 dark:text-white">
              Estrutura Campeã em 4 Parágrafos
            </h3>
            <div className="space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <strong>Introdução (5–6 linhas):</strong> Contextualização (dado histórico, lei, obra ou fato atual) → Ponte com o tema → <strong>Tese clara</strong> apresentando os 2 eixos (Argumento 1 + Argumento 2).
              </div>
              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <strong>Desenvolvimento 1 (7–8 linhas):</strong> Tópico frasal (retoma Eixo 1) → Repertório legitimado (sociólogo, Constituição, dado real) → Análise crítica conectando ao tema → Fechamento do parágrafo.
              </div>
              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <strong>Desenvolvimento 2 (7–8 linhas):</strong> Conectivo interparágrafo (<em>"Ademais", "Além disso", "Sob outra perspectiva"</em>) → Tópico frasal (Eixo 2) → Exemplo concreto / causa-consequência → Fechamento.
              </div>
              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <strong>Conclusão (5–6 linhas):</strong> Conectivo conclusivo (<em>"Portanto", "Diante do exposto"</em>) → Retomada da tese + síntese → Proposta/caminho viável (Estado + sociedade/escola/empresas) → Frase de fechamento impactante.
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Banco de Conectivos de Ouro
              </h2>
              <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
                {[
                  {
                    cat: 'Iniciar D1 / D2',
                    list: 'Em primeira análise · Sob essa ótica · Ademais · Outrossim · Soma-se a isso · Em paralelo',
                  },
                  {
                    cat: 'Oposição / Contraste',
                    list: 'Entretanto · Todavia · Contudo · No entanto · Embora (+ subjuntivo) · Apesar de · Em contrapartida',
                  },
                  {
                    cat: 'Causa e Consequência',
                    list: 'Haja vista · Uma vez que · Em decorrência de · Por conseguinte · Desse modo · Logo',
                  },
                  {
                    cat: 'Exemplificar / Concluir',
                    list: 'A título de exemplo · Como ilustra · Portanto · Em suma · Diante desse cenário · Urge, pois',
                  },
                ].map((b) => (
                  <div
                    key={b.cat}
                    className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50"
                  >
                    <p className="font-bold text-rose-700 dark:text-rose-400">{b.cat}</p>
                    <p className="mt-1 leading-relaxed text-slate-700 dark:text-slate-300">
                      {b.list}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Repertórios Coringa para Temas FATEC (Tecnologia, Trabalho, Sociedade & Ciência)
              </h2>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                <li>
                  • <strong>Constituição Federal de 1988 (Art. 5º, 6º e 225):</strong> garantia de direitos sociais (educação, saúde, trabalho, segurança) e meio ambiente ecologicamente equilibrado.
                </li>
                <li>
                  • <strong>Zygmunt Bauman (Modernidade Líquida):</strong> relações frágeis, hiperconsumo, velocidade da informação e precariedade laboral.
                </li>
                <li>
                  • <strong>Byung-Chul Han (Sociedade do Cansaço / Infocracia):</strong> hiperconectividade, exaustão digital, algoritmos e erosão do debate público.
                </li>
                <li>
                  • <strong>Milton Santos (Por uma Outra Globalização):</strong> globalização desigual — tecnologia que conecta uns exclui outros (fenda digital e urbana).
                </li>
                <li>
                  • <strong>Paulo Freire (Pedagogia da Autonomia):</strong> educação crítica e letramento (inclusive midiático/digital) como caminho para emancipação.
                </li>
                <li>
                  • <strong>Marco Civil da Internet (Lei 12.965/2014) e LGPD (Lei 13.709/2018):</strong> regulação de dados, privacidade e responsabilidade digital no Brasil.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {tab === 'studio' && currentPrompt && (
        <div className="space-y-5">
          {/* Prompt Selector Pills */}
          <div className="flex flex-wrap gap-2">
            {prompts.map((p) => {
              const active = p.id === currentPrompt.id;
              const hasDraft = Boolean(drafts[p.id]?.body?.trim());
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                    active
                      ? 'border-rose-600 bg-rose-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-rose-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] ${
                      active
                        ? 'bg-white/20 text-white'
                        : p.source === 'oficial'
                        ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        : 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300'
                    }`}
                  >
                    {p.source === 'oficial' ? p.examId?.toUpperCase() : 'INÉDITA'}
                  </span>
                  <span className="max-w-[200px] truncate">{p.theme}</span>
                  {hasDraft && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                </button>
              );
            })}
          </div>

          <div className="grid gap-6 xl:grid-cols-12">
            {/* Left: Official Coletânea + Guidance */}
            <section className="space-y-4 xl:col-span-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      currentPrompt.source === 'oficial'
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                        : 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
                    }`}
                  >
                    {currentPrompt.examLabel}
                  </span>
                  <span className="text-xs text-slate-500">
                    Gêneros aceitos: {currentPrompt.genres.join(' ou ')}
                  </span>
                </div>
                <h2 className="mt-3 rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-base font-extrabold text-rose-950 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-100">
                  Tema: {currentPrompt.theme}
                </h2>

                {/* Coletânea */}
                <div className="mt-4 space-y-3">
                  {currentPrompt.texts.map((t, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <p className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                        {t.label}
                        {t.title ? ` — ${t.title}` : ''}
                      </p>
                      {t.image && (
                        <div className="my-2 text-center">
                          <ZoomableExamImage
                            src={t.image}
                            alt={t.imageAlt || t.label}
                            onZoom={onZoomImage}
                          />
                        </div>
                      )}
                      {t.body && (
                        <div className="mt-2 text-slate-800 dark:text-slate-200">
                          <MathMarkdown content={t.body} />
                        </div>
                      )}
                      {t.source && (
                        <p className="mt-2 text-right text-[11px] text-slate-500">{t.source}</p>
                      )}
                    </div>
                  ))}
                </div>

                {/* Official Instructions */}
                <div className="mt-4 rounded-xl bg-amber-50/70 p-3.5 text-xs text-amber-950 dark:bg-amber-950/25 dark:text-amber-100">
                  <p className="font-bold">Orientações Oficiais:</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4">
                    {currentPrompt.instructions.map((ins, i) => (
                      <li key={i}>{ins}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Collapsible Brainstorm & Model Essay */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowIdeas((v) => !v)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Lightbulb className="h-4 w-4 text-amber-500" />
                  {showIdeas ? 'Ocultar Roteiro de Ideias' : 'Abrir Ideias, Teses & Repertórios'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowSample((v) => !v)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300"
                >
                  {showSample ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  {showSample ? 'Ocultar Redação Modelo' : 'Ver Redação Modelo Nota 95+'}
                </button>
              </div>

              {showIdeas && (
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 text-xs shadow-xs dark:border-slate-800 dark:bg-slate-900">
                  <div>
                    <h4 className="font-bold text-rose-700 uppercase dark:text-rose-400">
                      Caminhos de Tese
                    </h4>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-700 dark:text-slate-300">
                      {currentPrompt.guidance.thesisIdeas.map((x, i) => (
                        <li key={i}>{x}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold text-blue-700 uppercase dark:text-blue-400">
                      Argumentos Fortes
                    </h4>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-700 dark:text-slate-300">
                      {currentPrompt.guidance.arguments.map((x, i) => (
                        <li key={i}>{x}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold text-purple-700 uppercase dark:text-purple-400">
                      Repertório Sociocultural
                    </h4>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-700 dark:text-slate-300">
                      {currentPrompt.guidance.repertoire.map((x, i) => (
                        <li key={i}>{x}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-rose-50/80 p-3 dark:bg-rose-950/30">
                    <h4 className="flex items-center gap-1 font-bold text-rose-800 uppercase dark:text-rose-300">
                      <AlertTriangle className="h-3.5 w-3.5" /> Evite (Riscos de Fuga/Tangenciamento)
                    </h4>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-rose-950 dark:text-rose-100">
                      {currentPrompt.guidance.pitfalls.map((x, i) => (
                        <li key={i}>{x}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {showSample && (
                <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs dark:border-emerald-900/60 dark:bg-slate-900">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 uppercase dark:text-emerald-400">
                    <BookOpen className="h-4 w-4" />
                    Redação Modelo Comentada (Padrão 95–100 pts)
                  </div>
                  <h3 className="mt-2 text-center text-base font-extrabold text-slate-900 dark:text-white">
                    {currentPrompt.guidance.sampleTitle}
                  </h3>
                  <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    <MathMarkdown content={currentPrompt.guidance.sampleEssay} />
                  </div>
                </div>
              )}
            </section>

            {/* Right: Interactive Essay Editor + Self-Assessment Rubric */}
            <section className="space-y-4 xl:col-span-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-rose-600" />
                    <span className="text-sm font-bold">Folha de Redação Digital</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold dark:bg-slate-800">
                      <Clock className="h-3.5 w-3.5 text-rose-600" />
                      <span>{formatClock(timerSec)}</span>
                      <button
                        type="button"
                        onClick={() => setTimerRunning((r) => !r)}
                        className="ml-1 rounded p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700"
                      >
                        {timerRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTimerRunning(false);
                          setTimerSec(0);
                        }}
                        className="rounded p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700"
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Genre + Mandatory Title */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">Gênero:</span>
                  {(['dissertativo', 'narrativo'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGenre(g)}
                      className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                        genre === g
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {g === 'dissertativo'
                        ? 'Dissertativo-Argumentativo (Recomendado)'
                        : 'Narrativo'}
                    </button>
                  ))}
                </div>

                <div className="mt-3">
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                    Título (OBRIGATÓRIO na FATEC!)
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Escreva um título objetivo e sem ponto final..."
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-center text-sm font-bold outline-none focus:border-rose-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:focus:bg-slate-900"
                  />
                </div>

                <div className="mt-3">
                  <textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    rows={15}
                    placeholder="Escreva sua redação aqui em 4 parágrafos (Introdução, D1, D2, Conclusão). Seu rascunho é salvo automaticamente..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed outline-none focus:border-rose-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:focus:bg-slate-900"
                  />
                </div>

                {/* Real-time metrics */}
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                    <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                      ~{estLines}
                    </p>
                    <p
                      className={`text-[11px] font-semibold ${
                        estLines >= 20 && estLines <= 30
                          ? 'text-emerald-600'
                          : estLines > 30
                          ? 'text-rose-600'
                          : 'text-slate-500'
                      }`}
                    >
                      Linhas est. (meta 22–30)
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                    <p className="text-lg font-extrabold text-slate-900 dark:text-white">{words}</p>
                    <p className="text-[11px] text-slate-500">Palavras</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                    <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {paragraphs}
                    </p>
                    <p className="text-[11px] text-slate-500">Parágrafos (meta 4)</p>
                  </div>
                </div>
              </div>

              {/* Interactive Rubric (0-100) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <Award className="h-4 w-4 text-rose-600" />
                    Autoavaliação Guiada (Critérios FATEC)
                  </h3>
                  <span className="rounded-xl bg-rose-100 px-3 py-1 text-sm font-extrabold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                    {totalScore} / 100
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {[
                    {
                      key: 'temaGenero' as const,
                      label: '1. Adequação ao Tema e ao Gênero (sem fugir/copiar coletânea)',
                    },
                    {
                      key: 'argumentacao' as const,
                      label: '2. Tese, Argumentação e Repertório Sociocultural',
                    },
                    {
                      key: 'coesao' as const,
                      label: '3. Coesão, Coerência e Uso de Conectivos',
                    },
                    {
                      key: 'normaCulta' as const,
                      label: '4. Norma Culta (Ortografia, Crase, Vírgula, Concordância)',
                    },
                    {
                      key: 'tituloEstrutura' as const,
                      label: '5. Título Obrigatório + Paragrafação Equilibrada (22–30 linhas)',
                    },
                  ].map((item) => (
                    <div key={item.key}>
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {item.label}
                        </span>
                        <span className="font-bold text-rose-600">{scores[item.key]}/20</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={20}
                        step={2}
                        value={scores[item.key]}
                        onChange={(e) =>
                          setScores((s) => ({ ...s, [item.key]: Number(e.target.value) }))
                        }
                        className="mt-1 w-full accent-rose-600"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
