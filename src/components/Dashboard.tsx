import React from 'react';
import {
  Play,
  Calendar,
  CheckCircle2,
  Clock,
  Activity,
  AlertTriangle,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import {
  AppDatabase,
  ReadinessLevel,
  ScheduledSession
} from '../types/workout';
import { EIGHT_WEEK_PHASES } from '../data/initialProgram';
import { RUN_SUBTYPES } from '../data/runSubtypes';
import { detectScheduleConflicts, getReadinessRecommendation } from '../utils/scheduleAdvisor';

interface DashboardProps {
  db: AppDatabase;
  onStartWorkout: (routineId: string, sessionId?: string) => void;
  onUpdateReadiness: (level: ReadinessLevel) => void;
  onCompleteRunningSession: (sessionId: string) => void;
  onNavigate: (tab: 'dashboard' | 'calendar' | 'workouts' | 'exercises' | 'progress' | 'settings') => void;
}

const READINESS_OPTIONS: { value: ReadinessLevel; label: string }[] = [
  { value: 'optimal', label: 'Me encuentro bien' },
  { value: 'mild_fatigue', label: 'Tengo algo de fatiga' },
  { value: 'heavy_legs', label: 'Piernas cargadas' },
  { value: 'very_tired', label: 'Bastante cansado' },
  { value: 'discomfort', label: 'Tengo molestias' }
];

export const Dashboard: React.FC<DashboardProps> = ({
  db,
  onStartWorkout,
  onUpdateReadiness,
  onCompleteRunningSession,
  onNavigate
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const todayFormatted = new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });

  // Calcular inicio y fin de semana actual
  const now = new Date();
  const day = now.getDay();
  const diffToMon = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(new Date().setDate(diffToMon)).toISOString().split('T')[0];
  const sunday = new Date(new Date().setDate(diffToMon + 6)).toISOString().split('T')[0];

  const weekSessions = db.schedule
    .filter((s) => s.date >= monday && s.date <= sunday)
    .sort((a, b) => a.date.localeCompare(b.date));

  const activeWeekSessions = weekSessions.filter((s) => s.type !== 'rest');
  const completedCount = activeWeekSessions.filter((s) => s.status === 'completed').length;
  const totalWeeklyMinutes = activeWeekSessions
    .filter((s) => s.status === 'completed')
    .reduce((acc, s) => acc + s.durationMinutes, 0);
  const progressPct = activeWeekSessions.length
    ? Math.round((completedCount / activeWeekSessions.length) * 100)
    : 0;

  const todaySession: ScheduledSession | undefined =
    weekSessions.find((s) => s.date === todayStr) ||
    weekSessions.find((s) => s.status === 'pending' && s.type !== 'rest');

  const todayRunMeta =
    todaySession?.type === 'running' && todaySession.runningSubType
      ? RUN_SUBTYPES[todaySession.runningSubType]
      : undefined;

  const upcomingSessions = weekSessions
    .filter((s) => s.date >= todayStr && s.id !== todaySession?.id)
    .slice(0, 3);

  const todayReadinessEntry = db.readinessHistory.find((r) => r.date === todayStr);
  const currentReadiness: ReadinessLevel = todayReadinessEntry?.level || 'optimal';
  const readinessAdvice = getReadinessRecommendation(currentReadiness);

  const conflicts = detectScheduleConflicts(weekSessions, db.routines);
  const currentPhase =
    EIGHT_WEEK_PHASES.find((p) => p.weeks.includes(db.settings.currentProgramWeek)) ||
    EIGHT_WEEK_PHASES[0];

  return (
    <div className="space-y-5 pb-24">
      {/* Cabecera */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-500 capitalize">
            {todayFormatted}
          </p>
          <h1 className="text-2xl font-bold tracking-tight mt-0.5">Panel de Entrenamiento</h1>
        </div>
        <button
          onClick={() => onNavigate('workouts')}
          className="text-xs font-medium px-3 py-1.5 rounded-full bg-blue-600/15 text-blue-500 border border-blue-500/30"
        >
          Semana {db.settings.currentProgramWeek} / 8
        </button>
      </div>

      {/* Tarjeta Principal: Entrenamiento de Hoy */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 border border-slate-800 p-5 text-white shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300">
              <Sparkles className="w-3.5 h-3.5" />
              {todaySession?.date === todayStr ? 'Toca Hoy' : 'Próxima Sesión'}
            </span>
            {todayRunMeta && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300">
                {todayRunMeta.shortLabel}
              </span>
            )}
          </div>
          {todaySession && (
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {todaySession.durationMinutes} min
            </span>
          )}
        </div>

        {todaySession ? (
          <>
            <h2 className="text-xl font-bold leading-snug">{todaySession.title}</h2>
            <p className="text-sm text-slate-300 mt-1">
              {todaySession.notes ||
                todayRunMeta?.description ||
                'Planificación adaptada a tu perfil running + fuerza.'}
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              {todaySession.type === 'strength' && todaySession.routineId && (
                <button
                  onClick={() => onStartWorkout(todaySession.routineId!, todaySession.id)}
                  className="flex-1 min-w-[200px] flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white font-semibold py-3.5 px-5 rounded-xl transition shadow-md shadow-blue-600/25"
                >
                  <Play className="w-5 h-5 fill-current" />
                  Iniciar Entrenamiento
                </button>
              )}

              {todaySession.type === 'running' && todaySession.status !== 'completed' && (
                <button
                  onClick={() => onCompleteRunningSession(todaySession.id)}
                  className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3.5 px-5 rounded-xl transition"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  Marcar Running Completado
                </button>
              )}

              {todaySession.status === 'completed' && (
                <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 rounded-xl">
                  <CheckCircle2 className="w-5 h-5" />
                  Sesión completada hoy
                </div>
              )}

              <button
                onClick={() => onNavigate('calendar')}
                className="px-4 py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-800 text-slate-200 text-sm font-medium transition"
              >
                Reprogramar
              </button>
            </div>
          </>
        ) : (
          <div className="py-2">
            <h2 className="text-lg font-semibold">Día de recuperación</h2>
            <p className="text-sm text-slate-400 mt-1">
              Puedes realizar una sesión libre de fuerza desde la pestaña Entrenamientos.
            </p>
          </div>
        )}
      </div>

      {/* Alertas de interferencia Fuerza vs Running */}
      {conflicts.length > 0 && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 flex gap-3 items-start">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-semibold text-amber-600 dark:text-amber-400">
              Aviso de coordinación Fuerza / Running
            </p>
            {conflicts.map((c, idx) => (
              <p
                key={c.sessionId ? `${c.sessionId}-${idx}` : idx}
                className="text-slate-700 dark:text-slate-300"
              >
                {c.reason}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Control de Recuperación y Fatiga Autodeclarada */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-500" />
            ¿Cómo te encuentras hoy?
          </h3>
          <span className="text-[11px] text-slate-400">Ajusta tu carga</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {READINESS_OPTIONS.map((opt) => {
            const active = currentReadiness === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => onUpdateReadiness(opt.value)}
                className={`text-xs font-medium px-3 py-2 rounded-xl border transition ${
                  active
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-transparent hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className={`mt-3 p-3 rounded-xl border text-xs ${readinessAdvice.badgeColor}`}>
          <p className="font-semibold">{readinessAdvice.title}</p>
          <p className="mt-0.5 opacity-90">{readinessAdvice.action}</p>
          {readinessAdvice.disclaimer && (
            <p className="mt-1.5 pt-1.5 border-t border-current/20 font-medium">
              {readinessAdvice.disclaimer}
            </p>
          )}
        </div>
      </div>

      {/* Resumen Semanal */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Completados</p>
          <p className="text-xl font-bold mt-1">
            {completedCount}
            <span className="text-sm font-normal text-slate-400">/{activeWeekSessions.length}</span>
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Tiempo activo</p>
          <p className="text-xl font-bold mt-1">
            {totalWeeklyMinutes} <span className="text-xs font-normal text-slate-400">min</span>
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Progreso</p>
          <p className="text-xl font-bold text-blue-500 mt-1">{progressPct}%</p>
        </div>
      </div>

      {/* Barra de progreso semanal + Fase actual */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
        <div className="flex justify-between items-center text-xs mb-2">
          <span className="font-semibold">{currentPhase.title}</span>
          <span className="text-slate-400">{progressPct}% semanal</span>
        </div>
        <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5">{currentPhase.advice}</p>
      </div>

      {/* Próximas sesiones */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-500" />
            Próximas sesiones de la semana
          </h3>
          <button
            onClick={() => onNavigate('calendar')}
            className="text-xs text-blue-500 font-medium flex items-center gap-1"
          >
            Ver calendario <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {upcomingSessions.map((session) => {
          const dayName = new Date(session.date + 'T12:00:00').toLocaleDateString('es-ES', {
            weekday: 'short',
            day: 'numeric'
          });
          const runSubLabel =
            session.type === 'running' && session.runningSubType
              ? RUN_SUBTYPES[session.runningSubType]?.shortLabel
              : undefined;

          return (
            <div
              key={session.id}
              className="flex items-center justify-between p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    session.type === 'strength'
                      ? 'bg-blue-500'
                      : session.type === 'running'
                      ? 'bg-emerald-500'
                      : 'bg-slate-400'
                  }`}
                />
                <div>
                  <p className="text-sm font-medium">{session.title}</p>
                  <p className="text-xs text-slate-500 capitalize">
                    {dayName} · {session.durationMinutes} min
                    {runSubLabel ? ` · ${runSubLabel}` : ''}
                  </p>
                </div>
              </div>
              <span
                className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${
                  session.status === 'completed'
                    ? 'bg-emerald-500/15 text-emerald-500'
                    : session.status === 'postponed'
                    ? 'bg-amber-500/15 text-amber-500'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                }`}
              >
                {session.status === 'completed'
                  ? 'Hecho'
                  : session.status === 'postponed'
                  ? 'Pospuesto'
                  : 'Pendiente'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
