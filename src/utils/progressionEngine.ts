import { CompletedWorkoutLog, Exercise, ExerciseLogEntry, ReadinessLevel } from '../types/workout';

export interface ProgressionSuggestion {
  lastWeightKg: number | null;
  lastRepsSummary: string | null;
  suggestedWeightKg: number;
  suggestionType: 'increase_weight' | 'maintain' | 'deload' | 'cap_20kg_technique';
  message: string;
}

export function getLastExercisePerformance(
  exerciseId: string,
  logs: CompletedWorkoutLog[]
): ExerciseLogEntry | null {
  const sorted = [...logs].sort((a, b) => b.date.localeCompare(a.date));
  for (const log of sorted) {
    const found = log.exercises.find((e) => e.exerciseId === exerciseId);
    if (found && found.sets.some((s) => s.completed)) {
      return found;
    }
  }
  return null;
}

export function calculateSmartProgression(
  exercise: Exercise,
  targetRepsStr: string,
  logs: CompletedWorkoutLog[],
  readiness: ReadinessLevel,
  maxWeightKg = 20
): ProgressionSuggestion {
  const last = getLastExercisePerformance(exercise.id, logs);

  // Parsear el rango superior de repeticiones objetivo (ej. "10-12" -> 12)
  const nums = targetRepsStr.match(/\d+/g)?.map(Number) || [10];
  const minTarget = nums[0];
  const maxTarget = nums[nums.length - 1];

  if (!last) {
    return {
      lastWeightKg: null,
      lastRepsSummary: null,
      suggestedWeightKg: exercise.isTimed ? 0 : 6,
      suggestionType: 'maintain',
      message: 'Primera sesión registrada: elige un peso cómodo para priorizar la técnica.'
    };
  }

  const completedSets = last.sets.filter((s) => s.completed);
  const lastMaxWeight = Math.max(...completedSets.map((s) => s.weightKg), 0);
  const lastRepsSummary = completedSets
    .map((s) => (exercise.isTimed ? `${s.repsOrSeconds}s` : `${s.repsOrSeconds}`))
    .join(' / ');

  // 1. Si hay fatiga elevada o molestias, sugerir descarga prudente
  if (readiness === 'very_tired' || readiness === 'discomfort') {
    const reduced = Math.max(0, Math.round((lastMaxWeight * 0.8) / 2) * 2);
    return {
      lastWeightKg: lastMaxWeight,
      lastRepsSummary,
      suggestedWeightKg: reduced,
      suggestionType: 'deload',
      message: `Fatiga detectada: reduce a ${reduced} kg o haz 1 serie menos para proteger tu recuperación.`
    };
  }

  if (readiness === 'heavy_legs' && (exercise.category === 'Piernas' || exercise.category === 'Glúteos')) {
    return {
      lastWeightKg: lastMaxWeight,
      lastRepsSummary,
      suggestedWeightKg: lastMaxWeight,
      suggestionType: 'deload',
      message: 'Piernas cargadas: mantén peso o reduce 1 serie para no interferir con tu running.'
    };
  }

  // Ejercicios isométricos (planchas)
  if (exercise.isTimed) {
    const allReached = completedSets.every((s) => s.repsOrSeconds >= maxTarget);
    return {
      lastWeightKg: 0,
      lastRepsSummary,
      suggestedWeightKg: 0,
      suggestionType: allReached ? 'increase_weight' : 'maintain',
      message: allReached
        ? `¡Objetivo cumplido! Intenta sumar +5 segundos por serie manteniendo la postura.`
        : `Mantén el tiempo objetivo (${targetRepsStr}) priorizando la estabilidad pélvica.`
    };
  }

  // Evaluar si completó el máximo de repeticiones en todas las series con buena técnica y RPE <= 7
  const hitTopReps = completedSets.every((s) => s.repsOrSeconds >= maxTarget);
  const hitMinReps = completedSets.every((s) => s.repsOrSeconds >= minTarget);

  if (hitTopReps && last.techniqueQuality === 'buena' && last.rpe <= 7) {
    // Comprobar límite de 20 kg
    if (lastMaxWeight >= maxWeightKg) {
      return {
        lastWeightKg: lastMaxWeight,
        lastRepsSummary,
        suggestedWeightKg: maxWeightKg,
        suggestionType: 'cap_20kg_technique',
        message: exercise.isUnilateral
          ? `Has alcanzado el tope de ${maxWeightKg} kg. Progresa haciendo la bajada en 3 segundos o añade 2 repeticiones.`
          : `Tope de ${maxWeightKg} kg alcanzado: ralentiza la bajada (3s), haz pausa abajo o pasa a variante unilateral.`
      };
    }

    const nextWeight = Math.min(maxWeightKg, lastMaxWeight + 2);
    return {
      lastWeightKg: lastMaxWeight,
      lastRepsSummary,
      suggestedWeightKg: nextWeight,
      suggestionType: 'increase_weight',
      message: `Completaste ${maxTarget} reps con buena técnica (RPE ${last.rpe}). Sugerencia: subir a ${nextWeight} kg.`
    };
  }

  if (!hitMinReps || last.techniqueQuality !== 'buena') {
    return {
      lastWeightKg: lastMaxWeight,
      lastRepsSummary,
      suggestedWeightKg: lastMaxWeight,
      suggestionType: 'maintain',
      message: `Mantén ${lastMaxWeight} kg hasta consolidar todas las repeticiones con técnica limpia.`
    };
  }

  return {
    lastWeightKg: lastMaxWeight,
    lastRepsSummary,
    suggestedWeightKg: lastMaxWeight,
    suggestionType: 'maintain',
    message: `Mantén ${lastMaxWeight} kg e intenta alcanzar ${maxTarget} reps en todas las series.`
  };
}