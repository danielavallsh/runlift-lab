export type MuscleGroup =
  | 'Piernas'
  | 'Glúteos'
  | 'Espalda'
  | 'Pecho'
  | 'Hombros'
  | 'Bíceps'
  | 'Tríceps'
  | 'Core'
  | 'Estabilidad';

export type EquipmentType =
  | 'Mancuernas'
  | 'Barra larga (unión)'
  | 'Mancuerna única'
  | 'Esterilla / Peso corporal';

export type IllustrationKey =
  | 'squat'
  | 'rdl'
  | 'lunge'
  | 'glute_bridge'
  | 'calf_raise'
  | 'plank'
  | 'row'
  | 'shoulder_press'
  | 'floor_press'
  | 'bicep_curl'
  | 'tricep_ext'
  | 'bird_dog'
  | 'side_plank'
  | 'single_leg_rdl';

export interface Exercise {
  id: string;
  name: string;
  category: MuscleGroup;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipment: EquipmentType[];
  isUnilateral?: boolean;
  isTimed?: boolean; // true para planchas (segundos)
  illustration: IllustrationKey;
  description: string;
  startingPosition: string;
  executionSteps: string[];
  commonErrors: string[];
  safetyTips: string[];
  defaultSets: number;
  defaultReps: string;
  difficulty: 'Principiante' | 'Intermedio';
  alternativeIds: string[];
}

export interface RoutineExerciseConfig {
  exerciseId: string;
  sets: number;
  targetReps: string; // ej: "10-12" o "30-40s"
  restSeconds: number;
  notes?: string;
}

export interface WorkoutRoutine {
  id: string;
  name: string;
  subtitle: string;
  focus: 'lower' | 'upper' | 'full' | 'mobility';
  estimatedMinutes: number;
  exercises: RoutineExerciseConfig[];
}

export type ActivityType = 'strength' | 'running' | 'rest';

export type RunningSubType = 'quality' | 'easy' | 'long';

export type SessionStatus = 'pending' | 'completed' | 'postponed';

export interface ScheduledSession {
  id: string;
  date: string; // YYYY-MM-DD
  type: ActivityType;
  title: string;
  durationMinutes: number;
  status: SessionStatus;
  routineId?: string; // Si es fuerza
  runningSubType?: RunningSubType; // Si es running
  notes?: string;
  // Campos preparados para el futuro Módulo de Running (Fase 2)
  runningMetrics?: {
    distanceKm?: number;
    avgPace?: string;
    avgHr?: number;
    maxHr?: number;
    intervals?: string;
  };
}

export interface SetLog {
  setNumber: number;
  weightKg: number; // Peso total real de discos/mancuernas (sin sumar barra)
  repsOrSeconds: number;
  completed: boolean;
}

export interface ExerciseLogEntry {
  exerciseId: string;
  equipmentUsed: EquipmentType;
  sets: SetLog[];
  rpe: number; // 1-10 Dificultad percibida
  techniqueQuality: 'buena' | 'mejorable' | 'fatiga';
  notes?: string;
}

export interface CompletedWorkoutLog {
  id: string;
  date: string; // YYYY-MM-DD
  sessionId?: string;
  routineId: string;
  routineName: string;
  durationMinutes: number;
  preWorkoutReadiness: ReadinessLevel;
  exercises: ExerciseLogEntry[];
  generalNotes?: string;
}

export type ReadinessLevel =
  | 'optimal'      // Me encuentro bien
  | 'mild_fatigue' // Tengo algo de fatiga
  | 'heavy_legs'   // Tengo las piernas cargadas
  | 'very_tired'   // Estoy bastante cansado
  | 'discomfort';  // Tengo molestias

export interface ReadinessEntry {
  date: string;
  level: ReadinessLevel;
  notes?: string;
}

export interface AppSettings {
  maxEquipmentWeightKg: number; // 20 kg por defecto
  defaultRestSeconds: number;
  currentProgramWeek: number; // 1 a 8
  theme: 'dark' | 'light';
  userProfile: {
    weeklyRunDays: number;
    avgRunDistanceKm: number;
    avgPace: string;
    avgHr: number;
  };
}

export interface AppDatabase {
  version: string;
  settings: AppSettings;
  exercises: Exercise[];
  routines: WorkoutRoutine[];
  schedule: ScheduledSession[];
  workoutLogs: CompletedWorkoutLog[];
  readinessHistory: ReadinessEntry[];
}

export type RunSubtype = 'rodaje' | 'series' | 'tempo' | 'tirada_larga';

export type FatigueLevel = 1 | 2 | 3 | 4; // 1 = baja, 4 = muy alta

export type MuscleFocus = 'pierna' | 'tren_superior' | 'full_body' | 'descanso';

export interface RunSubtypeMeta {
  id: RunSubtype;
  label: string;
  shortLabel: string;
  defaultDurationMin: number; // Ej: 40-50 min habitual
  fatigueScore: FatigueLevel;
  minRestDaysBeforeHeavyLeg: number; // Días de margen recomendados antes de fuerza de pierna
  description: string;
}

export interface RunningSessionData {
  runType: RunSubtype;
  durationMin: number;
  distanceKm?: number;
  avgPaceMinPerKm?: string; // Ej: "4:45"
  rpe?: number; // Esfuerzo percibido del 1 al 10
  fatigueScore: FatigueLevel; // Se calcula por defecto desde runType, pero puede ajustarse
}
