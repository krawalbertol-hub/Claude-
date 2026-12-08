import type { AppData, Habit } from './types';
import { addDays, fromKey, keyOf, today, weekday, type DateKey } from './date';

export const isScheduled = (h: Habit, d: Date) => !h.archived && h.days.includes(weekday(d)) && keyOf(d) >= h.createdAt;
export const habitsFor = (data: AppData, d: Date) => data.habits.filter((h) => !h.archived && h.days.includes(weekday(d)));

/** Valor registrado (incluye el cronómetro en marcha si se pasa `now`) */
export function valueOf(data: AppData, h: Habit, key: DateKey, now?: number) {
  let v = data.logs[key]?.[h.id] || 0;
  if (now && data.timer && data.timer.habitId === h.id && data.timer.date === key) v += (now - data.timer.startedAt) / 60000;
  return v;
}
export const progressOf = (data: AppData, h: Habit, key: DateKey, now?: number) => Math.min(1, valueOf(data, h, key, now) / (h.target || 1));
export const isDone = (data: AppData, h: Habit, key: DateKey) => progressOf(data, h, key) >= 1;

/** Progreso medio del día (0–1) sobre los hábitos programados; null si no hay ninguno */
export function dayScore(data: AppData, d: Date, filter?: (h: Habit) => boolean, now?: number): number | null {
  const k = keyOf(d);
  const hs = habitsFor(data, d).filter((h) => !filter || filter(h));
  if (!hs.length) return null;
  return hs.reduce((a, h) => a + progressOf(data, h, k, now), 0) / hs.length;
}

/** Racha del hábito: días programados seguidos completados (hoy cuenta si ya está hecho) */
export function habitStreak(data: AppData, h: Habit, from = today()) {
  let d = new Date(from); let n = 0; let first = true;
  for (let i = 0; i < 400; i++) {
    if (keyOf(d) < h.createdAt && !data.logs[keyOf(d)]?.[h.id]) break;
    if (h.days.includes(weekday(d))) {
      if (isDone(data, h, keyOf(d))) n++;
      else if (!first) break;
    }
    first = false;
    d = addDays(d, -1);
  }
  return n;
}

export function bestStreak(data: AppData, h: Habit) {
  const keys = Object.keys(data.logs).sort();
  const startKey = [h.createdAt, keys[0]].filter(Boolean).sort()[0] as DateKey;
  let d = fromKey(startKey); const end = today(); let cur = 0; let best = 0;
  while (d <= end) {
    if (h.days.includes(weekday(d))) {
      if (isDone(data, h, keyOf(d))) { cur++; best = Math.max(best, cur); } else if (keyOf(d) !== keyOf(end)) cur = 0;
    }
    d = addDays(d, 1);
  }
  return best;
}

/** Días seguidos con todos los hábitos completos */
export function perfectStreak(data: AppData) {
  let d = today(); let n = 0; let first = true;
  for (let i = 0; i < 400; i++) {
    const s = dayScore(data, d);
    if (s === null) { /* día sin hábitos: no corta */ } else if (s >= 1) n++; else if (!first) break;
    first = false;
    d = addDays(d, -1);
  }
  return n;
}

/** % de cumplimiento de un hábito en los últimos `days` días */
export function rate(data: AppData, h: Habit, days = 30) {
  let total = 0; let sum = 0; let d = today();
  for (let i = 0; i < days; i++) {
    if (h.days.includes(weekday(d)) && keyOf(d) >= h.createdAt) { total++; sum += progressOf(data, h, keyOf(d)); }
    d = addDays(d, -1);
  }
  return total ? sum / total : 0;
}

export function totalDone(data: AppData, h?: Habit) {
  let n = 0;
  for (const [k, v] of Object.entries(data.logs)) {
    for (const hab of data.habits) if ((!h || h.id === hab.id) && (v[hab.id] || 0) >= hab.target) n++;
    void k;
  }
  return n;
}

export const RING_GROUPS = {
  all: { label: 'Hábitos', color: 'pink', filter: undefined as undefined | ((h: Habit) => boolean) },
  body: { label: 'Cuerpo', color: 'green', filter: (h: Habit) => h.category === 'deporte' || h.category === 'cuidado' },
  mind: { label: 'Mente', color: 'cyan', filter: (h: Habit) => h.category === 'mente' || h.category === 'otro' },
};
