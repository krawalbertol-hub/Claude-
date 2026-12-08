// Iconos de línea al estilo de SF Symbols (24×24, trazo redondeado).
const P: Record<string, string> = {
  // Hábitos
  dumbbell: 'M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11',
  run: 'M14 4.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM8 21l3-6 3 2v5M6 11l3-3 4 1 2 3 3 1M11 15l1.5-6',
  ball: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7.5l4 2.9-1.5 4.7h-5L8 10.4l4-2.9ZM12 3v4.5M16 10.4l4.6-1.5M14.5 15.1l2.8 3.9M9.5 15.1l-2.8 3.9M8 10.4 3.4 8.9',
  drop: 'M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11Z',
  tooth: 'M7.5 3.5c2 0 2.6 1 4.5 1s2.5-1 4.5-1C19 3.5 20 5.6 20 8c0 3-1.5 4.5-2 7.5-.4 2.6-.8 5-2.3 5-1.6 0-1.6-4.5-3.7-4.5s-2.1 4.5-3.7 4.5C6.8 20.5 6.4 18.1 6 15.5 5.5 12.5 4 11 4 8c0-2.4 1-4.5 3.5-4.5Z',
  sparkles: 'M10 3l1.6 4.4L16 9l-4.4 1.6L10 15l-1.6-4.4L4 9l4.4-1.6L10 3ZM18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8L18 14Z',
  graduation: 'M2 9.5 12 5l10 4.5L12 14 2 9.5ZM6 11.5V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.5M22 9.5V15',
  book: 'M12 6.5C10.5 5 8.3 4.5 4 4.5v14c4.3 0 6.5.5 8 2 1.5-1.5 3.7-2 8-2v-14c-4.3 0-6.5.5-8 2ZM12 6.5v14',
  laptop: 'M5 5.5h14a1 1 0 0 1 1 1V16H4V6.5a1 1 0 0 1 1-1ZM2 16h20v1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1Z',
  hammer: 'M13.5 7.5 4 17a2 2 0 0 0 3 3l9.5-9.5M11 5l3-2 6 6-2 3-7-7Z',
  brain: 'M9.5 4A2.5 2.5 0 0 0 7 6.5 3 3 0 0 0 4.5 11a3 3 0 0 0 1 4.5A3 3 0 0 0 9.5 20c1.4 0 2.5-1 2.5-2.5V6.5A2.5 2.5 0 0 0 9.5 4ZM14.5 4A2.5 2.5 0 0 1 17 6.5a3 3 0 0 1 2.5 4.5 3 3 0 0 1-1 4.5 3 3 0 0 1-4 4.5c-1.4 0-2.5-1-2.5-2.5',
  heart: 'M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.4 12 20 12 20Z',
  bed: 'M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5M7 11.5a1.5 1.5 0 1 0 0-.1',
  water: 'M7 3h10l-1.5 17a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1L7 3ZM7.5 8h9',
  leaf: 'M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19l7-7',
  walk: 'M13 4.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM9 22l2.5-7 2.5 2.5V22M7.5 12l2-4.5 3.5.5 2 3.5 2.5 1M11.5 15l1.5-7',
  bike: 'M5.5 18a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM18.5 18a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM5.5 14.5 9 7h5M8 7h3M18.5 14.5 15 7l-5 7.5h4.5',
  music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3ZM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3Z',
  pencil: 'M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4',
  phone: 'M7 2.5h10a1 1 0 0 1 1 1v17a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-17a1 1 0 0 1 1-1ZM10.5 18.5h3',
  meditate: 'M12 6.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM12 9v5M6 12l6-3 6 3M4.5 19.5c2-1 4.5-1.5 7.5-1.5s5.5.5 7.5 1.5M8 16.5l4-2.5 4 2.5',
  flame: 'M12 21c3.9 0 7-2.8 7-6.8 0-4.7-4.5-6.2-5-11.2-3 2-5 5.2-4.5 8.5C8 10.5 7.3 9 7 8c-1.5 2-2 4-2 6.2C5 18.2 8.1 21 12 21Z',
  star: 'm12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9L12 3Z',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z',
  school: 'M3 21V10l9-6 9 6v11M3 21h18M9.5 21v-5h5v5M12 11.5a1.5 1.5 0 1 0 0-.1',
  cup: 'M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V8ZM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 2.5v2.5M11 2.5v2.5M14 2.5v2.5',
  briefcase: 'M3 8h18v11H3V8ZM8.5 8V5.5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1V8M3 13h18',
  pill: 'M10.5 20.5a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 7l-6 6ZM7 10l7 7',
  // Interfaz
  check: 'M5 12.5l4.5 4.5L19 7.5',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  chevronRight: 'M9 5l7 7-7 7',
  chevronLeft: 'M15 5l-7 7 7 7',
  chevronDown: 'M5 9l7 7 7-7',
  calendar: 'M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7ZM4 10h16M8 3v4M16 3v4',
  chart: 'M5 20V12M10 20V6M15 20v-9M20 20V9',
  list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  todayRing: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z',
  play: 'M8 5.5v13l10.5-6.5L8 5.5Z',
  pause: 'M8 5v14M16 5v14',
  clock: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  archive: 'M3 4h18v4H3V4ZM5 8v12h14V8M10 12h4',
  arrowUp: 'M12 19V5M6 11l6-6 6 6',
  arrowDown: 'M12 5v14M6 13l6 6 6-6',
  share: 'M12 15V3M7 8l5-5 5 5M5 12v8h14v-8',
  download: 'M12 3v12M7 10l5 5 5-5M5 21h14',
  reset: 'M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z',
  close: 'M6 6l12 12M18 6 6 18',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  repeat: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',
};

export const HABIT_ICONS = ['dumbbell', 'run', 'ball', 'walk', 'bike', 'meditate', 'drop', 'tooth', 'sparkles', 'pill', 'water', 'leaf', 'heart', 'bed', 'graduation', 'book', 'pencil', 'laptop', 'hammer', 'brain', 'music', 'phone', 'briefcase', 'flame', 'star', 'sun', 'moon', 'school', 'cup', 'target', 'bolt', 'clock'];

export function Icon({ name, size = 22, stroke = 2, className, fill }: { name: string; size?: number; stroke?: number; className?: string; fill?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name] ?? P.star} />
    </svg>
  );
}
