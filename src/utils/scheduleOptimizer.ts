import { RUN_SUBTYPES } from '../data/runSubtypes';
import {
  FatigueLevel,
  RunningSubType,
  ScheduledSession,
  WorkoutRoutine,
} from '../types/workout';

export interface ScheduleConflict {
  sessionId: string;
  date: string;
  reason: string;
  severity: 'warning' | 'high';
}

export interface OptimizationResult {
  updatedSchedule: ScheduledSession[];
  conflictsBefore: ScheduleConflict[];
  conflictsAfter: ScheduleConflict[];
  movedSessionIds: string[];
  changed: boolean;
}

/**
 * Obtiene el nivel de fatiga (1-4; 0 para descanso) de una sesión.
 */
export function getSessionFatigue(
  session: ScheduledSession,
  routinesById: Record<string, WorkoutRoutine> = {}
): number {
  if (session.type === 'rest') {
    return 0;
  }

  if (typeof session.fatigueScore === 'number') {
    return session.fatigueScore;
  }

  if (session.runningData?.fatigueScore) {
    return session.runningData.fatigueScore;
  }

  if (session.type === 'running') {
    const subType: RunningSubType = session.runningSubType ?? 'rodaje';
    return RUN_SUBTYPES[subType]?.fatigueScore ?? 2;
  }

  // session.type === 'strength'
  const routine = session.routineId ? routinesById[session.routineId] : undefined;
  if (!routine) return 3;

  switch (routine.focus) {
    case 'lower':
      return 4 as FatigueLevel;
    case 'full':
      return 3 as FatigueLevel;
    case 'upper':
      return 2 as FatigueLevel;
    case 'mobility':
      return 1 as FatigueLevel;
    default:
      return 3;
  }
}

function isHeavyLegStrength(
  session: ScheduledSession,
  routinesById: Record<string, WorkoutRoutine>
): boolean {
  if (session.type !== 'strength' || !session.routineId) return false;
  const routine = routinesById[session.routineId];
  return routine?.focus === 'lower' || routine?.focus === 'full';
}

function isHighImpactRunning(session: ScheduledSession): boolean {
  if (session.type !== 'running') return false;
  const subType = session.runningSubType ?? 'rodaje';
  return subType === 'series' || subType === 'tempo' || subType === 'tirada_larga';
}

/**
 * Devuelve la fecha del domingo (YYYY-MM-DD) de la semana de una fecha dada.
 * Semana de lunes (1) a domingo (0).
 */
export function getWeekSunday(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const dayOfWeek = date.getUTCDay(); // 0 = domingo, 1 = lunes ... 6 = sábado
  const daysUntilSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
  date.setUTCDate(date.getUTCDate() + daysUntilSunday);
  return date.toISOString().slice(0, 10);
}

/**
 * Genera todas las fechas YYYY-MM-DD entre startDate y endDate (inclusive).
 */
export function getDateRange(startDate: string, endDate: string): string[] {
  if (startDate > endDate) return [];

  const result: string[] = [];
  const [sy, sm, sd] = startDate.split('-').map(Number);
  const [ey, em, ed] = endDate.split('-').map(Number);

  const cursor = new Date(Date.UTC(sy, sm - 1, sd));
  const end = new Date(Date.UTC(ey, em - 1, ed));

  while (cursor <= end) {
    result.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return result;
}

function addDays(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + deltaDays);
  return date.toISOString().slice(0, 10);
}

/**
 * Evalúa conflictos en una lista ordenada cronológicamente de sesiones.
 */
