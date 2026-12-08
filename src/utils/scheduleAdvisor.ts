import { ReadinessLevel, ScheduledSession, WorkoutRoutine } from '../types/workout';
import {
  detectScheduleConflicts as detectOptimizerConflicts,
  optimizeRemainingWeek,
  ScheduleConflict as OptimizerConflict,
  OptimizationResult
} from './scheduleOptimizer';

export type { OptimizerConflict as ScheduleConflict, OptimizationResult };
export { optimizeRemainingWeek };

export function detectScheduleConflicts(
  schedule: ScheduledSession[],
  routines: WorkoutRoutine[]
): OptimizerConflict[] {
  const baseConflicts = detectOptimizerConflicts(schedule, routines);

  // Regla adicional específica de fuerza de pierna el mismo día que running
  const extraConflicts: OptimizerConflict[] = [];
  const sorted = [...schedule].sort((a, b) => a.date.localeCompare(b.date));

  for (let i = 0; i < sorted.length; i++) {
    const current = sorted[i];
    if (current.type !== 'strength') continue;

    const routine = routines.find((r) => r.id === current.routineId);
    const isLowerBody =
      routine?.focus === 'lower' || current.title.toLowerCase().includes('pierna');
    if (!isLowerBody) continue;

    for (let j = 0; j < sorted.length; j++) {
      if (i === j) continue;
      const other = sorted[j];
      if (other.type !== 'running') continue;

      const diffDays = Math.round(
        (new Date(other.date).getTime() - new Date(current.date).getTime()) /
          (1000 * 60 * 60 * 24)
      );

      if (diffDays === 0) {
        extraConflicts.push({
          sessionId: current.id,
          date: current.date,
          severity: 'warning',
          reason:
            'Fuerza de piernas y running el mismo día: puede acumular fatiga neuromuscular.'
        });
      } else if (
        diffDays === 1 &&
        (other.runningSubType === 'series' ||
          other.runningSubType === 'tempo' ||
          other.runningSubType === 'tirada_larga')
      ) {
        extraConflicts.push({
          sessionId: current.id,
          date: current.date,
          severity: 'warning',
          reason: `Al día siguiente tienes "${other.title}". Evita llegar al fallo muscular en piernas hoy.`
        });
      } else if (diffDays === -1 && other.runningSubType === 'tirada_larga') {
        extraConflicts.push({
          sessionId: current.id,
          date: current.date,
          severity: 'high',
          reason:
            'Fuerza de piernas justo el día después de la tirada larga. Valora moverla 24h.'
        });
      }
    }
  }

  return [...baseConflicts, ...extraConflicts];
}

export function getReadinessRecommendation(level: ReadinessLevel): {
  title: string;
  action: string;
  badgeColor: string;
  disclaimer?: string;
} {
  switch (level) {
    case 'optimal':
      return {
        title: 'Estado óptimo para entrenar',
        action: 'Mantén la sesión prevista con los pesos y series programados.',
        badgeColor: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
      };
    case 'mild_fatigue':
      return {
        title: 'Fatiga ligera acumulada',
        action:
          'Mantén los ejercicios, pero deja 2 repeticiones en recámara y respeta los descansos completos.',
        badgeColor: 'bg-blue-500/15 text-blue-400 border-blue-500/30'
      };
    case 'heavy_legs':
      return {
        title: 'Piernas cargadas del running',
        action:
          'Si hoy toca Fuerza A (piernas), reduce 1 serie por ejercicio o baja un 15-20% el peso. Prioriza la movilidad.',
        badgeColor: 'bg-amber-500/15 text-amber-400 border-amber-500/30'
      };
    case 'very_tired':
      return {
        title: 'Cansancio elevado',
        action:
          'Valora posponer la sesión de fuerza 24h o sustituirla por 15 min de movilidad y core suave.',
        badgeColor: 'bg-orange-500/15 text-orange-400 border-orange-500/30'
      };
    case 'discomfort':
      return {
        title: 'Molestias físicas reportadas',
        action:
          'Detén los ejercicios que impliquen la zona afectada. No entrenes con dolor agudo ni intentes compensar.',
        badgeColor: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
        disclaimer:
          'Aviso preventivo: Esta aplicación no diagnostica lesiones. Si la molestia persiste o empeora al caminar o correr, consulta a un fisioterapeuta o médico deportivo.'
      };
  }
}
