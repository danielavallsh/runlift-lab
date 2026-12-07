import React, { useState } from 'react';
import { TrendingUp, Award, Clock, CheckCircle2, Trash2 } from 'lucide-react';
import { AppDatabase } from '../types/workout';

interface ProgressViewProps {
  db: AppDatabase;
  onClearDemoLogs: () => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({ db, onClearDemoLogs }) => {
  const [selectedExId, setSelectedExId] = useState(db.exercises[0]?.id || 'ex-goblet-squat');

  const hasDemoLogs = db.workoutLogs.some((l) => l.id.startsWith('demo-'));

  // Estadísticas globales
  const totalSessions = db.workoutLogs.length;
  const totalMinutes = db.workoutLogs.reduce((acc, l) => acc + l.durationMinutes, 0);
  const avgRpe =
    totalSessions > 0
      ? (
          db.workoutLogs.reduce((acc, l) => {
            const exRpe =
              l.exercises.reduce((s, e) => s + e.rpe, 0) / Math.max(1, l.exercises.length);
            return acc + exRpe;
          }, 0) / totalSessions
        ).toFixed(1)
      : '-';

  // Datos históricos del ejercicio seleccionado
  const selectedExercise = db.exercises.find((e) => e.id === selectedExId);
  const exerciseHistory = [...db.workoutLogs]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((log) => {
      const entry = log.exercises.find((e) => e.exerciseId === selectedExId);
      if (!entry) return null;
      const completedSets = entry.sets.filter((s) => s.completed);
      if (completedSets.length === 0) return null;

      const maxWeight = Math.max(...completedSets.map((s) => s.weightKg));
      const totalReps = completedSets.reduce((sum, s) => sum + s.repsOrSeconds, 0);
      const volumeLoad = completedSets.reduce(
        (sum, s) => sum + Math.max(1, s.weightKg) * s.repsOrSeconds,
        0
      );

      return {
        date: log.date,
        maxWeight,
        totalReps,
        volumeLoad,
        rpe: entry.rpe,
        technique: entry.techniqueQuality,
        equipment: entry.equipmentUsed
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  // Preparar puntos para gráfica SVG
  const chartMetricKey = selectedExercise?.isTimed ? 'totalReps' : 'maxWeight';
  const values = exerciseHistory.map((h) => h[chartMetricKey]);
  const maxVal = Math.max(...values, 10);
  const minVal = Math.min(...values, 0);

  return (
    <div className="space-y-5 pb-24">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">Progreso y Evolución</h1>
          <p className="text-xs text-slate-500">Constancia, cargas y calidad técnica</p>
        </div>
        {hasDemoLogs && (
          <button
            onClick={onClearDemoLogs}
            className="flex items-center gap-1 text-[11px] font-medium px-2.5 py-1.5 rounded-xl bg-amber-500/15 text-amber-500 border border-amber-500/30"
          >
            <Trash2 className="w-3.5 h-3.5" /> Limpiar datos demo
          </button>
        )}
      </div>

      {/* KPIs de Constancia y Carga */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Sesiones
          </div>
          <p className="text-2xl font-bold mt-1">{totalSessions}</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <Clock className="w-3.5 h-3.5 text-blue-500" /> Tiempo total
          </div>
          <p className="text-2xl font-bold mt-1">
            {totalMinutes}
            <span className="text-xs font-normal text-slate-400">m</span>
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <Award className="w-3.5 h-3.5 text-purple-500" /> RPE medio
          </div>
          <p className="text-2xl font-bold mt-1">{avgRpe}</p>
        </div>
      </div>

      {/* Evolución Individual por Ejercicio */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5">
            Selecciona un ejercicio para ver su evolución:
          </label>
          <select
            value={selectedExId}
            onChange={(e) => setSelectedExId(e.target.value)}
            className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5 text-sm font-medium"
          >
            {db.exercises.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.name} ({ex.category})
              </option>
            ))}
          </select>
        </div>

        {exerciseHistory.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            Aún no has registrado sesiones con este ejercicio. ¡Complétalo en Modo Entrenamiento para ver tu gráfica!
          </div>
        ) : (
          <>
            {/* Gráfica SVG Responsiva */}
            <div className="rounded-xl bg-slate-950 p-4 border border-slate-800">
              <div className="flex justify-between items-center text-xs mb-3">
                <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  {selectedExercise?.isTimed ? 'Segundos totales por sesión' : 'Peso máximo (kg)'}
                </span>
                <span className="text-blue-400 font-bold">
                  Actual: {values[values.length - 1]} {selectedExercise?.isTimed ? 's' : 'kg'}
                </span>
              </div>

              <svg viewBox="0 0 300 120" className="w-full h-36 overflow-visible">
                {/* Líneas guía */}
                <line x1="20" y1="20" x2="285" y2="20" stroke="#1e293b" strokeDasharray="3 3" />
                <line x1="20" y1="60" x2="285" y2="60" stroke="#1e293b" strokeDasharray="3 3" />
                <line x1="20" y1="100" x2="285" y2="100" stroke="#1e293b" />

                {/* Línea de progreso */}
                {exerciseHistory.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={exerciseHistory
                      .map((item, idx) => {
                        const x = 30 + (idx / (exerciseHistory.length - 1)) * 245;
                        const range = Math.max(1, maxVal - minVal);
                        const y = 95 - ((item[chartMetricKey] - minVal) / range) * 70;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />
                )}

                {/* Puntos y etiquetas */}
                {exerciseHistory.map((item, idx) => {
                  const x =
                    exerciseHistory.length === 1
                      ? 150
                      : 30 + (idx / (exerciseHistory.length - 1)) * 245;
                  const range = Math.max(1, maxVal - minVal);
                  const y =
                    exerciseHistory.length === 1
                      ? 55
                      : 95 - ((item[chartMetricKey] - minVal) / range) * 70;

                  return (
                    <g key={idx}>
                      <circle cx={x} cy={y} r="5" fill="#10b981" stroke="#0f172a" strokeWidth="2" />
                      <text
                        x={x}
                        y={y - 10}
                        textAnchor="middle"
                        fill="#f8fafc"
                        fontSize="10"
                        fontWeight="bold"
                      >
                        {item[chartMetricKey]}
                      </text>
                      <text x={x} y="114" textAnchor="middle" fill="#64748b" fontSize="9">
                        {item.date.slice(5)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Tabla de Historial Detallado */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-slate-400">Historial registrado</h4>
              {[...exerciseHistory].reverse().map((row, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-xs"
                >
                  <div>
                    <p className="font-semibold">{row.date}</p>
                    <p className="text-slate-500">
                      {row.equipment} · Técnica {row.technique}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-blue-500">
                      {selectedExercise?.isTimed ? `${row.totalReps}s totales` : `${row.maxWeight} kg`}
                    </p>
                    <p className="text-slate-400">
                      {row.totalReps} {selectedExercise?.isTimed ? 'seg' : 'reps'} · RPE {row.rpe}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Historial de Sesiones Completadas */}
      <div className="space-y-2.5">
        <h3 className="font-semibold text-sm">Últimas sesiones registradas</h3>
        {[...db.workoutLogs]
          .sort((a, b) => b.date.localeCompare(a.date))
          .map((log) => (
            <div
              key={log.id}
              className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1"
            >
              <div className="flex justify-between font-bold">
                <span>{log.routineName}</span>
                <span className="text-slate-400">{log.date}</span>
              </div>
              <p className="text-slate-500">
                Duración: {log.durationMinutes} min · {log.exercises.length} ejercicios
              </p>
              {log.generalNotes && (
                <p className="text-slate-400 italic pt-1">"{log.generalNotes}"</p>
              )}
            </div>
          ))}
      </div>
    </div>
  );
};