export function detectScheduleConflicts(
  sessions: ScheduledSession[],
  routines: WorkoutRoutine[] = []
): ScheduleConflict[] {
  const routinesById = Object.fromEntries(routines.map((r) => [r.id, r]));
  const sorted = [...sessions].sort((a, b) => a.date.localeCompare(b.date));
  const conflicts: ScheduleConflict[] = [];

  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const curr = sorted[i];

    const prevFatigue = getSessionFatigue(prev, routinesById);
    const currFatigue = getSessionFatigue(curr, routinesById);

    // 1. Running exigente seguido de fuerza de pierna/full al día siguiente
    if (isHighImpactRunning(prev) && isHeavyLegStrength(curr, routinesById)) {
      conflicts.push({
        sessionId: curr.id,
        date: curr.date,
        reason: `"${curr.title}" queda justo después de "${prev.title}" sin margen de recuperación.`,
        severity: 'high',
      });
    }

    // 2. Fuerza de pierna/full seguida de running exigente al día siguiente
    if (isHeavyLegStrength(prev, routinesById) && isHighImpactRunning(curr)) {
      conflicts.push({
        sessionId: curr.id,
        date: curr.date,
        reason: `"${curr.title}" aparece al día siguiente de "${prev.title}", acumulando carga en piernas.`,
        severity: 'high',
      });
    }

    // 3. Dos días consecutivos de running
    if (prev.type === 'running' && curr.type === 'running') {
      conflicts.push({
        sessionId: curr.id,
        date: curr.date,
        reason: `Dos días seguidos corriendo ("${prev.title}" y "${curr.title}").`,
        severity: 'warning',
      });
    }

    // 4. Dos días consecutivos con fatiga alta (3 o 4)
    if (prevFatigue >= 3 && currFatigue >= 3) {
      const alreadyReported = conflicts.some(
        (c) => c.sessionId === curr.id && c.severity === 'high'
      );
      if (!alreadyReported) {
        conflicts.push({
          sessionId: curr.id,
          date: curr.date,
          reason: `Carga acumulada alta en días consecutivos (${prev.title} → ${curr.title}).`,
          severity: 'warning',
        });
      }
    }
  }

  return conflicts;
}

/**
 * Calcula una penalización numérica para una secuencia de sesiones (menor = mejor reparto).
 */
function scoreSequence(
  sequence: ScheduledSession[],
  routinesById: Record<string, WorkoutRoutine>
): number {
  let penalty = 0;

  for (let i = 0; i < sequence.length; i++) {
    const curr = sequence[i];
    const currFatigue = getSessionFatigue(curr, routinesById);

    if (i === 0) continue;
    const prev = sequence[i - 1];
    const prevFatigue = getSessionFatigue(prev, routinesById);

    // Penalización fuerte por chocar running exigente y fuerza de pierna/full
    if (
      (isHighImpactRunning(prev) && isHeavyLegStrength(curr, routinesById)) ||
      (isHeavyLegStrength(prev, routinesById) && isHighImpactRunning(curr))
    ) {
      penalty += 100;
    }

    // Penalización por dos días seguidos corriendo
    if (prev.type === 'running' && curr.type === 'running') {
      penalty += 45;
    }

    // Penalización por dos sesiones de fuerza seguidas
    if (prev.type === 'strength' && curr.type === 'strength') {
      penalty += 25;
    }

    // Penalización por encadenar fatiga alta
    if (prevFatigue >= 3 && currFatigue >= 3) {
      penalty += (prevFatigue + currFatigue) * 5;
    }

    // Penalización por encadenar dos días de descanso seguidos si hay sesiones activas
    if (prev.type === 'rest' && curr.type === 'rest') {
      penalty += 15;
    }
  }

  return penalty;
}

function getPermutations<T>(items: T[], maxItems = 720): T[][] {
  if (items.length <= 1) return [items];
  const results: T[][] = [];

  function backtrack(current: T[], used: boolean[]) {
    if (results.length >= maxItems) return;
    if (current.length === items.length) {
      results.push([...current]);
      return;
    }

    for (let i = 0; i < items.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      current.push(items[i]);
      backtrack(current, used);
      current.pop();
      used[i] = false;
    }
  }

  backtrack([], new Array(items.length).fill(false));
  return results;
}

