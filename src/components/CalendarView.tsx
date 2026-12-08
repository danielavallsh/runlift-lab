import React, { useMemo, useState } from 'react';
import {
  Plus,
  CheckCircle2,
  Clock,
  Trash2,
  Calendar as CalendarIcon,
  AlertTriangle,
  Play,
  RotateCcw,
  Edit2
} from 'lucide-react';
import {
  ActivityType,
  AppDatabase,
  RunningSubType,
  ScheduledSession,
  SessionStatus
} from '../types/workout';
import { RUN_SUBTYPES, RUN_SUBTYPE_LIST } from '../data/runSubtypes';
import {
  detectScheduleConflicts,
  optimizeRemainingWeek,
  OptimizationResult
} from '../utils/scheduleOptimizer';

interface CalendarViewProps {
  db: AppDatabase;
  onUpdateSchedule: (newSchedule: ScheduledSession[]) => void;
  onStartWorkout: (routineId: string, sessionId: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  db,
  onUpdateSchedule,
  onStartWorkout
}) => {
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [showAddModal, setShowAddModal] = useState(false);

  // Estado para editar una sesión existente
  const [editingSession, setEditingSession] = useState<ScheduledSession | null>(null);

  // Estado para propuesta de reajuste semanal
  const [pendingOptimization, setPendingOptimization] =
    useState<OptimizationResult | null>(null);

  // Estado formulario nueva sesión
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newType, setNewType] = useState<ActivityType>('strength');
  const [newRoutineId, setNewRoutineId] = useState(db.routines[0]?.id || 'routine-a');
  const [newRunType, setNewRunType] = useState<RunningSubType>('rodaje');
  const [newTitle, setNewTitle] = useState('');
  const [newDuration, setNewDuration] = useState(45);

  const conflicts = useMemo(
    () => detectScheduleConflicts(db.schedule, db.routines),
    [db.schedule, db.routines]
  );

  // Obtener los 7 días de la semana actual
  const now = new Date();
  const day = now.getDay();
  const diffToMon = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(new Date().setDate(diffToMon));

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.toISOString().split('T')[0];
  });

  // Obtener días del mes actual para vista mensual
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthDates = Array.from({ length: daysInMonth }, (_, i) => {
    const d = new Date(year, month, i + 1);
    return d.toISOString().split('T')[0];
  });

  // Evalúa si tras cambiar una fecha/sesión conviene proponer reajuste semanal
  const evaluateScheduleChange = (nextSchedule: ScheduledSession[], targetDate: string) => {
    const result = optimizeRemainingWeek(nextSchedule, targetDate, db.routines);
    if (result.changed && result.conflictsBefore.length > 0) {
      setPendingOptimization(result);
    } else {
      setPendingOptimization(null);
    }
  };

  const handleStatusChange = (id: string, status: SessionStatus) => {
    const updated = db.schedule.map((s) => (s.id === id ? { ...s, status } : s));
    onUpdateSchedule(updated);
  };

  const handleDateChange = (id: string, date: string) => {
    if (!date) return;
    const updated = db.schedule.map((s) => (s.id === id ? { ...s, date } : s));
    onUpdateSchedule(updated);
    evaluateScheduleChange(updated, date);
  };

  const handleDurationChange = (id: string, durationMinutes: number) => {
    const updated = db.schedule.map((s) =>
      s.id === id ? { ...s, durationMinutes: Math.max(0, durationMinutes) } : s
    );
    onUpdateSchedule(updated);
  };

  const handleDelete = (id: string) => {
    onUpdateSchedule(db.schedule.filter((s) => s.id !== id));
  };

  const handleTypeSelectInCreate = (type: ActivityType) => {
    setNewType(type);
    if (type === 'running') {
      setNewDuration(RUN_SUBTYPES[newRunType].defaultDurationMin);
    } else if (type === 'strength') {
      const routine = db.routines.find((r) => r.id === newRoutineId);
      setNewDuration(routine?.estimatedMinutes ?? 40);
    } else {
      setNewDuration(20);
    }
  };

  const handleRunSubtypeSelectInCreate = (subType: RunningSubType) => {
    setNewRunType(subType);
    setNewDuration(RUN_SUBTYPES[subType].defaultDurationMin);
  };

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    let finalTitle = newTitle.trim();
    if (!finalTitle) {
      if (newType === 'strength') {
        finalTitle =
          db.routines.find((r) => r.id === newRoutineId)?.name ||
          'Entrenamiento de Fuerza';
      } else if (newType === 'running') {
        finalTitle = `Running: ${RUN_SUBTYPES[newRunType].label}`;
      } else {
        finalTitle = 'Descanso / Movilidad';
      }
    }

    const created: ScheduledSession = {
      id: `sched-${Date.now()}`,
      date: newDate,
      type: newType,
      title: finalTitle,
      durationMinutes: newDuration,
      status: 'pending',
      routineId: newType === 'strength' ? newRoutineId : undefined,
      runningSubType: newType === 'running' ? newRunType : undefined,
      fatigueScore:
        newType === 'running' ? RUN_SUBTYPES[newRunType].fatigueScore : undefined
    };

    const nextSchedule = [...db.schedule, created];
    onUpdateSchedule(nextSchedule);
    setNewTitle('');
    setShowAddModal(false);
    evaluateScheduleChange(nextSchedule, newDate);
  };

  const handleSaveEditedSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSession) return;

    const cleanTitle = editingSession.title.trim();
    let resolvedTitle = cleanTitle;
    if (!resolvedTitle) {
      if (editingSession.type === 'strength') {
        resolvedTitle =
          db.routines.find((r) => r.id === editingSession.routineId)?.name ||
          'Entrenamiento de Fuerza';
      } else if (editingSession.type === 'running') {
        const sub = editingSession.runningSubType ?? 'rodaje';
        resolvedTitle = `Running: ${RUN_SUBTYPES[sub].label}`;
      } else {
        resolvedTitle = 'Descanso / Movilidad';
      }
    }

    const normalizedSession: ScheduledSession = {
      ...editingSession,
      title: resolvedTitle,
      routineId:
        editingSession.type === 'strength'
          ? editingSession.routineId || db.routines[0]?.id
          : undefined,
      runningSubType:
        editingSession.type === 'running'
          ? editingSession.runningSubType || 'rodaje'
          : undefined,
      fatigueScore:
        editingSession.type === 'running'
          ? RUN_SUBTYPES[editingSession.runningSubType || 'rodaje'].fatigueScore
          : undefined
    };

    const nextSchedule = db.schedule.map((s) =>
      s.id === normalizedSession.id ? normalizedSession : s
    );

    onUpdateSchedule(nextSchedule);
    setEditingSession(null);
    evaluateScheduleChange(nextSchedule, normalizedSession.date);
  };

  const handleAcceptOptimization = () => {
    if (!pendingOptimization) return;
    onUpdateSchedule(pendingOptimization.updatedSchedule);
    setPendingOptimization(null);
  };

  const handleDismissOptimization = () => {
    setPendingOptimization(null);
  };

  return (
    <div className="space-y-5 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Calendario</h1>
          <p className="text-xs text-slate-500">Coordina fuerza, running y descanso</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3.5 py-2.5 rounded-xl shadow-sm"
        >
          <Plus className="w-4 h-4" /> Añadir sesión
        </button>
      </div>

      {/* Selector Vista Semanal / Mensual */}
      <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-200/80 dark:bg-slate-900 border border-slate-300/50 dark:border-slate-800">
        <button
          onClick={() => setViewMode('week')}
          className={`py-2 text-xs font-semibold rounded-lg transition ${
            viewMode === 'week'
              ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm'
              : 'text-slate-500'
          }`}
        >
          Vista Semanal
        </button>
        <button
          onClick={() => setViewMode('month')}
          className={`py-2 text-xs font-semibold rounded-lg transition ${
            viewMode === 'month'
              ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm'
              : 'text-slate-500'
          }`}
        >
          Vista Mensual
        </button>
      </div>

      {/* Alertas globales */}
      {conflicts.length > 0 && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-amber-500">
            <AlertTriangle className="w-4 h-4" /> Control de sobrecarga y fatiga
          </div>
          {conflicts.map((c, idx) => (
            <p key={`${c.sessionId}-${idx}`} className="text-slate-600 dark:text-slate-300">
              - {c.reason}
            </p>
          ))}
        </div>
      )}

      {viewMode === 'week' ? (
        <div className="space-y-3">
          {weekDates.map((dateStr) => {
            const sessions = db.schedule.filter((s) => s.date === dateStr);
            const isToday = dateStr === new Date().toISOString().split('T')[0];
            const label = new Date(dateStr + 'T12:00:00').toLocaleDateString('es-ES', {
              weekday: 'long',
              day: 'numeric',
              month: 'short'
            });

            return (
              <div
                key={dateStr}
                className={`rounded-2xl border p-4 transition ${
                  isToday
                    ? 'bg-blue-500/5 border-blue-500/40'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold uppercase tracking-wide capitalize flex items-center gap-2">
                    {label}
                    {isToday && (
                      <span className="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded-full">
                        Hoy
                      </span>
                    )}
                  </span>
                  <button
                    onClick={() => {
                      setNewDate(dateStr);
                      setShowAddModal(true);
                    }}
                    className="text-[11px] font-medium text-blue-500 hover:text-blue-400"
                  >
                    + Añadir
                  </button>
                </div>

                {sessions.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">Sin sesiones programadas</p>
                ) : (
                  <div className="space-y-3">
                    {sessions.map((session) => {
                      const runMeta =
                        session.type === 'running' && session.runningSubType
                          ? RUN_SUBTYPES[session.runningSubType]
                          : undefined;

                      return (
                        <div
                          key={session.id}
                          className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                <span
                                  className={`inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                                    session.type === 'strength'
                                      ? 'bg-blue-500/15 text-blue-500'
                                      : session.type === 'running'
                                      ? 'bg-emerald-500/15 text-emerald-500'
                                      : 'bg-slate-500/15 text-slate-400'
                                  }`}
                                >
                                  {session.type === 'strength'
                                    ? 'Fuerza'
                                    : session.type === 'running'
                                    ? 'Running'
                                    : 'Descanso'}
                                </span>

                                {runMeta && (
                                  <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                    {runMeta.shortLabel}
                                  </span>
                                )}
                              </div>
                              <h4 className="font-semibold text-sm">{session.title}</h4>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => setEditingSession({ ...session })}
                                className="text-slate-400 hover:text-blue-500 p-1"
                                title="Editar sesión"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(session.id)}
                                className="text-slate-400 hover:text-rose-500 p-1"
                                title="Eliminar sesión"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Controles rápidos: Mover fecha, duración, estado */}
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <label className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2 py-1 rounded-lg">
                              <CalendarIcon className="w-3.5 h-3.5 text-slate-400" />
                              <input
                                type="date"
                                value={session.date}
                                onChange={(e) => handleDateChange(session.id, e.target.value)}
                                className="bg-transparent text-xs focus:outline-none"
                              />
                            </label>

                            <label className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2 py-1 rounded-lg">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              <input
                                type="number"
                                min={0}
                                max={240}
                                value={session.durationMinutes}
                                onChange={(e) =>
                                  handleDurationChange(session.id, Number(e.target.value))
                                }
                                className="w-10 bg-transparent text-xs focus:outline-none"
                              />
                              <span className="text-slate-400">min</span>
                            </label>
                          </div>

                          {/* Acciones de estado */}
                          <div className="flex flex-wrap gap-2 pt-1">
                            {session.type === 'strength' && session.routineId && (
                              <button
                                onClick={() => onStartWorkout(session.routineId!, session.id)}
                                className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-600 text-white"
                              >
                                <Play className="w-3.5 h-3.5 fill-current" /> Entrenar
                              </button>
                            )}

                            <button
                              onClick={() =>
                                handleStatusChange(
                                  session.id,
                                  session.status === 'completed' ? 'pending' : 'completed'
                                )
                              }
                              className={`flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg border ${
                                session.status === 'completed'
                                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-500'
                                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {session.status === 'completed' ? 'Completada' : 'Completar'}
                            </button>

                            {session.status !== 'completed' && (
                              <button
                                onClick={() =>
                                  handleStatusChange(
                                    session.id,
                                    session.status === 'postponed' ? 'pending' : 'postponed'
                                  )
                                }
                                className={`flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg border ${
                                  session.status === 'postponed'
                                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-500'
                                    : 'border-slate-300 dark:border-slate-700 text-slate-500'
                                }`}
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                {session.status === 'postponed' ? 'Pospuesta' : 'Posponer'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Vista Mensual */
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
          <h3 className="font-bold text-sm capitalize mb-3">
            {now.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
          </h3>
          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-slate-400 mb-2">
            <span>L</span>
            <span>M</span>
            <span>X</span>
            <span>J</span>
            <span>V</span>
            <span>S</span>
            <span>D</span>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({
              length: (new Date(year, month, 1).getDay() + 6) % 7
            }).map((_, i) => (
              <div key={`empty-${i}`} className="h-14" />
            ))}
            {monthDates.map((dateStr) => {
              const dayNum = Number(dateStr.split('-')[2]);
              const daySessions = db.schedule.filter((s) => s.date === dateStr);
              const isToday = dateStr === new Date().toISOString().split('T')[0];

              return (
                <div
                  key={dateStr}
                  className={`h-14 rounded-xl border p-1 flex flex-col justify-between ${
                    isToday
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40'
                  }`}
                >
                  <span className="text-[11px] font-semibold">{dayNum}</span>
                  <div className="flex flex-wrap gap-1">
                    {daySessions.map((s) => (
                      <span
                        key={s.id}
                        title={s.title}
                        className={`w-2 h-2 rounded-full ${
                          s.status === 'completed' ? 'ring-2 ring-emerald-400' : ''
                        } ${
                          s.type === 'strength'
                            ? 'bg-blue-500'
                            : s.type === 'running'
                            ? 'bg-emerald-500'
                            : 'bg-slate-400'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex gap-4 mt-4 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Fuerza
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Running
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400" /> Descanso
            </span>
          </div>
        </div>
      )}

      {/* Modal Añadir Sesión */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-4">
          <form
            onSubmit={handleCreateSession}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-800 p-5 space-y-4"
          >
            <h3 className="text-lg font-bold">Añadir entrenamiento al calendario</h3>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Tipo de actividad
              </label>
              <select
                value={newType}
                onChange={(e) => handleTypeSelectInCreate(e.target.value as ActivityType)}
                className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5 text-sm"
              >
                <option value="strength">Fuerza en casa</option>
                <option value="running">Running</option>
                <option value="rest">Descanso / Movilidad</option>
              </select>
            </div>

            {newType === 'strength' && (
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Rutina de fuerza
                </label>
                <select
                  value={newRoutineId}
                  onChange={(e) => setNewRoutineId(e.target.value)}
                  className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5 text-sm"
                >
                  {db.routines.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {newType === 'running' && (
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Tipo de carrera
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {RUN_SUBTYPE_LIST.map((sub) => (
                    <button
                      type="button"
                      key={sub.id}
                      onClick={() => handleRunSubtypeSelectInCreate(sub.id)}
                      className={`p-2 rounded-xl border text-left transition ${
                        newRunType === sub.id
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                          : 'border-slate-700 bg-slate-800/60 text-slate-300'
                      }`}
                    >
                      <div className="text-xs font-semibold">{sub.shortLabel}</div>
                      <div className="text-[10px] text-slate-400">
                        ~{sub.defaultDurationMin} min · Fatiga {sub.fatigueScore}/4
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Fecha</label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  required
                  className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Duración (min)
                </label>
                <input
                  type="number"
                  min={5}
                  max={240}
                  value={newDuration}
                  onChange={(e) => setNewDuration(Number(e.target.value))}
                  required
                  className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Nombre personalizado (opcional)
              </label>
              <input
                type="text"
                placeholder="Ej. Series 6x1000m"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5 text-sm"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-sm font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold"
              >
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Editar Sesión Existente */}
      {editingSession && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-4">
          <form
            onSubmit={handleSaveEditedSession}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-800 p-5 space-y-4"
          >
            <h3 className="text-lg font-bold">Editar sesión</h3>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Tipo de actividad
              </label>
              <select
                value={editingSession.type}
                onChange={(e) => {
                  const nextType = e.target.value as ActivityType;
                  setEditingSession({
                    ...editingSession,
                    type: nextType,
                    title: '',
                    routineId:
                      nextType === 'strength'
                        ? editingSession.routineId || db.routines[0]?.id
                        : undefined,
                    runningSubType:
                      nextType === 'running'
                        ? editingSession.runningSubType || 'rodaje'
                        : undefined,
                    durationMinutes:
                      nextType === 'running'
                        ? RUN_SUBTYPES[editingSession.runningSubType || 'rodaje']
                            .defaultDurationMin
                        : editingSession.durationMinutes
                  });
                }}
                className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5 text-sm"
              >
                <option value="strength">Fuerza en casa</option>
                <option value="running">Running</option>
                <option value="rest">Descanso / Movilidad</option>
              </select>
            </div>

            {editingSession.type === 'strength' && (
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Rutina de fuerza
                </label>
                <select
                  value={editingSession.routineId || db.routines[0]?.id || ''}
                  onChange={(e) =>
                    setEditingSession({
                      ...editingSession,
                      routineId: e.target.value,
                      title: ''
                    })
                  }
                  className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5 text-sm"
                >
                  {db.routines.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {editingSession.type === 'running' && (
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Tipo de carrera
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {RUN_SUBTYPE_LIST.map((sub) => {
                    const active = (editingSession.runningSubType || 'rodaje') === sub.id;
                    return (
                      <button
                        type="button"
                        key={sub.id}
                        onClick={() =>
                          setEditingSession({
                            ...editingSession,
                            runningSubType: sub.id,
                            durationMinutes: sub.defaultDurationMin,
                            title: ''
                          })
                        }
                        className={`p-2 rounded-xl border text-left transition ${
                          active
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                            : 'border-slate-700 bg-slate-800/60 text-slate-300'
                        }`}
                      >
                        <div className="text-xs font-semibold">{sub.shortLabel}</div>
                        <div className="text-[10px] text-slate-400">
                          ~{sub.defaultDurationMin} min · Fatiga {sub.fatigueScore}/4
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Fecha</label>
                <input
                  type="date"
                  value={editingSession.date}
                  onChange={(e) =>
                    setEditingSession({ ...editingSession, date: e.target.value })
                  }
                  required
                  className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Duración (min)
                </label>
                <input
                  type="number"
                  min={5}
                  max={240}
                  value={editingSession.durationMinutes}
                  onChange={(e) =>
                    setEditingSession({
                      ...editingSession,
                      durationMinutes: Number(e.target.value)
                    })
                  }
                  required
                  className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Título</label>
              <input
                type="text"
                placeholder="Se rellena automáticamente si lo dejas vacío"
                value={editingSession.title}
                onChange={(e) =>
                  setEditingSession({ ...editingSession, title: e.target.value })
                }
                className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5 text-sm"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingSession(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-sm font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold"
              >
                Guardar cambios
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Confirmación Reajuste Semanal */}
      {pendingOptimization && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-xl">
            <h3 className="text-lg font-semibold">¿Reajustar el resto de la semana?</h3>
            <p className="mt-1.5 text-sm text-slate-300">
              El cambio realizado genera{' '}
              <strong>{pendingOptimization.conflictsBefore.length}</strong>{' '}
              {pendingOptimization.conflictsBefore.length === 1
                ? 'posible choque de carga'
                : 'posibles choques de carga'}{' '}
              en los próximos días:
            </p>

            <ul className="mt-3 space-y-2 rounded-xl bg-slate-800/80 p-3 text-xs text-slate-200">
              {pendingOptimization.conflictsBefore.map((conflict, idx) => (
                <li
                  key={`${conflict.sessionId}-${idx}`}
                  className="flex gap-2"
                >
                  <span className="font-mono text-amber-400">
                    {conflict.date.slice(5)}
                  </span>
                  <span>{conflict.reason}</span>
                </li>
              ))}
            </ul>

            <p className="mt-3 text-xs text-slate-400">
              Se moverán{' '}
              <strong>{pendingOptimization.movedSessionIds.length}</strong>{' '}
              {pendingOptimization.movedSessionIds.length === 1
                ? 'sesión pendiente'
                : 'sesiones pendientes'}{' '}
              hasta el domingo para equilibrar descanso, running y fuerza. Conflictos
              restantes tras el ajuste:{' '}
              <strong>{pendingOptimization.conflictsAfter.length}</strong>.
            </p>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={handleDismissOptimization}
                className="rounded-xl border border-slate-600 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
              >
                No, dejar así
              </button>
              <button
                type="button"
                onClick={handleAcceptOptimization}
                className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Sí, reajustar semana
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
