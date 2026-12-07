import React, { useState, useEffect } from 'react';
import {
  Home,
  Calendar,
  Dumbbell,
  BookOpen,
  TrendingUp,
  Settings,
  Play,
  Plus,
  Clock
} from 'lucide-react';
import {
  AppDatabase,
  CompletedWorkoutLog,
  ReadinessLevel,
  ScheduledSession,
  WorkoutRoutine
} from './types/workout';
import { StorageService } from './services/storage';
import { Dashboard } from './components/Dashboard';
import { CalendarView } from './components/CalendarView';
import { ActiveWorkout } from './components/ActiveWorkout';
import { ExerciseLibrary } from './components/ExerciseLibrary';
import { ProgressView } from './components/ProgressView';
import { SettingsView } from './components/SettingsView';

type TabKey = 'dashboard' | 'calendar' | 'workouts' | 'exercises' | 'progress' | 'settings';

export function App() {
  const [db, setDb] = useState<AppDatabase>(() => StorageService.load());
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');

  // Estado para el Modo Entrenamiento Activo
  const [activeSession, setActiveSession] = useState<{
    routine: WorkoutRoutine;
    sessionId?: string;
  } | null>(null);

  // Estado para crear nueva rutina personalizada
  const [showNewRoutineModal, setShowNewRoutineModal] = useState(false);
  const [customRoutineName, setCustomRoutineName] = useState('');
  const [customRoutineSub, setCustomRoutineSub] = useState('');
  const [selectedExIdsForNew, setSelectedExIdsForNew] = useState<string[]>([
    'ex-goblet-squat',
    'ex-dumbbell-row',
    'ex-plank'
  ]);

  // Sincronizar tema oscuro/claro en el documento
  useEffect(() => {
    const root = document.documentElement;
    if (db.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [db.settings.theme]);

  const persistDb = (nextDb: AppDatabase) => {
    setDb(nextDb);
    StorageService.save(nextDb);
  };

  const handleStartWorkout = (routineId: string, sessionId?: string) => {
    const found = db.routines.find((r) => r.id === routineId);
    if (found) {
      setActiveSession({ routine: found, sessionId });
    }
  };

  const handleFinishWorkout = (log: CompletedWorkoutLog, sessionId?: string) => {
    const updatedSchedule = sessionId
      ? db.schedule.map((s) => (s.id === sessionId ? { ...s, status: 'completed' as const } : s))
      : db.schedule;

    persistDb({
      ...db,
      workoutLogs: [...db.workoutLogs, log],
      schedule: updatedSchedule
    });
    setActiveSession(null);
    setActiveTab('progress');
  };

  const handleUpdateReadiness = (level: ReadinessLevel) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const filtered = db.readinessHistory.filter((r) => r.date !== todayStr);
    persistDb({
      ...db,
      readinessHistory: [...filtered, { date: todayStr, level }]
    });
  };

  const handleCompleteRunningSession = (sessionId: string) => {
    const updatedSchedule = db.schedule.map((s) =>
      s.id === sessionId ? { ...s, status: 'completed' as const } : s
    );
    persistDb({ ...db, schedule: updatedSchedule });
  };

  const handleUpdateSchedule = (newSchedule: ScheduledSession[]) => {
    persistDb({ ...db, schedule: newSchedule });
  };

  const handleAddExerciseToRoutine = (routineId: string, exerciseId: string) => {
    const ex = db.exercises.find((e) => e.id === exerciseId);
    if (!ex) return;
    const updatedRoutines = db.routines.map((r) => {
      if (r.id !== routineId) return r;
      if (r.exercises.some((item) => item.exerciseId === exerciseId)) return r;
      return {
        ...r,
        exercises: [
          ...r.exercises,
          {
            exerciseId,
            sets: ex.defaultSets,
            targetReps: ex.defaultReps,
            restSeconds: 60
          }
        ]
      };
    });
    persistDb({ ...db, routines: updatedRoutines });
  };

  const handleCreateCustomRoutine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customRoutineName.trim() || selectedExIdsForNew.length === 0) return;

    const newRoutine: WorkoutRoutine = {
      id: `routine-${Date.now()}`,
      name: customRoutineName.trim(),
      subtitle: customRoutineSub.trim() || 'Rutina personalizada en casa',
      focus: 'full',
      estimatedMinutes: selectedExIdsForNew.length * 6,
      exercises: selectedExIdsForNew.map((id) => {
        const ex = db.exercises.find((item) => item.id === id)!;
        return {
          exerciseId: id,
          sets: ex.defaultSets,
          targetReps: ex.defaultReps,
          restSeconds: 60
        };
      })
    };

    persistDb({
      ...db,
      routines: [...db.routines, newRoutine]
    });
    setCustomRoutineName('');
    setCustomRoutineSub('');
    setShowNewRoutineModal(false);
  };

  if (activeSession) {
    return (
      <ActiveWorkout
        routine={activeSession.routine}
        sessionId={activeSession.sessionId}
        db={db}
        onFinishWorkout={handleFinishWorkout}
        onCancel={() => setActiveSession(null)}
      />
    );
  }

  return (
    <div className="min-h-screen max-w-xl mx-auto px-4 pt-5">
      {activeTab === 'dashboard' && (
        <Dashboard
          db={db}
          onStartWorkout={handleStartWorkout}
          onUpdateReadiness={handleUpdateReadiness}
          onCompleteRunningSession={handleCompleteRunningSession}
          onNavigate={setActiveTab}
        />
      )}

      {activeTab === 'calendar' && (
        <CalendarView
          db={db}
          onUpdateSchedule={handleUpdateSchedule}
          onStartWorkout={handleStartWorkout}
        />
      )}

      {activeTab === 'workouts' && (
        <div className="space-y-4 pb-24">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Mis Rutinas</h1>
              <p className="text-xs text-slate-500">Sesiones de fuerza de 30-40 min</p>
            </div>
            <button
              onClick={() => setShowNewRoutineModal(true)}
              className="flex items-center gap-1 bg-blue-600 text-white text-xs font-semibold px-3.5 py-2.5 rounded-xl"
            >
              <Plus className="w-4 h-4" /> Nueva rutina
            </button>
          </div>

          {db.routines.map((routine) => (
            <div
              key={routine.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-bold text-base">{routine.name}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{routine.subtitle}</p>
                </div>
                <span className="text-xs text-slate-400 flex items-center gap-1 shrink-0">
                  <Clock className="w-3.5 h-3.5" /> {routine.estimatedMinutes}m
                </span>
              </div>

              <div className="space-y-1.5 pt-1">
                {routine.exercises.map((item, idx) => {
                  const ex = db.exercises.find((e) => e.id === item.exerciseId);
                  return (
                    <div
                      key={`${item.exerciseId}-${idx}`}
                      className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-950"
                    >
                      <span className="font-medium">{ex?.name || item.exerciseId}</span>
                      <span className="text-slate-400">
                        {item.sets} x {item.targetReps}
                      </span>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={() => handleStartWorkout(routine.id)}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm py-3 rounded-xl transition"
              >
                <Play className="w-4 h-4 fill-current" /> Iniciar esta rutina
              </button>
            </div>
          ))}

          {/* Modal Crear Rutina Personalizada */}
          {showNewRoutineModal && (
            <div className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-4">
              <form
                onSubmit={handleCreateCustomRoutine}
                className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-800 p-5 space-y-4"
              >
                <h3 className="text-lg font-bold">Crear Rutina Personalizada</h3>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Nombre de la rutina</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Fuerza Express Core + Glúteo"
                    value={customRoutineName}
                    onChange={(e) => setCustomRoutineName(e.target.value)}
                    className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Descripción breve</label>
                  <input
                    type="text"
                    placeholder="Ej. Sesión ligera de 25 min"
                    value={customRoutineSub}
                    onChange={(e) => setCustomRoutineSub(e.target.value)}
                    className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">
                    Selecciona los ejercicios ({selectedExIdsForNew.length}):
                  </label>
                  <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                    {db.exercises.map((ex) => {
                      const checked = selectedExIdsForNew.includes(ex.id);
                      return (
                        <label
                          key={ex.id}
                          className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-100 dark:bg-slate-800/70 text-xs cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setSelectedExIdsForNew((prev) =>
                                checked ? prev.filter((id) => id !== ex.id) : [...prev, ex.id]
                              )
                            }
                            className="accent-blue-600"
                          />
                          <span className="font-medium">{ex.name}</span>
                          <span className="text-slate-400 ml-auto">{ex.category}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowNewRoutineModal(false)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-sm"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold"
                  >
                    Crear Rutina
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {activeTab === 'exercises' && (
        <ExerciseLibrary db={db} onAddExerciseToRoutine={handleAddExerciseToRoutine} />
      )}

      {activeTab === 'progress' && (
        <ProgressView
          db={db}
          onClearDemoLogs={() => persistDb(StorageService.clearDemoLogs(db))}
        />
      )}

      {activeTab === 'settings' && <SettingsView db={db} onUpdateDb={persistDb} />}

      {/* Barra de Navegación Inferior Móvil */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-xl mx-auto grid grid-cols-6 py-2 px-1">
          {[
            { key: 'dashboard', label: 'Inicio', icon: Home },
            { key: 'calendar', label: 'Agenda', icon: Calendar },
            { key: 'workouts', label: 'Rutinas', icon: Dumbbell },
            { key: 'exercises', label: 'Ejercicios', icon: BookOpen },
            { key: 'progress', label: 'Progreso', icon: TrendingUp },
            { key: 'settings', label: 'Ajustes', icon: Settings }
          ].map(({ key, label, icon: Icon }) => {
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key as TabKey)}
                className={`flex flex-col items-center justify-center gap-1 py-1 rounded-xl transition ${
                  isActive ? 'text-blue-500' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
