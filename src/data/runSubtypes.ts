import { RunningSubType, RunSubtypeMeta } from '../types/workout';

export const RUN_SUBTYPES: Record<RunningSubType, RunSubtypeMeta> = {
  rodaje: {
    id: 'rodaje',
    label: 'Rodaje continuo',
    shortLabel: 'Rodaje',
    defaultDurationMin: 45,
    fatigueScore: 2,
    minRestDaysBeforeHeavyLeg: 0,
    description: 'Ritmo cómodo y controlado (40–50 min). Compatible con otros estímulos.',
  },
  series: {
    id: 'series',
    label: 'Series / Intervalos',
    shortLabel: 'Series',
    defaultDurationMin: 45,
    fatigueScore: 4,
    minRestDaysBeforeHeavyLeg: 1,
    description: 'Alta exigencia neuromuscular y cardiovascular. Requiere margen de recuperación.',
  },
  tempo: {
    id: 'tempo',
    label: 'Tempo / Ritmo controlado',
    shortLabel: 'Tempo',
    defaultDurationMin: 45,
    fatigueScore: 3,
    minRestDaysBeforeHeavyLeg: 1,
    description: 'Bloque sostenido a ritmo exigente sin llegar al límite de series.',
  },
  tirada_larga: {
    id: 'tirada_larga',
    label: 'Tirada larga',
    shortLabel: 'Tirada larga',
    defaultDurationMin: 50,
    fatigueScore: 3,
    minRestDaysBeforeHeavyLeg: 1,
    description: 'Mayor acumulación de impacto y tiempo en carrera.',
  },
};

export const RUN_SUBTYPE_LIST: RunSubtypeMeta[] = Object.values(RUN_SUBTYPES);