/**
 * Reorganiza las sesiones pendientes desde el día siguiente a `editedDate`
 * hasta el domingo de esa semana, respetando la sesión editada, completadas y bloqueadas.
 */
export function optimizeRemainingWeek(
  schedule: ScheduledSession[],
  editedDate: string,
  routines: WorkoutRoutine[] = []
): OptimizationResult {
  const routinesById = Object.fromEntries(routines.map((r) => [r.id, r]));
  const weekSunday = getWeekSunday(editedDate);
  const startOptimizeDate = addDays(editedDate, 1);

  const weekSlice = schedule.filter(
    (s) => s.date >= addDays(weekSunday, -6) && s.date <= weekSunday
  );
  const conflictsBefore = detectScheduleConflicts(weekSlice, routines);

  if (startOptimizeDate > weekSunday) {
    return {
      updatedSchedule: schedule,
      conflictsBefore,
      conflictsAfter: conflictsBefore,
      movedSessionIds: [],
      changed: false,
    };
  }

  const targetDates = getDateRange(startOptimizeDate, weekSunday);
  const editableSessions = schedule.filter(
    (s) =>
      targetDates.includes(s.date) &&
      s.status === 'pending' &&
      !s.locked
  );

  if (editableSessions.length <= 1) {
    return {
      updatedSchedule: schedule,
      conflictsBefore,
      conflictsAfter: conflictsBefore,
      movedSessionIds: [],
      changed: false,
    };
  }

  // Contexto previo (incluido el día editado) para evaluar el salto hacia el primer día a reajustar
  const anchorSessions = schedule
    .filter((s) => s.date <= editedDate)
    .sort((a, b) => a.date.localeCompare(b.date));
  const lastAnchor = anchorSessions[anchorSessions.length - 1];

  // Ordenar fechas disponibles (si hay más sesiones que días, se apilan en el último día disponible)
  const slots = editableSessions.map((_, index) =>
    targetDates[Math.min(index, targetDates.length - 1)]
  );

  // Mantener orden actual como referencia con ligera preferencia para evitar movimientos innecesarios
  const baselineSequence = [...editableSessions].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  let bestSequence = baselineSequence;
  let bestScore =
    scoreSequence(
      lastAnchor ? [lastAnchor, ...baselineSequence] : baselineSequence,
      routinesById
    ) - 1; // Pequeño bonus al orden actual en caso de empate

  const permutations = getPermutations(baselineSequence, 720);

  for (const candidate of permutations) {
    const candidateWithDates = candidate.map((session, idx) => ({
      ...session,
      date: slots[idx],
    }));

    const evaluationChain = lastAnchor
      ? [lastAnchor, ...candidateWithDates]
      : candidateWithDates;

    const candidateScore = scoreSequence(evaluationChain, routinesById);
    if (candidateScore < bestScore) {
      bestScore = candidateScore;
      bestSequence = candidate;
    }
  }

  const movedMap = new Map<string, string>();
  const movedSessionIds: string[] = [];

  bestSequence.forEach((session, idx) => {
    const newDate = slots[idx];
    movedMap.set(session.id, newDate);
    if (session.date !== newDate) {
      movedSessionIds.push(session.id);
    }
  });

  if (movedSessionIds.length === 0) {
    return {
      updatedSchedule: schedule,
      conflictsBefore,
      conflictsAfter: conflictsBefore,
      movedSessionIds: [],
      changed: false,
    };
  }

  const updatedSchedule = schedule.map((session) => {
    const newDate = movedMap.get(session.id);
    return newDate ? { ...session, date: newDate } : session;
  });

  const updatedWeekSlice = updatedSchedule.filter(
    (s) => s.date >= addDays(weekSunday, -6) && s.date <= weekSunday
  );
  const conflictsAfter = detectScheduleConflicts(updatedWeekSlice, routines);

  return {
    updatedSchedule,
    conflictsBefore,
    conflictsAfter,
    movedSessionIds,
    changed: true,
  };
}
