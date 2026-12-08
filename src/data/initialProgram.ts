import {
  AppDatabase,
  WorkoutRoutine,
  ScheduledSession,
  CompletedWorkoutLog
} from '../types/workout';
import { INITIAL_EXERCISES } from './exercises';

export const INITIAL_ROUTINES: WorkoutRoutine[] = [
  {
    id: 'routine-a',
    name: 'Fuerza A: Tren Inferior y Core',
    subtitle: 'Piernas, glúteos, isquiotibiales y gemelos orientados al running',
    focus: 'lower',
    estimatedMinutes: 35,
    exercises: [
      {
        exerciseId: 'ex-goblet-squat',
        sets: 3,
        targetReps: '10-12',
        restSeconds: 75,
        notes: 'Controla la bajada en 2 segundos'
      },
      {
        exerciseId: 'ex-rdl',
        sets: 3,
        targetReps: '10',
        restSeconds: 75,
        notes: 'Puedes usar barra larga o mancuernas'
      },
      {
        exerciseId: 'ex-reverse-lunge',
        sets: 2,
        targetReps: '8',
        restSeconds: 60,
        notes: '8 repeticiones por cada pierna'
      },
      {
        exerciseId: 'ex-glute-bridge',
        sets: 2,
        targetReps: '12-15',
        restSeconds: 60,
        notes: 'Pausa de 1s arriba apretando glúteos'
      },
      {
        exerciseId: 'ex-calf-raise',
        sets: 3,
        targetReps: '15',
        restSeconds: 45,
        notes: 'Subida explosiva, bajada lenta'
      },
      {
        exerciseId: 'ex-plank',
        sets: 2,
        targetReps: '30-40s',
        restSeconds: 45,
        notes: 'Mantén pelvis neutra'
      }
    ]
  },
  {
    id: 'routine-b',
    name: 'Fuerza B: Tren Superior y Estabilidad',
    subtitle: 'Espalda, empuje, brazos y control postural para carrera',
    focus: 'upper',
    estimatedMinutes: 35,
    exercises: [
      {
        exerciseId: 'ex-dumbbell-row',
        sets: 3,
        targetReps: '12',
        restSeconds: 60,
        notes: 'Junta escápulas sin encoger hombros'
      },
      {
        exerciseId: 'ex-shoulder-press',
        sets: 3,
        targetReps: '10',
        restSeconds: 75,
        notes: 'Abdomen firme para no arquear lumbar'
      },
      {
        exerciseId: 'ex-floor-press',
        sets: 3,
        targetReps: '10-12',
        restSeconds: 60,
        notes: 'Toca suavemente el suelo con los codos'
      },
      {
        exerciseId: 'ex-bicep-curl',
        sets: 2,
        targetReps: '12',
        restSeconds: 45
      },
      {
        exerciseId: 'ex-tricep-ext',
        sets: 2,
        targetReps: '12',
        restSeconds: 45
      },
      {
        exerciseId: 'ex-bird-dog',
        sets: 2,
        targetReps: '10',
        restSeconds: 45,
        notes: '10 repeticiones controladas por lado'
      },
      {
        exerciseId: 'ex-side-plank',
        sets: 2,
        targetReps: '25-30s',
        restSeconds: 45,
        notes: '25-30s por cada lado'
      }
    ]
  }
];

export const EIGHT_WEEK_PHASES = [
  {
    weeks: [1, 2],
    title: 'Fase 1: Adaptación Técnica',
    summary: '2 series por ejercicio, pesos moderados y prioridad absoluta a la técnica.',
    advice:
      'Mantén tus 3 días habituales de running sin añadir intensidad extra. Deja 1-2 repeticiones en recámara.'
  },
  {
    weeks: [3, 4],
    title: 'Fase 2: Consolidación',
    summary: 'Incorpora el volumen completo (3 series en básicos) y ajusta tus cargas base.',
    advice:
      'Mantén tus sesiones de carrera (40-50 min). Evalúa cómo responden tus piernas tras los días de calidad y fuerza.'
  },
  {
    weeks: [5, 6],
    title: 'Fase 3: Progresión Gradual',
    summary: 'Aumenta ligeramente el peso o controla el tempo cuando completes todas las reps.',
    advice:
      'Evita encadenar sesiones exigentes de carrera (series, tempo o tirada larga) y fuerza de pierna sin margen.'
  },
  {
    weeks: [7, 8],
    title: 'Fase 4: Evaluación y Rendimiento',
    summary:
      'Consolida mejoras, evalúa recuperación y observa la soltura en tus rodajes y tiradas largas.',
    advice:
      'Compara tus sensaciones y registros con la Semana 1 antes de iniciar un nuevo bloque.'
  }
];

