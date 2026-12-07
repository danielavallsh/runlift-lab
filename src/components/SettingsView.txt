import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  RotateCcw,
  Sun,
  Moon,
  Dumbbell,
  Layers,
  CheckCircle2
} from 'lucide-react';
import { AppDatabase } from '../types/workout';
import { StorageService } from '../services/storage';
import { EIGHT_WEEK_PHASES } from '../data/initialProgram';

interface SettingsViewProps {
  db: AppDatabase;
  onUpdateDb: (newDb: AppDatabase) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ db, onUpdateDb }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const notify = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const handleToggleTheme = () => {
    const nextTheme = db.settings.theme === 'dark' ? 'light' : 'dark';
    const updated: AppDatabase = {
      ...db,
      settings: { ...db.settings, theme: nextTheme }
    };
    onUpdateDb(updated);
  };

  const handleWeekChange = (week: number) => {
    const updated: AppDatabase = {
      ...db,
      settings: { ...db.settings, currentProgramWeek: week }
    };
    onUpdateDb(updated);
    notify(`Programa actualizado a Semana ${week}`);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await StorageService.importBackup(file);
      onUpdateDb(imported);
      notify('Copia de seguridad restaurada correctamente.');
    } catch {
      notify('Error: El archivo seleccionado no es una copia válida.');
    }
  };

  const handleReset = () => {
    if (
      window.confirm(
        '¿Seguro que quieres reiniciar todos tus datos? Te recomendamos exportar una copia antes.'
      )
    ) {
      const fresh = StorageService.resetAll();
      onUpdateDb(fresh);
      notify('Aplicación restablecida a los valores iniciales.');
    }
  };

  return (
    <div className="space-y-5 pb-24">
      <div>
        <h1 className="text-2xl font-bold">Ajustes y Datos</h1>
        <p className="text-xs text-slate-500">Privacidad 100% local en tu dispositivo</p>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {statusMsg}
        </div>
      )}

      {/* Programa de 8 Semanas */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <Layers className="w-4 h-4 text-blue-500" />
          Programa Inicial de 8 Semanas
        </h3>
        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((w) => (
            <button
              key={w}
              onClick={() => handleWeekChange(w)}
              className={`py-2 rounded-xl text-xs font-bold border transition ${
                db.settings.currentProgramWeek === w
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-100 dark:bg-slate-800 border-transparent text-slate-500'
              }`}
            >
              Sem {w}
            </button>
          ))}
        </div>
        <div className="space-y-2 pt-1">
          {EIGHT_WEEK_PHASES.map((phase, i) => (
            <div
              key={i}
              className={`p-2.5 rounded-xl text-xs border ${
                phase.weeks.includes(db.settings.currentProgramWeek)
                  ? 'bg-blue-500/10 border-blue-500/30'
                  : 'border-slate-200 dark:border-slate-800 opacity-70'
              }`}
            >
              <p className="font-bold">{phase.title}</p>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5">{phase.summary}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Perfil Deportivo y Equipamiento */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 text-xs">
        <h3 className="font-semibold text-sm flex items-center gap-2">
          <Dumbbell className="w-4 h-4 text-blue-500" />
          Tu Perfil y Material Configurado
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-950">
            <p className="text-slate-400">Running semanal</p>
            <p className="font-bold mt-0.5">3 días · 7-8 km (~5:50/km)</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-950">
            <p className="text-slate-400">Peso máximo discos</p>
            <p className="font-bold mt-0.5">{db.settings.maxEquipmentWeightKg} kg totales</p>
          </div>
        </div>
        <p className="text-slate-500">
          Material: Esterilla, mancuernas ajustables, discos intercambiables (20 kg máx.) y barra de unión (0 kg).
        </p>
      </div>

      {/* Apariencia */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-sm">Apariencia visual</h3>
          <p className="text-xs text-slate-500">Alterna entre modo oscuro y claro</p>
        </div>
        <button
          onClick={handleToggleTheme}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
        >
          {db.settings.theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4 text-amber-400" /> Modo Claro
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-blue-500" /> Modo Oscuro
            </>
          )}
        </button>
      </div>

      {/* Copias de Seguridad y Privacidad */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <h3 className="font-semibold text-sm">Copias de Seguridad (JSON)</h3>
        <p className="text-xs text-slate-500">
          Tus entrenamientos se guardan automáticamente en este navegador. Exporta una copia periódicamente para tener respaldo total.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => StorageService.exportBackup(db)}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold"
          >
            <Download className="w-4 h-4" /> Exportar datos
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold"
          >
            <Upload className="w-4 h-4" /> Importar copia
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
        </div>

        <button
          onClick={handleReset}
          className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-rose-500/30 text-rose-500 text-xs font-medium mt-2"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reiniciar aplicación de fábrica
        </button>
      </div>
    </div>
  );
};
