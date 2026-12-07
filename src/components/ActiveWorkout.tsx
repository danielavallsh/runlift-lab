import React, { useState, useEffect } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  Pause,
  Play,
  Plus,
  Minus,
  RotateCcw,
  RefreshCw,
  Award,
  X
} from 'lucide-react';
import {
  AppDatabase,
  CompletedWorkoutLog,
  EquipmentType,
  ExerciseLogEntry,
  ReadinessLevel,
  SetLog,
  WorkoutRoutine
} from '../types/workout';
import { ExerciseIllustration } from './ExerciseIllustration';
import { calculateSmartProgression } from '../utils/progressionEngine';

interface ActiveWorkoutProps {
  routine: WorkoutRoutine;
  sessionId?: string;
  db: AppDatabase;
  onFinishWorkout: (log: CompletedWorkoutLog, sessionId?: string) => void;
  onCancel: () => void;
}

export const ActiveWorkout: React.FC<ActiveWorkoutProps> = ({
  routine,
  sessionId,
  db,
  onFinishWorkout,
  onCancel
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const todayReadiness: ReadinessLevel =
    db.readinessHistory.find((r) => r.date === todayStr)?.level || 'optimal';

  // Lista dinámica de IDs de ejercicios (permite sustituir por alternativa)
  const [exerciseIds, setExerciseIds] = useState<string[]>(
    routine.exercises.map((e) => e.exerciseId)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showInstructions, setShowInstructions] = useState(false);

  // Cronómetro total de la sesión
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Temporizador de descanso configurable
  const [restDuration, setRestDuration] = useState(
    routine.exercises[0]?.restSeconds || db.settings.defaultRestSeconds
  );
  const [restRemaining, setRestRemaining] = useState<number | null>(null);

  // Notas generales de la sesión
  const [generalNotes, setGeneralNotes] = useState('');

  // Estado de logs por ejercicio
  const [entries, setEntries] = useState<ExerciseLogEntry[]>(() => {
    // En semanas 1-2 (Adaptación), sugerir 2 series si el usuario no lo ha modificado
    const isAdaptationWeek = db.settings.currentProgramWeek <= 2;

    return routine.exercises.map((cfg) => {
      const ex = db.exercises.find((item) => item.id === cfg.exerciseId)!;
      const progression = calculateSmartProgression(
        ex,
        cfg.targetReps,
        db.workoutLogs,
        todayReadiness,
        db.settings.maxEquipmentWeightKg
      );

      const initialSetsCount = isAdaptationWeek ? Math.min(2, cfg.sets) : cfg.sets;
      const defaultRepsNum = Number(cfg.targetReps.match(/\d+/)?.[0] || 10);

      const sets: SetLog[] = Array.from({ length: initialSetsCount }, (_, idx) => ({
        setNumber: idx + 1,
        weightKg: progression.suggestedWeightKg,
        repsOrSeconds: defaultRepsNum,
        completed: false
      }));

      return {
        exerciseId: cfg.exerciseId,
        equipmentUsed: ex.equipment[0],
        sets,
        rpe: 7,
        techniqueQuality: 'buena',
        notes: ''
      };
    });
  });

  // Reloj global de sesión
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [isPaused]);

  // Temporizador de descanso
  useEffect(() => {
    if (restRemaining === null || restRemaining <= 0) return;
    const timer = setInterval(() => {
      setRestRemaining((prev) => (prev !== null && prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [restRemaining]);

  const currentExId = exerciseIds[currentIndex];
  const currentExercise = db.exercises.find((e) => e.id === currentExId)!;
  const currentConfig = routine.exercises[currentIndex] || {
    exerciseId: currentExId,
    sets: 3,
    targetReps: currentExercise.defaultReps,
    restSeconds: 60
  };
  const currentEntry = entries[currentIndex];

  const progression = calculateSmartProgression(
    currentExercise,
    currentConfig.targetReps,
    db.workoutLogs,
    todayReadiness,
    db.settings.maxEquipmentWeightKg
  );

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const updateSet = (setIdx: number, patch: Partial<SetLog>) => {
    setEntries((prev) =>
      prev.map((entry, idx) => {
        if (idx !== currentIndex) return entry;
        const newSets = entry.sets.map((st, sIdx) =>
          sIdx === setIdx ? { ...st, ...patch } : st
        );
        return { ...entry, sets: newSets };
      })
    );

    // Si acaba de marcar como completada, arrancar descanso automáticamente
    if (patch.completed === true) {
      setRestRemaining(restDuration);
    }
  };

  const addSet = () => {
    setEntries((prev) =>
      prev.map((entry, idx) => {
        if (idx !== currentIndex) return entry;
        const last = entry.sets[entry.sets.length - 1];
        return {
          ...entry,
          sets: [
            ...entry.sets,
            {
              setNumber: entry.sets.length + 1,
              weightKg: last ? last.weightKg : 0,
              repsOrSeconds: last ? last.repsOrSeconds : 10,
              completed: false
            }
          ]
        };
      })
    );
  };

  const removeSet = () => {
    setEntries((prev) =>
      prev.map((entry, idx) => {
        if (idx !== currentIndex || entry.sets.length <= 1) return entry;
        return {
          ...entry,
          sets: entry.sets.slice(0, -1)
        };
      })
    );
  };

  const handleSwapAlternative = (altId: string) => {
    const altEx = db.exercises.find((e) => e.id === altId);
    if (!altEx) return;
    setExerciseIds((prev) => prev.map((id, idx) => (idx === currentIndex ? altId : id)));
    setEntries((prev) =>
      prev.map((entry, idx) =>
        idx === currentIndex
          ? {
              ...entry,
              exerciseId: altId,
              equipmentUsed: altEx.equipment[0]
            }
          : entry
      )
    );
  };

  const handleFinish = () => {
    const log: CompletedWorkoutLog = {
      id: `log-${Date.now()}`,
      date: todayStr,
      sessionId,
      routineId: routine.id,
      routineName: routine.name,
      durationMinutes: Math.max(1, Math.round(elapsedSeconds / 60)),
      preWorkoutReadiness: todayReadiness,
      exercises: entries,
      generalNotes
    };
    onFinishWorkout(log, sessionId);
  };

  const totalCompletedSets = entries.reduce(
    (acc, e) => acc + e.sets.filter((s) => s.completed).length,
    0
  );
  const totalPlannedSets = entries.reduce((acc, e) => acc + e.sets.length, 0);

  return (
    <div className="fixed inset-0 z-50 bg-slate-50 dark:bg-slate-950 flex flex-col overflow-y-auto">
      {/* Barra Superior Fija */}
      <div className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between">
        <button
          onClick={onCancel}
          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500"
          title="Salir sin guardar"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center">
          <p className="text-[11px] font-semibold uppercase text-blue-500">
            Ejercicio {currentIndex + 1} de {exerciseIds.length} · {totalCompletedSets}/{totalPlannedSets} series
          </p>
          <div className="flex items-center justify-center gap-2 text-sm font-mono font-bold">
            <span>{formatClock(elapsedSeconds)}</span>
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="text-xs px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800"
            >
              {isPaused ? <Play className="w-3 h-3 inline" /> : <Pause className="w-3 h-3 inline" />}
            </button>
          </div>
        </div>

        <button
          onClick={handleFinish}
          className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow"
        >
          Finalizar
        </button>
      </div>

      {/* Temporizador de Descanso Flotante */}
      <div className="bg-slate-900 text-white px-4 py-2.5 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-blue-400" />
          <span className="text-xs text-slate-300">Descanso:</span>
          <span
            className={`font-mono font-bold text-base ${
              restRemaining === 0 ? 'text-emerald-400 animate-pulse' : 'text-white'
            }`}
          >
            {restRemaining !== null ? formatClock(restRemaining) : formatClock(restDuration)}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {[45, 60, 75, 90].map((sec) => (
            <button
              key={sec}
              onClick={() => {
                setRestDuration(sec);
                setRestRemaining(sec);
              }}
              className={`text-[11px] px-2 py-1 rounded ${
                restDuration === sec ? 'bg-blue-600 text-white font-semibold' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {sec}s
            </button>
          ))}
          {restRemaining !== null && (
            <button
              onClick={() => setRestRemaining(null)}
              className="text-[11px] px-2 py-1 rounded bg-slate-700 text-slate-200"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Contenido Principal del Ejercicio Actual */}
      <div className="flex-1 max-w-xl w-full mx-auto p-4 space-y-4 pb-28">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-blue-500">{currentExercise.category}</span>
              <h2 className="text-xl font-bold leading-tight">{currentExercise.name}</h2>
            </div>
            <button
              onClick={() => setShowInstructions(!showInstructions)}
              className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-xl bg-blue-500/15 text-blue-500"
            >
              <Info className="w-4 h-4" />
              {showInstructions ? 'Ocultar técnica' : 'Ver técnica'}
            </button>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Objetivo: <strong>{currentEntry.sets.length} series x {currentConfig.targetReps}</strong>
            {currentExercise.isUnilateral && ' (por cada lado)'}
          </p>
        </div>

        {/* Ilustración Técnica */}
        <ExerciseIllustration type={currentExercise.illustration} className="w-full h-32" />

        {/* Instrucciones Desplegables */}
        {showInstructions && (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 text-xs space-y-2.5">
            <p className="font-semibold text-blue-500">Posición inicial:</p>
            <p className="text-slate-600 dark:text-slate-300">{currentExercise.startingPosition}</p>
            <p className="font-semibold text-blue-500">Ejecución paso a paso:</p>
            <ol className="list-decimal pl-4 space-y-1 text-slate-600 dark:text-slate-300">
              {currentExercise.executionSteps.map((st, i) => (
                <li key={i}>{st}</li>
              ))}
            </ol>
            <p className="font-semibold text-amber-500">Seguridad:</p>
            <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
              {currentExercise.safetyTips.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Sugerencia Inteligente de Progresión + Historial Anterior */}
        <div className="rounded-2xl bg-blue-500/10 border border-blue-500/30 p-3.5 text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-blue-500 flex items-center gap-1.5">
              <Award className="w-4 h-4" /> Recomendación de carga
            </span>
            {progression.lastWeightKg !== null && (
              <span className="text-slate-400">
                Anterior: <strong>{progression.lastWeightKg} kg</strong> ({progression.lastRepsSummary})
              </span>
            )}
          </div>
          <p className="text-slate-700 dark:text-slate-200">{progression.message}</p>
          {currentEntry.equipmentUsed === 'Barra larga (unión)' && (
            <p className="text-[11px] text-amber-500 font-medium">
              * Registra solo el peso total de los discos (la barra de unión no suma peso).
            </p>
          )}
        </div>

        {/* Selector de Material y Alternativas */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <select
            value={currentEntry.equipmentUsed}
            onChange={(e) =>
              setEntries((prev) =>
                prev.map((ent, idx) =>
                  idx === currentIndex
                    ? { ...ent, equipmentUsed: e.target.value as EquipmentType }
                    : ent
                )
              )
            }
            className="text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2"
          >
            {currentExercise.equipment.map((eq) => (
              <option key={eq} value={eq}>
                Material: {eq}
              </option>
            ))}
          </select>

          {currentExercise.alternativeIds.length > 0 && (
            <div className="flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
              <select
                value=""
                onChange={(e) => handleSwapAlternative(e.target.value)}
                className="text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-2 text-blue-500"
              >
                <option value="" disabled>
                  Cambiar por alternativa...
                </option>
                {currentExercise.alternativeIds.map((altId) => {
                  const alt = db.exercises.find((e) => e.id === altId);
                  return alt ? (
                    <option key={alt.id} value={alt.id}>
                      {alt.name}
                    </option>
                  ) : null;
                })}
              </select>
            </div>
          )}
        </div>

        {/* Tabla Interactiva de Series (Botones grandes para móvil) */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 space-y-3">
          <div className="grid grid-cols-12 text-[11px] font-semibold uppercase text-slate-400 px-1">
            <span className="col-span-2">Serie</span>
            <span className="col-span-4 text-center">
              {currentExercise.isTimed ? 'Material' : 'Peso (kg)'}
            </span>
            <span className="col-span-4 text-center">
              {currentExercise.isTimed ? 'Segundos' : 'Reps'}
            </span>
            <span className="col-span-2 text-right">Hecho</span>
          </div>

          {currentEntry.sets.map((set, sIdx) => (
            <div
              key={set.setNumber}
              className={`grid grid-cols-12 items-center gap-2 p-2 rounded-xl border transition ${
                set.completed
                  ? 'bg-emerald-500/10 border-emerald-500/40'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
              }`}
            >
              <span className="col-span-2 font-bold text-sm pl-1">#{set.setNumber}</span>

              <div className="col-span-4 flex justify-center">
                {currentExercise.isTimed ? (
                  <span className="text-xs text-slate-400">Corporal</span>
                ) : (
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    max={db.settings.maxEquipmentWeightKg}
                    value={set.weightKg}
                    onChange={(e) =>
                      updateSet(sIdx, {
                        weightKg: Math.min(
                          db.settings.maxEquipmentWeightKg,
                          Math.max(0, Number(e.target.value))
                        )
                      })
                    }
                    className="w-20 text-center font-bold text-base py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                  />
                )}
              </div>

              <div className="col-span-4 flex justify-center">
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={set.repsOrSeconds}
                  onChange={(e) =>
                    updateSet(sIdx, { repsOrSeconds: Math.max(1, Number(e.target.value)) })
                  }
                  className="w-20 text-center font-bold text-base py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                />
              </div>

              <div className="col-span-2 flex justify-end">
                <button
                  onClick={() => updateSet(sIdx, { completed: !set.completed })}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center transition ${
                    set.completed
                      ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  <Check className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>
            </div>
          ))}

          {/* Añadir / Quitar serie */}
          <div className="flex items-center justify-between pt-1">
            <button
              onClick={removeSet}
              disabled={currentEntry.sets.length <= 1}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-rose-500 disabled:opacity-40 px-2 py-1"
            >
              <Minus className="w-3.5 h-3.5" /> Quitar serie
            </button>
            <button
              onClick={addSet}
              className="flex items-center gap-1 text-xs font-semibold text-blue-500 px-2 py-1"
            >
              <Plus className="w-3.5 h-3.5" /> Añadir serie
            </button>
          </div>
        </div>

        {/* Dificultad Percibida (RPE) y Calidad Técnica */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="font-semibold">Dificultad percibida (RPE 1-10)</span>
              <span className="font-bold text-blue-500">{currentEntry.rpe} / 10</span>
            </div>
            <input
              type="range"
              min={4}
              max={10}
              value={currentEntry.rpe}
              onChange={(e) =>
                setEntries((prev) =>
                  prev.map((ent, idx) =>
                    idx === currentIndex ? { ...ent, rpe: Number(e.target.value) } : ent
                  )
                )
              }
              className="w-full accent-blue-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>4 (Muy fácil)</span>
              <span>7 (Óptimo)</span>
              <span>10 (Máximo)</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs font-semibold">Calidad técnica:</span>
            <div className="flex gap-1.5">
              {(['buena', 'mejorable', 'fatiga'] as const).map((q) => (
                <button
                  key={q}
                  onClick={() =>
                    setEntries((prev) =>
                      prev.map((ent, idx) =>
                        idx === currentIndex ? { ...ent, techniqueQuality: q } : ent
                      )
                    )
                  }
                  className={`text-xs px-2.5 py-1 rounded-lg capitalize border ${
                    currentEntry.techniqueQuality === q
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-300 dark:border-slate-700 text-slate-400'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            placeholder="Nota personal de este ejercicio (ej. usar 10 kg próxima vez)..."
            value={currentEntry.notes || ''}
            onChange={(e) =>
              setEntries((prev) =>
                prev.map((ent, idx) =>
                  idx === currentIndex ? { ...ent, notes: e.target.value } : ent
                )
              )
            }
            className="w-full text-xs rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2.5"
          />
        </div>

        {/* Comentario final si es el último ejercicio */}
        {currentIndex === exerciseIds.length - 1 && (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <label className="text-xs font-semibold">Sensaciones generales de la sesión</label>
            <textarea
              rows={2}
              placeholder="¿Cómo sientes las piernas para tu próximo día de running?"
              value={generalNotes}
              onChange={(e) => setGeneralNotes(e.target.value)}
              className="w-full text-xs rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5"
            />
          </div>
        )}
      </div>

      {/* Navegación Inferior entre Ejercicios */}
      <div className="fixed bottom-0 inset-x-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-3">
        <button
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
          className="flex-1 py-3 rounded-xl bg-slate-200 dark:bg-slate-800 disabled:opacity-40 font-semibold text-sm flex items-center justify-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" /> Anterior
        </button>

        {currentIndex < exerciseIds.length - 1 ? (
          <button
            onClick={() => setCurrentIndex((i) => Math.min(exerciseIds.length - 1, i + 1))}
            className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm flex items-center justify-center gap-1"
          >
            Siguiente <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleFinish}
            className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-bold text-sm"
          >
            Guardar Sesión
          </button>
        )}
      </div>
    </div>
  );
};
