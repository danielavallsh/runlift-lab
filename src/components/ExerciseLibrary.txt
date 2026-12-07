import React, { useState } from 'react';
import { Search, PlusCircle, ChevronRight, X, ShieldCheck, AlertCircle } from 'lucide-react';
import { AppDatabase, Exercise, MuscleGroup } from '../types/workout';
import { ExerciseIllustration } from './ExerciseIllustration';

interface ExerciseLibraryProps {
  db: AppDatabase;
  onAddExerciseToRoutine: (routineId: string, exerciseId: string) => void;
}

const CATEGORIES: ('Todos' | MuscleGroup)[] = [
  'Todos',
  'Piernas',
  'Glúteos',
  'Espalda',
  'Pecho',
  'Hombros',
  'Bíceps',
  'Tríceps',
  'Core',
  'Estabilidad'
];

export const ExerciseLibrary: React.FC<ExerciseLibraryProps> = ({
  db,
  onAddExerciseToRoutine
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | MuscleGroup>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [targetRoutineId, setTargetRoutineId] = useState(db.routines[0]?.id || 'routine-a');
  const [addedFeedback, setAddedFeedback] = useState(false);

  const filtered = db.exercises.filter((ex) => {
    const matchesCat = selectedCategory === 'Todos' || ex.category === selectedCategory;
    const matchesText =
      ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ex.primaryMuscles.some((m) => m.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesText;
  });

  const handleAdd = () => {
    if (!selectedExercise) return;
    onAddExerciseToRoutine(targetRoutineId, selectedExercise.id);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  };

  return (
    <div className="space-y-4 pb-24">
      <div>
        <h1 className="text-2xl font-bold">Biblioteca de Ejercicios</h1>
        <p className="text-xs text-slate-500">
          100% adaptados a mancuernas, barra de unión (máx. 20 kg) y esterilla
        </p>
      </div>

      {/* Buscador */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Buscar por ejercicio o músculo..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm"
        />
      </div>

      {/* Filtro Horizontal por Grupos Musculares */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Listado de Ejercicios */}
      <div className="space-y-2.5">
        {filtered.map((ex) => (
          <button
            key={ex.id}
            onClick={() => setSelectedExercise(ex)}
            className="w-full text-left p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 transition flex items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-500/15 text-blue-500">
                  {ex.category}
                </span>
                <span className="text-[11px] text-slate-400">{ex.difficulty}</span>
              </div>
              <h3 className="font-bold text-sm">{ex.name}</h3>
              <p className="text-xs text-slate-500">
                {ex.primaryMuscles.join(', ')} · {ex.equipment[0]}
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
          </button>
        ))}
      </div>

      {/* Modal Ficha Técnica Completa */}
      {selectedExercise && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-800 p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-blue-500 uppercase">
                  {selectedExercise.category} · {selectedExercise.difficulty}
                </span>
                <h2 className="text-xl font-bold mt-0.5">{selectedExercise.name}</h2>
              </div>
              <button
                onClick={() => setSelectedExercise(null)}
                className="p-2 rounded-full bg-slate-100 dark:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ExerciseIllustration type={selectedExercise.illustration} className="w-full h-40" />

            <p className="text-sm text-slate-600 dark:text-slate-300">{selectedExercise.description}</p>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-950">
                <p className="text-slate-400">Músculos principales</p>
                <p className="font-semibold mt-0.5">{selectedExercise.primaryMuscles.join(', ')}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-950">
                <p className="text-slate-400">Material compatible</p>
                <p className="font-semibold mt-0.5">{selectedExercise.equipment.join(' / ')}</p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <h4 className="font-bold text-sm">Posición inicial</h4>
              <p className="text-slate-600 dark:text-slate-300">{selectedExercise.startingPosition}</p>

              <h4 className="font-bold text-sm pt-1">Ejecución paso a paso</h4>
              <ol className="list-decimal pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                {selectedExercise.executionSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>

              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 space-y-1 mt-2">
                <p className="font-bold text-rose-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" /> Errores habituales a evitar
                </p>
                <ul className="list-disc pl-4 text-slate-600 dark:text-slate-300">
                  {selectedExercise.commonErrors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>

              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-1">
                <p className="font-bold text-emerald-500 flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" /> Recomendaciones técnicas
                </p>
                <ul className="list-disc pl-4 text-slate-600 dark:text-slate-300">
                  {selectedExercise.safetyTips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Añadir a una rutina */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <p className="text-xs font-semibold">Añadir este ejercicio a una rutina:</p>
              <div className="flex gap-2">
                <select
                  value={targetRoutineId}
                  onChange={(e) => setTargetRoutineId(e.target.value)}
                  className="flex-1 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2.5"
                >
                  {db.routines.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
                <button
                  onClick={handleAdd}
                  className="flex items-center gap-1.5 bg-blue-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl"
                >
                  <PlusCircle className="w-4 h-4" />
                  {addedFeedback ? '¡Añadido!' : 'Añadir'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
