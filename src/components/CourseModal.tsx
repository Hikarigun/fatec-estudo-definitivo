import React, { useState } from 'react';
import { X, GraduationCap, Check, Calculator } from 'lucide-react';
import { ALL_SUBJECTS, type Subject } from '../types';
import { FATEC_COURSES, getPeso2Subjects } from '../data/courses';

interface CourseModalProps {
  open: boolean;
  selectedCourseId: string;
  customPeso2?: [Subject, Subject];
  onSelect: (courseId: string, customPeso2?: [Subject, Subject]) => void;
  onClose: () => void;
}

export const CourseModal: React.FC<CourseModalProps> = ({
  open,
  selectedCourseId,
  customPeso2,
  onSelect,
  onClose,
}) => {
  const [courseId, setCourseId] = useState(selectedCourseId);
  const [p1, setP1] = useState<Subject>(customPeso2?.[0] ?? 'Matemática');
  const [p2, setP2] = useState<Subject>(customPeso2?.[1] ?? 'Raciocínio Lógico');

  // Quick FATEC Score Simulator inside modal
  const [simNpc, setSimNpc] = useState(72);
  const [simRed, setSimRed] = useState(80);
  const [escolaPublica, setEscolaPublica] = useState(false);
  const [afro, setAfro] = useState(false);

  if (!open) return null;

  const baseNf = (8 * simNpc + 2 * simRed) / 10;
  const bonusFactor = 1 + (escolaPublica ? 0.1 : 0) + (afro ? 0.03 : 0);
  const finalNf = Math.min(100, baseNf * bonusFactor);
  const activePeso2 = getPeso2Subjects(courseId, [p1, p2]);

  const handleSave = () => {
    onSelect(courseId, courseId === 'custom' ? [p1, p2] : undefined);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6 dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Seu Curso na FATEC & Matérias Peso 2
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                A plataforma ajusta simulados, diagnóstico e nota ponderada (NPC) ao seu curso.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {FATEC_COURSES.map((course) => {
            const active = courseId === course.id;
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => setCourseId(course.id)}
                className={`flex flex-col rounded-xl border p-3 text-left transition ${
                  active
                    ? 'border-rose-600 bg-rose-50/70 ring-1 ring-rose-600/30 dark:border-rose-500 dark:bg-rose-950/35'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {course.name}
                  </span>
                  {active && <Check className="h-4 w-4 shrink-0 text-rose-600" />}
                </div>
                <span className="mt-1 text-[11px] font-medium text-rose-700 dark:text-rose-400">
                  Peso 2: {course.id === 'custom' ? `${p1} + ${p2}` : course.peso2.join(' + ')}
                </span>
              </button>
            );
          })}
        </div>

        {courseId === 'custom' && (
          <div className="mt-4 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-800/50">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                1ª Matéria Peso 2
              </label>
              <select
                value={p1}
                onChange={(e) => setP1(e.target.value as Subject)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                {ALL_SUBJECTS.filter((s) => s !== 'Multidisciplinar').map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                2ª Matéria Peso 2
              </label>
              <select
                value={p2}
                onChange={(e) => setP2(e.target.value as Subject)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                {ALL_SUBJECTS.filter((s) => s !== 'Multidisciplinar' && s !== p1).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Official FATEC Score Simulator */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-600 uppercase dark:text-slate-300">
            <Calculator className="h-4 w-4 text-rose-600" />
            Simulador da Nota Final FATEC (NF = (8·NPC + 2·Red) / 10)
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-xs font-medium">
                <span>Prova Objetiva Ponderada (NPC)</span>
                <span className="font-bold text-rose-600">{simNpc} pts</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={simNpc}
                onChange={(e) => setSimNpc(Number(e.target.value))}
                className="mt-1 w-full accent-rose-600"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium">
                <span>Redação (0 a 100)</span>
                <span className="font-bold text-rose-600">{simRed} pts</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={simRed}
                onChange={(e) => setSimRed(Number(e.target.value))}
                className="mt-1 w-full accent-rose-600"
              />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-slate-700">
            <div className="flex flex-wrap gap-4 text-xs">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={escolaPublica}
                  onChange={(e) => setEscolaPublica(e.target.checked)}
                  className="rounded accent-rose-600"
                />
                <span>Escolaridade Pública (+10%)</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={afro}
                  onChange={(e) => setAfro(e.target.checked)}
                  className="rounded accent-rose-600"
                />
                <span>Afrodescendência (+3%)</span>
              </label>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500">Nota Final Estimada: </span>
              <span className="text-lg font-extrabold text-rose-600 dark:text-rose-400">
                {finalNf.toFixed(1)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Peso 2 ativo: <strong>{activePeso2.join(' e ')}</strong>
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-700"
            >
              Salvar Curso
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
