import type { DateKey } from './date';

export type Category = 'deporte' | 'cuidado' | 'mente' | 'otro';
/** check = hecho / no hecho · count = veces al día · time = minutos al día */
export type HabitKind = 'check' | 'count' | 'time';

export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string; // clave de COLORS
  category: Category;
  kind: HabitKind;
  target: number; // veces o minutos (1 para check)
  days: number[]; // 0 = lunes … 6 = domingo
  start?: string; // 'HH:MM' opcional: aparece en la agenda
  end?: string;
  note?: string;
  archived?: boolean;
  createdAt: DateKey;
}

/** Bloque fijo del horario que no se marca (instituto, descanso…) */
export interface ScheduleBlock {
  id: string;
  name: string;
  icon: string;
  color: string;
  days: number[];
  start: string;
  end: string;
}

export interface Timer { habitId: string; date: DateKey; startedAt: number }

export interface Settings {
  theme: 'auto' | 'light' | 'dark';
  showSchedule: boolean;
  name: string;
}

export interface AppData {
  version: 1;
  habits: Habit[];
  blocks: ScheduleBlock[];
  logs: Record<DateKey, Record<string, number>>;
  timer: Timer | null;
  settings: Settings;
}
