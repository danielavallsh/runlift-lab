import { AppDatabase } from '../types/workout';
import { createDefaultDatabase } from '../data/initialProgram';

const STORAGE_KEY = 'runlift_lab_db_v1';

export class StorageService {
  static load(): AppDatabase {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = createDefaultDatabase();
        this.save(initial);
        return initial;
      }
      const parsed = JSON.parse(raw) as Partial<AppDatabase>;
      const fallback = createDefaultDatabase();

      // Fusión segura para no perder datos del usuario tras actualizaciones de la app
      return {
        version: fallback.version,
        settings: { ...fallback.settings, ...(parsed.settings || {}) },
        exercises: parsed.exercises && parsed.exercises.length > 0 ? parsed.exercises : fallback.exercises,
        routines: parsed.routines && parsed.routines.length > 0 ? parsed.routines : fallback.routines,
        schedule: parsed.schedule || fallback.schedule,
        workoutLogs: parsed.workoutLogs || [],
        readinessHistory: parsed.readinessHistory || []
      };
    } catch (error) {
      console.error('Error cargando base de datos local:', error);
      return createDefaultDatabase();
    }
  }

  static save(db: AppDatabase): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (error) {
      console.error('Error guardando datos localmente:', error);
    }
  }

  static exportBackup(db: AppDatabase): void {
    const dataStr = JSON.stringify(db, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateTag = new Date().toISOString().split('T')[0];
    link.href = url;
    link.download = `runlift-backup-${dateTag}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  static async importBackup(file: File): Promise<AppDatabase> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string) as AppDatabase;
          if (!parsed.settings || !parsed.routines || !Array.isArray(parsed.workoutLogs)) {
            throw new Error('Formato de copia de seguridad inválido.');
          }
          this.save(parsed);
          resolve(parsed);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
      reader.readAsText(file);
    });
  }

  static clearDemoLogs(db: AppDatabase): AppDatabase {
    const cleaned: AppDatabase = {
      ...db,
      workoutLogs: db.workoutLogs.filter((l) => !l.id.startsWith('demo-'))
    };
    this.save(cleaned);
    return cleaned;
  }

  static resetAll(): AppDatabase {
    const fresh = createDefaultDatabase();
    this.save(fresh);
    return fresh;
  }
}