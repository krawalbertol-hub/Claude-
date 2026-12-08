// Fechas en hora local. Semana de lunes (0) a domingo (6).
export type DateKey = string; // 'YYYY-MM-DD'

const pad = (n: number) => String(n).padStart(2, '0');
export const keyOf = (d: Date): DateKey => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromKey = (k: DateKey) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
export const todayKey = () => keyOf(new Date());
export const addDays = (d: Date, n: number) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };
export const weekday = (d: Date) => (d.getDay() + 6) % 7; // 0 = lunes
export const startOfWeek = (d: Date) => { const r = new Date(d); r.setHours(0, 0, 0, 0); return addDays(r, -weekday(r)); };
export const sameDay = (a: Date, b: Date) => keyOf(a) === keyOf(b);
export const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
export const daysInMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();

export const DAY_SHORT = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
export const DAY_ABBR = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
export const DAY_NAME = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
export const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const longDate = (d: Date) => `${DAY_NAME[weekday(d)]}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;

/** 'HH:MM' → minutos desde medianoche */
export const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const fmtMin = (m: number) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
export const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

/** 90 → «1 h 30 min» */
export function duration(min: number) {
  const h = Math.floor(min / 60); const m = Math.round(min % 60);
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}
