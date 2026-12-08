import React, { useRef, useState } from 'react';
import {
  LayoutDashboard,
  CalendarCheck,
  FileCheck2,
  Library,
  BookOpen,
  PenTool,
  Layers,
  AlertCircle,
  Sparkles,
  Sun,
  Moon,
  GraduationCap,
  Download,
  Upload,
  Menu,
  X,
} from 'lucide-react';
import { useUserState } from './hooks/useUserState';
import { FATEC_COURSES, getPeso2Subjects } from './data/courses';
import {
  OFFICIAL_EXAMS,
  ALL_QUESTIONS,
  ALL_ESSAYS,
  SUBJECT_GUIDES,
  FLASHCARDS,
  CHEAT_SHEET,
  STUDY_PLAN,
} from './data';
import type { Subject } from './types';
import { DashboardView, type NavRoute } from './views/DashboardView';
import { PlanView } from './views/PlanView';
import { SimuladosView } from './views/SimuladosView';
import { QuestionBankView } from './views/QuestionBankView';
import { StudyGuideView } from './views/StudyGuideView';
import { EssayStudioView } from './views/EssayStudioView';
import { FlashcardsView } from './views/FlashcardsView';
import { WrongBookView } from './views/WrongBookView';
import { CheatSheetView } from './views/CheatSheetView';
import { ImageLightbox } from './components/ImageLightbox';
import { CourseModal } from './components/CourseModal';

const NAV_ITEMS: { id: NavRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Painel & Raio-X', icon: LayoutDashboard },
  { id: 'plano', label: 'Plano 5 Dias', icon: CalendarCheck },
  { id: 'simulados', label: 'Simulados', icon: FileCheck2 },
  { id: 'questoes', label: 'Banco de Questões', icon: Library },
  { id: 'apostila', label: 'Apostila & Teoria', icon: BookOpen },
  { id: 'redacao', label: 'Estúdio Redação', icon: PenTool },
  { id: 'flashcards', label: 'Flashcards SRS', icon: Layers },
  { id: 'erros', label: 'Caderno de Erros', icon: AlertCircle },
  { id: 'formulas', label: 'Fórmulas & Bolso', icon: Sparkles },
];