// Genera la semana actual (Lunes a Domingo) dinámica según la fecha del dispositivo
export function generateCurrentWeekSchedule(referenceDate = new Date()): ScheduledSession[] {
  const current = new Date(referenceDate);
  const day = current.getDay(); // 0 Dom, 1 Lun...
  const diffToMonday = current.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(current.setDate(diffToMonday));

  const formatDate = (offset: number) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + offset);
    return d.toISOString().split('T')[0];
  };

  return [
    {
      id: 'sched-mon',
      date: formatDate(0),
      type: 'strength',
      title: 'Fuerza A: Piernas, Glúteos y Core',
      durationMinutes: 35,
      status: 'pending',
      routineId: 'routine-a',
      fatigueScore: 4,
      notes: 'Rutina de tren inferior adaptada a running'
    },
    {
      id: 'sched-tue',
      date: formatDate(1),
      type: 'running',
      title: 'Running: Series / Intervalos',
      durationMinutes: 45,
      status: 'pending',
      runningSubType: 'series',
      fatigueScore: 4,
      notes: 'Sesión de series / calidad (~40-50 min)'
    },
    {
      id: 'sched-wed',
      date: formatDate(2),
      type: 'rest',
      title: 'Descanso o movilidad suave',
      durationMinutes: 15,
      status: 'pending',
      fatigueScore: 1,
      notes: 'Recuperación activa tras series'
    },
    {
      id: 'sched-thu',
      date: formatDate(3),
      type: 'running',
      title: 'Running: Rodaje continuo',
      durationMinutes: 45,
      status: 'pending',
      runningSubType: 'rodaje',
      fatigueScore: 2,
      notes: 'Rodaje cómodo ~40-50 min'
    },
    {
      id: 'sched-fri',
      date: formatDate(4),
      type: 'strength',
      title: 'Fuerza B: Tren Superior y Core',
      durationMinutes: 35,
      status: 'pending',
      routineId: 'routine-b',
      fatigueScore: 2,
      notes: 'Deja las piernas frescas para la tirada larga del sábado'
    },
    {
      id: 'sched-sat',
      date: formatDate(5),
      type: 'running',
      title: 'Running: Tirada larga',
      durationMinutes: 50,
      status: 'pending',
      runningSubType: 'tirada_larga',
      fatigueScore: 3,
      notes: 'Tirada larga semanal (~40-50 min)'
    },
    {
      id: 'sched-sun',
      date: formatDate(6),
      type: 'rest',
      title: 'Descanso completo',
      durationMinutes: 0,
      status: 'pending',
      fatigueScore: 1,
      notes: 'Recuperación semanal'
    }
  ];
}

// Datos de demostración iniciales claramente marcados para visualizar gráficas desde el primer momento
export function generateDemoLogs(): CompletedWorkoutLog[] {
  const daysAgo = (n: number) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().split('T')[0];
  };

  return [
    {
      id: 'demo-log-1',
      date: daysAgo(14),
      routineId: 'routine-a',
      routineName: 'Fuerza A: Tren Inferior y Core (Demo)',
      durationMinutes: 32,
      preWorkoutReadiness: 'optimal',
      generalNotes: '[Ejemplo inicial] Primera sesión de adaptación técnica.',
      exercises: [
        {
          exerciseId: 'ex-goblet-squat',
          equipmentUsed: 'Mancuerna única',
          rpe: 6,
          techniqueQuality: 'buena',
          sets: [
            { setNumber: 1, weightKg: 8, repsOrSeconds: 10, completed: true },
            { setNumber: 2, weightKg: 8, repsOrSeconds: 10, completed: true }
          ]
        },
        {
          exerciseId: 'ex-rdl',
          equipmentUsed: 'Barra larga (unión)',
          rpe: 6,
          techniqueQuality: 'buena',
          sets: [
            { setNumber: 1, weightKg: 10, repsOrSeconds: 10, completed: true },
            { setNumber: 2, weightKg: 10, repsOrSeconds: 10, completed: true }
          ]
        }
      ]
    },
    {
      id: 'demo-log-2',
      date: daysAgo(7),
      routineId: 'routine-a',
      routineName: 'Fuerza A: Tren Inferior y Core (Demo)',
      durationMinutes: 36,
      preWorkoutReadiness: 'optimal',
      generalNotes:
        '[Ejemplo inicial] Buena sensación, sin agujetas al correr al día siguiente.',
      exercises: [
        {
          exerciseId: 'ex-goblet-squat',
          equipmentUsed: 'Mancuerna única',
          rpe: 7,
          techniqueQuality: 'buena',
          sets: [
            { setNumber: 1, weightKg: 10, repsOrSeconds: 12, completed: true },
            { setNumber: 2, weightKg: 10, repsOrSeconds: 12, completed: true },
            { setNumber: 3, weightKg: 10, repsOrSeconds: 12, completed: true }
          ]
        },
        {
          exerciseId: 'ex-rdl',
          equipmentUsed: 'Barra larga (unión)',
          rpe: 7,
          techniqueQuality: 'buena',
          sets: [
            { setNumber: 1, weightKg: 12, repsOrSeconds: 10, completed: true },
            { setNumber: 2, weightKg: 12, repsOrSeconds: 10, completed: true },
            { setNumber: 3, weightKg: 12, repsOrSeconds: 10, completed: true }
          ]
        }
      ]
    }
  ];
}

export function createDefaultDatabase(): AppDatabase {
  return {
    version: '1.1.0',
    settings: {
      maxEquipmentWeightKg: 20,
      defaultRestSeconds: 60,
      currentProgramWeek: 1,
      theme: 'dark',
      userProfile: {
        weeklyRunDays: 3,
        avgRunDistanceKm: 7.5,
        avgPace: '5:50',
        avgHr: 155
      }
    },
    exercises: INITIAL_EXERCISES,
    routines: INITIAL_ROUTINES,
    schedule: generateCurrentWeekSchedule(),
    workoutLogs: generateDemoLogs(),
    readinessHistory: [
      {
        date: new Date().toISOString().split('T')[0],
        level: 'optimal',
        notes: 'Listo para entrenar'
      }
    ]
  };
}
