import type { AppData, Habit, ScheduleBlock } from '../lib/types';
import { todayKey } from '../lib/date';

// Tus hábitos y tu horario. Todo se puede cambiar desde la app.
const L = 0, M = 1, X = 2, J = 3, V = 4, S = 5, D = 6;
const ALL = [L, M, X, J, V, S, D];
const WEEKDAYS = [L, M, X, J, V];

export function defaultHabits(): Habit[] {
  const c = todayKey();
  return [
    { id: 'gym', name: 'Gimnasio', icon: 'dumbbell', color: 'red', category: 'deporte', kind: 'time', target: 90, days: [L, M, X, J], start: '17:00', end: '18:30', note: 'Hora por defecto: cámbiala a la tuya.', createdAt: c },
    { id: 'club-mj', name: 'Entreno con el club', icon: 'run', color: 'orange', category: 'deporte', kind: 'check', target: 1, days: [M, J], start: '20:30', end: '22:00', createdAt: c },
    { id: 'club-v', name: 'Entreno con el club', icon: 'run', color: 'orange', category: 'deporte', kind: 'check', target: 1, days: [V], start: '20:00', end: '21:00', createdAt: c },
    { id: 'estudiar', name: 'Estudiar', icon: 'graduation', color: 'blue', category: 'mente', kind: 'time', target: 120, days: WEEKDAYS, createdAt: c },
    { id: 'leer', name: 'Leer', icon: 'book', color: 'indigo', category: 'mente', kind: 'time', target: 30, days: ALL, createdAt: c },
    { id: 'proyectos', name: 'Mis proyectos', icon: 'laptop', color: 'purple', category: 'mente', kind: 'time', target: 60, days: [L, X], note: 'Objetivo: 1 h (hasta 2 h).', createdAt: c },
    { id: 'cara', name: 'Lavarme la cara', icon: 'drop', color: 'cyan', category: 'cuidado', kind: 'count', target: 2, days: ALL, createdAt: c },
    { id: 'dientes', name: 'Lavarme los dientes', icon: 'tooth', color: 'mint', category: 'cuidado', kind: 'count', target: 3, days: ALL, createdAt: c },
  ];
}

export function defaultBlocks(): ScheduleBlock[] {
  return [
    { id: 'insti', name: 'Instituto', icon: 'school', color: 'gray', days: WEEKDAYS, start: '08:00', end: '15:45' },
    { id: 'descanso', name: 'Descanso', icon: 'cup', color: 'yellow', days: WEEKDAYS, start: '14:45', end: '15:30' },
  ];
}

export function defaultData(): AppData {
  return {
    version: 1,
    habits: defaultHabits(),
    blocks: defaultBlocks(),
    logs: {},
    timer: null,
    settings: { theme: 'auto', showSchedule: true, name: '' },
  };
}
