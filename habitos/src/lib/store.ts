import { useSyncExternalStore } from 'react';
import type { AppData, Habit, ScheduleBlock, Settings } from './types';
import { defaultData } from '../data/defaults';
import { todayKey, type DateKey } from './date';

const KEY = 'habitos-data-v1';

function load(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw) as AppData;
      if (d && d.version === 1 && Array.isArray(d.habits)) return { ...defaultData(), ...d, settings: { ...defaultData().settings, ...d.settings } };
    }
  } catch { /* datos dañados: se empieza de cero */ }
  return defaultData();
}

let state: AppData = load();
try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* sin espacio */ }
const listeners = new Set<() => void>();

function set(next: AppData) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* sin espacio */ }
  listeners.forEach((l) => l());
}

export const getState = () => state;
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export function useStore<T>(sel: (s: AppData) => T): T {
  return useSyncExternalStore(subscribe, () => sel(state));
}

export const uid = () => Math.random().toString(36).slice(2, 9);

export const actions = {
  /** Fija el valor registrado de un hábito en un día */
  setValue(habitId: string, date: DateKey, value: number) {
    const day = { ...(state.logs[date] || {}) };
    if (value <= 0) delete day[habitId]; else day[habitId] = value;
    const logs = { ...state.logs, [date]: day };
    if (!Object.keys(day).length) delete logs[date];
    set({ ...state, logs });
  },
  addValue(habitId: string, date: DateKey, delta: number) {
    const cur = state.logs[date]?.[habitId] || 0;
    actions.setValue(habitId, date, Math.max(0, cur + delta));
  },
  saveHabit(h: Habit) {
    const exists = state.habits.some((x) => x.id === h.id);
    set({ ...state, habits: exists ? state.habits.map((x) => (x.id === h.id ? h : x)) : [...state.habits, h] });
  },
  deleteHabit(id: string) {
    const logs: AppData['logs'] = {};
    for (const [k, v] of Object.entries(state.logs)) { const { [id]: _, ...rest } = v; if (Object.keys(rest).length) logs[k] = rest; }
    set({ ...state, habits: state.habits.filter((h) => h.id !== id), logs, timer: state.timer?.habitId === id ? null : state.timer });
  },
  moveHabit(id: string, dir: -1 | 1) {
    const hs = [...state.habits]; const i = hs.findIndex((h) => h.id === id); const j = i + dir;
    if (i < 0 || j < 0 || j >= hs.length) return;
    [hs[i], hs[j]] = [hs[j], hs[i]];
    set({ ...state, habits: hs });
  },
  saveBlock(b: ScheduleBlock) {
    const exists = state.blocks.some((x) => x.id === b.id);
    set({ ...state, blocks: exists ? state.blocks.map((x) => (x.id === b.id ? b : x)) : [...state.blocks, b] });
  },
  deleteBlock(id: string) { set({ ...state, blocks: state.blocks.filter((b) => b.id !== id) }); },
  startTimer(habitId: string, date = todayKey()) {
    actions.stopTimer();
    set({ ...state, timer: { habitId, date, startedAt: Date.now() } });
  },
  /** Para el cronómetro y suma los minutos al hábito */
  stopTimer() {
    const t = state.timer;
    if (!t) return;
    const mins = Math.round((Date.now() - t.startedAt) / 60000);
    set({ ...state, timer: null });
    if (mins > 0) actions.addValue(t.habitId, t.date, mins);
  },
  setSettings(p: Partial<Settings>) { set({ ...state, settings: { ...state.settings, ...p } }); },
  replaceAll(d: AppData) { set(d); },
  reset() { set(defaultData()); },
};
