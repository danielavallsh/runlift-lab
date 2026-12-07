# RunLift Lab — Entrenamiento de Fuerza para Corredores

Aplicación web progresiva (PWA) diseñada para gestionar rutinas de fuerza en casa (con mancuernas ajustables, barra de unión y esterilla hasta 20 kg) en coordinación con un plan de running de 3 días semanales.

## Características principales
- **Panel Diario:** Control de fatiga autodeclarada y acceso directo al entrenamiento del día.
- **Calendario Semanal y Mensual:** Coordinación entre fuerza, running y descanso con alertas de sobrecarga en piernas.
- **Modo Entrenamiento Móvil:** Registro de series, pesos (sin contar el peso nulo de la barra de unión), repeticiones, RPE, historial anterior y temporizador de descanso configurable.
- **Progresión Inteligente (Tope 20 kg):** Sugiere subidas graduales de peso y, al llegar a 20 kg, propone progresión mediante tempo lento o variantes unilaterales.
- **100% Privado y Offline:** Almacenamiento local persistente con exportación e importación en JSON.

## Instalación local
1. Instala Node.js (versión 18 o superior).
2. Abre una terminal en la carpeta del proyecto y ejecuta:
   ```bash
   npm install
   npm run dev