export default function App() {
  const {
    state,
    toggleDarkMode,
    setCourse,
    recordAttempt,
    removeFromWrongBook,
    toggleBookmark,
    saveSimulado,
    togglePlanTask,
    toggleGuideSectionRead,
    reviewFlashcard,
    saveEssayDraft,
    exportProgress,
    importProgress,
  } = useUserState();

  const [route, setRoute] = useState<NavRoute>('dashboard');
  const [routeSubject, setRouteSubject] = useState<Subject | undefined>();
  const [routeExamId, setRouteExamId] = useState<string | undefined>();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string; caption?: string } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const peso2 = getPeso2Subjects(state.selectedCourseId, state.customPeso2);
  const currentCourse =
    FATEC_COURSES.find((c) => c.id === state.selectedCourseId) ?? FATEC_COURSES[0];

  const handleNavigate = (
    next: NavRoute,
    payload?: { subject?: Subject; examId?: string }
  ) => {
    setRoute(next);
    setRouteSubject(payload?.subject);
    setRouteExamId(payload?.examId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleZoom = (src: string, alt: string, caption?: string) => {
    setLightbox({ src, alt, caption });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importProgress(String(reader.result || ''));
      window.alert(
        ok
          ? 'Progresso importado com sucesso!'
          : 'Arquivo inválido. Selecione um JSON exportado pela plataforma.'
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const totalPlanTasks = STUDY_PLAN.reduce((acc, d) => acc + d.tasks.length, 0);
  const totalGuideSections = SUBJECT_GUIDES.reduce((acc, g) => acc + g.sections.length, 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 to-rose-800 font-display text-lg font-extrabold text-white shadow-sm">
            F
          </div>
          <div>
            <p className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
              FATEC Definitivo
            </p>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Vestibular 2026/2027
            </p>
          </div>
        </div>

        {/* Course Selector Pill */}
        <div className="px-4 pt-3">
          <button
            type="button"
            onClick={() => setCourseModalOpen(true)}
            className="w-full rounded-xl border border-rose-200 bg-rose-50/70 p-2.5 text-left transition hover:border-rose-400 dark:border-rose-900/60 dark:bg-rose-950/30"
          >
            <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-rose-700 uppercase dark:text-rose-400">
              <GraduationCap className="h-3.5 w-3.5" />
              Curso & Peso 2
            </div>
            <p className="mt-0.5 truncate text-xs font-bold text-slate-900 dark:text-white">
              {currentCourse.name}
            </p>
            <p className="text-[10px] font-semibold text-rose-600 dark:text-rose-400">
              ×2: {peso2.join(' + ')}
            </p>
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const active = route === item.id;
            const badge =
              item.id === 'erros' && state.wrongBookIds.length > 0
                ? state.wrongBookIds.length
                : null;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {badge !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      active
                        ? 'bg-white/25 text-white'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom utilities */}
        <div className="space-y-2 border-t border-slate-100 p-3 dark:border-slate-800">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={exportProgress}
              title="Exportar progresso para continuar em outro dispositivo"
              className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Importar progresso salvo"
              className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Upload className="h-3.5 w-3.5" />
              Importar
            </button>
          </div>
          <button
            type="button"
            onClick={toggleDarkMode}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {state.darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            {state.darkMode ? 'Tema Claro' : 'Tema Escuro'}
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs lg:hidden dark:border-slate-800 dark:bg-slate-900/95">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Abrir menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-600 text-xs font-extrabold text-white">
            F
          </span>
          <span className="text-sm font-extrabold">FATEC Definitivo</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCourseModalOpen(true)}
            className="rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
          >
            ×2 {peso2[0].slice(0, 3)}+{peso2[1].slice(0, 3)}
          </button>
          <button
            type="button"
            onClick={toggleDarkMode}
            className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300"
            aria-label="Alternar tema"
          >
            {state.darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="flex h-full w-72 flex-col bg-white p-4 shadow-2xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-extrabold">Menu de Estudo</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                      active
                        ? 'bg-rose-600 text-white'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <button
                type="button"
                onClick={exportProgress}
                className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 py-2 text-xs font-semibold dark:border-slate-700"
              >
                <Download className="h-3.5 w-3.5" /> Exportar
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 py-2 text-xs font-semibold dark:border-slate-700"
              >
                <Upload className="h-3.5 w-3.5" /> Importar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-12">
          {route === 'dashboard' && (
            <DashboardView
              state={state}
              officialExams={OFFICIAL_EXAMS}
              allQuestions={ALL_QUESTIONS}
              totalFlashcards={FLASHCARDS.length}
              totalPlanTasks={totalPlanTasks}
              totalGuideSections={totalGuideSections}
              onNavigate={handleNavigate}
              onOpenCourseModal={() => setCourseModalOpen(true)}
            />
          )}

          {route === 'plano' && (
            <PlanView
              planDays={STUDY_PLAN}
              completedTaskIds={state.completedPlanTasks}
              peso2Subjects={peso2}
              onToggleTask={togglePlanTask}
              onNavigate={handleNavigate}
            />
          )}

          {route === 'simulados' && (
            <SimuladosView
              officialExams={OFFICIAL_EXAMS}
              allQuestions={ALL_QUESTIONS}
              state={state}
              initialExamId={routeExamId}
              onSaveSimulado={saveSimulado}
              onToggleBookmark={toggleBookmark}
              onZoomImage={handleZoom}
            />
          )}

          {route === 'questoes' && (
            <QuestionBankView
              allQuestions={ALL_QUESTIONS}
              officialExams={OFFICIAL_EXAMS}
              state={state}
              initialSubject={routeSubject}
              onRecordAttempt={recordAttempt}
              onToggleBookmark={toggleBookmark}
              onZoomImage={handleZoom}
            />
          )}

          {route === 'apostila' && (
            <StudyGuideView
              guides={SUBJECT_GUIDES}
              readSectionIds={state.readGuideSections}
              peso2Subjects={peso2}
              initialSubject={routeSubject}
              onToggleRead={toggleGuideSectionRead}
              onPracticeSubject={(subj) => handleNavigate('questoes', { subject: subj })}
            />
          )}

          {route === 'redacao' && (
            <EssayStudioView
              prompts={ALL_ESSAYS}
              drafts={state.essayDrafts}
              onSaveDraft={saveEssayDraft}
              onZoomImage={handleZoom}
            />
          )}

          {route === 'flashcards' && (
            <FlashcardsView
              cards={FLASHCARDS}
              progress={state.flashcards}
              peso2Subjects={peso2}
              onReview={reviewFlashcard}
            />
          )}

          {route === 'erros' && (
            <WrongBookView
              allQuestions={ALL_QUESTIONS}
              state={state}
              onRecordAttempt={recordAttempt}
              onRemoveWrong={removeFromWrongBook}
              onToggleBookmark={toggleBookmark}
              onZoomImage={handleZoom}
            />
          )}

          {route === 'formulas' && (
            <CheatSheetView groups={CHEAT_SHEET} peso2Subjects={peso2} />
          )}
        </div>
      </main>

      {/* Mobile Bottom Quick Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 py-1.5 backdrop-blur-xs lg:hidden dark:border-slate-800 dark:bg-slate-900/95">
        {[
          { id: 'dashboard' as NavRoute, label: 'Início', icon: LayoutDashboard },
          { id: 'simulados' as NavRoute, label: 'Simulados', icon: FileCheck2 },
          { id: 'questoes' as NavRoute, label: 'Questões', icon: Library },
          { id: 'apostila' as NavRoute, label: 'Apostila', icon: BookOpen },
          { id: 'redacao' as NavRoute, label: 'Redação', icon: PenTool },
        ].map((item) => {
          const active = route === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                active
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <item.icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Hidden file input for JSON progress import */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={handleImportFile}
      />

      <CourseModal
        open={courseModalOpen}
        selectedCourseId={state.selectedCourseId}
        customPeso2={state.customPeso2}
        onSelect={setCourse}
        onClose={() => setCourseModalOpen(false)}
      />

      <ImageLightbox
        src={lightbox?.src ?? null}
        alt={lightbox?.alt}
        caption={lightbox?.caption}
        onClose={() => setLightbox(null)}
      />
    </div>
  );
}
