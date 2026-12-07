import React, { useState } from 'react';
import {
  Plus,
  CheckCircle2,
  Clock,
  Trash2,
  Calendar as CalendarIcon,
  AlertTriangle,
  Play,
  RotateCcw
} from 'lucide-react';
import {
  ActivityType,
  AppDatabase,
  RunningSubType,
  ScheduledSession,
  SessionStatus
} from '../types/workout';
import { detectScheduleConflicts } from '../utils/scheduleAdvisor';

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

  // Estado formulario nueva sesión
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newType, setNewType] = useState<ActivityType>('strength');
  const [newRoutineId, setNewRoutineId] = useState(db.routines[0]?.id || 'routine-a');
  const [newRunType, setNewRunType] = useState<RunningSubType>('easy');
  const [newTitle, setNewTitle] = useState('');
  const [newDuration, setNewDuration] = useState(35);

  const conflicts = detectScheduleConflicts(db.schedule, db.routines);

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

  const handleStatusChange = (id: string, status: SessionStatus) => {
    const updated = db.schedule.map((s) => (s.id === id ? { ...s, status } : s));
    onUpdateSchedule(updated);
  };

  const handleDateChange = (id: string, date: string) => {
    const updated = db.schedule.map((s) => (s.id === id ? { ...s, date } : s));
    onUpdateSchedule(updated);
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

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    let finalTitle = newTitle.trim();
    if (!finalTitle) {
      if (newType === 'strength') {
        finalTitle = db.routines.find((r) => r.id === newRoutineId)?.name || 'Entrenamiento de Fuerza';
      } else if (newType === 'running') {
        finalTitle =
          newRunType === 'quality'
            ? 'Running: Entrenamiento de calidad'
            : newRunType === 'long'
            ? 'Running: Rodaje largo'
            : 'Running: Rodaje suave';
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
      runningSubType: newType === 'running' ? newRunType : undefined
    };

    onUpdateSchedule([...db.schedule, created]);
    setNewTitle('');
    setShowAddModal(false);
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
            <AlertTriangle className="w-4 h-4" /> Control de sobrecarga en piernas
          </div>
          {conflicts.map((c, idx) => (
            <p key={idx} className="text-slate-600 dark:text-slate-300">
              • {c.message}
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
                </div>

                {sessions.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">Sin sesiones programadas</p>
                ) : (
                  <div className="space-y-3">
                    {sessions.map((session) => (
                      <div
                        key={session.id}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span
                              className={`inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded mb-1 ${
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
                            <h4 className="font-semibold text-sm">{session.title}</h4>
                          </div>

                          <button
                            onClick={() => handleDelete(session.id)}
                            className="text-slate-400 hover:text-rose-500 p-1"
                            title="Eliminar sesión"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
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
                              onChange={(e) => handleDurationChange(session.id, Number(e.target.value))}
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
                    ))}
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
            {/* Espacios vacíos inicio de mes */}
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
                          s.status === 'completed'
                            ? 'ring-2 ring-emerald-400'
                            : ''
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
              <label className="block text-xs font-medium text-slate-400 mb-1">Tipo de actividad</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as ActivityType)}
                className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5 text-sm"
              >
                <option value="strength">Fuerza en casa</option>
                <option value="running">Running (Plan externo)</option>
                <option value="rest">Descanso / Movilidad</option>
              </select>
            </div>

            {newType === 'strength' && (
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Rutina de fuerza</label>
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
                <label className="block text-xs font-medium text-slate-400 mb-1">Tipo de rodaje</label>
                <select
                  value={newRunType}
                  onChange={(e) => setNewRunType(e.target.value as RunningSubType)}
                  className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5 text-sm"
                >
                  <option value="easy">Rodaje suave (~5:50 min/km)</option>
                  <option value="quality">Entrenamiento de calidad / series</option>
                  <option value="long">Rodaje largo</option>
                </select>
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
                <label className="block text-xs font-medium text-slate-400 mb-1">Duración (min)</label>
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
                placeholder="Ej. Fuerza A adaptada"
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
    </div>
  );
};
