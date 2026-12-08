import { useRef, useState } from 'react';
import type { Habit } from '../lib/types';
import { actions, useStore } from '../lib/store';
import { progressOf, valueOf } from '../lib/stats';
import { cssColor } from '../lib/colors';
import { DAY_SHORT, duration, type DateKey } from '../lib/date';
import { Badge, Ring } from './ui';
import { Icon } from './Icon';

export function daysLabel(days: number[]) {
  const s = [...days].sort();
  if (s.length === 7) return 'Todos los días';
  if (s.join() === '0,1,2,3,4') return 'Lunes a viernes';
  if (s.join() === '5,6') return 'Fines de semana';
  return s.map((d) => DAY_SHORT[d]).join(' · ');
}

export function goalLabel(h: Habit) {
  if (h.kind === 'count') return `${h.target} ${h.target === 1 ? 'vez' : 'veces'} al día`;
  if (h.kind === 'time') return duration(h.target);
  return 'Una vez';
}

export function valueLabel(h: Habit, v: number) {
  if (h.kind === 'count') return `${Math.floor(v)}/${h.target}`;
  if (h.kind === 'time') return `${Math.floor(v)}/${h.target} min`;
  return v >= 1 ? 'Hecho' : 'Pendiente';
}

/** Fila de hábito con su control rápido: marcar, sumar una vez o cronómetro */
export function HabitRow({ h, date, now, onOpen, readOnly }: { h: Habit; date: DateKey; now: number; onOpen: () => void; readOnly?: boolean }) {
  const data = useStore((s) => s);
  const v = valueOf(data, h, date, now);
  const p = progressOf(data, h, date, now);
  const done = p >= 1;
  const running = data.timer?.habitId === h.id && data.timer.date === date;
  const [popKey, setPopKey] = useState(0);
  const press = useRef<number | null>(null);
  const long = useRef(false);

  const tap = () => {
    if (long.current) { long.current = false; return; }
    if (h.kind === 'check') actions.setValue(h.id, date, done ? 0 : 1);
    else if (h.kind === 'count') actions.setValue(h.id, date, done ? 0 : Math.floor(v) + 1);
    else if (running) actions.stopTimer();
    else if (done) actions.setValue(h.id, date, 0);
    else actions.startTimer(h.id, date);
    if (!done) setPopKey((k) => k + 1);
  };
  // Mantener pulsado: en «tiempo» marca el objetivo completo; en «veces» resta una
  const down = () => {
    long.current = false;
    press.current = window.setTimeout(() => {
      long.current = true;
      if (h.kind === 'time') { if (running) actions.stopTimer(); actions.setValue(h.id, date, done ? 0 : h.target); }
      else if (h.kind === 'count') actions.addValue(h.id, date, -1);
      navigator.vibrate?.(10);
    }, 550);
  };
  const up = () => { if (press.current) clearTimeout(press.current); };

  const col = cssColor(h.color);
  const time = h.start && h.end ? `${h.start}–${h.end}` : h.start;
  const ctrlLabel = h.kind === 'check' ? (done ? 'Desmarcar' : 'Marcar como hecho')
    : h.kind === 'count' ? (done ? 'Reiniciar' : 'Sumar una vez')
    : running ? 'Parar cronómetro' : done ? 'Reiniciar' : 'Iniciar cronómetro';

  return (
    <div className={`habit-row ${done ? 'done' : ''}`}>
      <button type="button" className="info" onClick={onOpen} style={{ display: 'flex', alignItems: 'center', gap: 12 }} aria-label={`${h.name}, ${valueLabel(h, v)}. Ver detalles`}>
        <Badge icon={h.icon} color={h.color} />
        <span style={{ minWidth: 0, flex: 1 }}>
          <div className="name">{h.name}</div>
          <div className="meta">
            {running && <span className="live-dot" aria-hidden="true" />}
            <span className="tabular" style={{ color: done ? col : undefined, fontWeight: done ? 600 : undefined }}>{valueLabel(h, v)}</span>
            {time && <><span aria-hidden="true">·</span><span className="tabular">{time}</span></>}
          </div>
          {h.kind !== 'check' && <div className="bar"><i style={{ width: `${p * 100}%`, background: col }} /></div>}
        </span>
      </button>
      {!readOnly && (
        <button
          key={popKey}
          type="button"
          className={`ctrl ${popKey ? 'pop' : ''}`}
          onClick={tap}
          onPointerDown={down}
          onPointerUp={up}
          onPointerLeave={up}
          onContextMenu={(e) => e.preventDefault()}
          aria-label={ctrlLabel}
          aria-pressed={done}
        >
          {h.kind === 'check' ? (
            <span style={{ width: 30, height: 30, borderRadius: '50%', display: 'grid', placeItems: 'center', border: done ? 'none' : `2px solid var(--label3)`, background: done ? col : 'transparent', color: '#fff', transition: 'background .25s' }}>
              {done && <Icon name="check" size={18} stroke={3} />}
            </span>
          ) : (
            <Ring value={p} color={h.color} size={38} width={4.5}>
              {done ? <span style={{ color: col }}><Icon name="check" size={18} stroke={3} /></span>
                : h.kind === 'time' ? <span style={{ color: col }}><Icon name={running ? 'pause' : 'play'} size={14} stroke={2.6} fill={!running} /></span>
                : <span className="lbl" style={{ color: col }}>{Math.floor(v)}</span>}
            </Ring>
          )}
        </button>
      )}
    </div>
  );
}
