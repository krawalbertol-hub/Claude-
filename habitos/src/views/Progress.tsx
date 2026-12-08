import { useMemo, useState } from 'react';
import { useStore } from '../lib/store';
import { bestStreak, dayScore, habitStreak, perfectStreak, progressOf, rate, RING_GROUPS, totalDone } from '../lib/stats';
import { addDays, cap, DAY_SHORT, daysInMonth, keyOf, MONTHS, sameDay, startOfMonth, startOfWeek, today, weekday } from '../lib/date';
import { cssColor } from '../lib/colors';
import type { AppData, Habit } from '../lib/types';
import { NavHeader, Ring, Rings, Segmented } from '../components/ui';
import { Icon } from '../components/Icon';

/** Calendario mensual: cada día con su anillo (o el hábito concreto si se pasa `habit`) */
export function MonthCalendar({ data, habit, onDay }: { data: AppData; habit?: Habit; onDay?: (d: Date) => void }) {
  const [m, setM] = useState(() => startOfMonth(today()));
  const first = weekday(m); const n = daysInMonth(m);
  const cells: (Date | null)[] = [...Array(first).fill(null), ...Array.from({ length: n }, (_, i) => new Date(m.getFullYear(), m.getMonth(), i + 1))];
  const t = today();
  return (
    <div className="group">
      <div className="month-head">
        <h3>{cap(MONTHS[m.getMonth()])} {m.getFullYear()}</h3>
        <div className="nav">
          <button type="button" onClick={() => setM(new Date(m.getFullYear(), m.getMonth() - 1, 1))} aria-label="Mes anterior"><Icon name="chevronLeft" size={20} stroke={2.4} /></button>
          <button type="button" onClick={() => setM(new Date(m.getFullYear(), m.getMonth() + 1, 1))} aria-label="Mes siguiente"><Icon name="chevronRight" size={20} stroke={2.4} /></button>
        </div>
      </div>
      <div className="cal">
        {DAY_SHORT.map((d) => <span key={d} className="wd">{d}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const fut = d > t; const isT = sameDay(d, t);
          if (habit) {
            const on = habit.days.includes(weekday(d));
            const p = progressOf(data, habit, keyOf(d));
            const col = cssColor(habit.color);
            const content = (
              <span className={`dot ${p >= 1 ? 'on' : ''}`} style={{ background: p >= 1 ? col : undefined, opacity: on || p > 0 ? 1 : 0.35, outline: isT ? `2px solid ${col}` : undefined, outlineOffset: 2, color: p >= 1 ? '#fff' : on ? 'var(--label)' : 'var(--label3)' }}>
                {p > 0 && p < 1 ? <Ring value={p} color={habit.color} size={34} width={3.5}><span className="tabular" style={{ fontSize: 15, fontWeight: 600 }}>{d.getDate()}</span></Ring> : d.getDate()}
              </span>
            );
            return (
              <button key={i} type="button" className={`cell ${fut ? 'future' : ''}`} disabled={fut || !onDay} onClick={() => onDay?.(d)} aria-label={`${d.getDate()}: ${p >= 1 ? 'hecho' : on ? 'no hecho' : 'no toca'}`}>
                {content}
              </button>
            );
          }
          const vals = [RING_GROUPS.all, RING_GROUPS.body, RING_GROUPS.mind].map((g) => dayScore(data, d, g.filter) ?? 0);
          return (
            <button key={i} type="button" className={`cell ${fut ? 'future' : ''} ${isT ? 'today' : ''}`} disabled={!onDay} onClick={() => onDay?.(d)} aria-label={`${d.getDate()} de ${MONTHS[d.getMonth()]}: ${Math.round(vals[0] * 100)}%`}>
              <span className="n tabular">{d.getDate()}</span>
              <Rings values={fut ? [0, 0, 0] : vals} colors={['pink', 'green', 'cyan']} size={30} width={3.6} gap={0.8} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Progress({ openHabit, goToDay }: { openHabit: (id: string) => void; goToDay: (d: Date) => void }) {
  const data = useStore((s) => s);
  const [period, setPeriod] = useState<'week' | 'month'>('week');
  const habits = data.habits.filter((h) => !h.archived);
  const t = today();

  const stats = useMemo(() => {
    const days = period === 'week' ? 7 : 30;
    let sum = 0, cnt = 0, perfect = 0;
    for (let i = 0; i < days; i++) { const s = dayScore(data, addDays(t, -i)); if (s !== null) { sum += s; cnt++; if (s >= 1) perfect++; } }
    let best = 0; for (const h of habits) best = Math.max(best, bestStreak(data, h));
    return { pct: cnt ? sum / cnt : 0, perfect, streak: perfectStreak(data), best, total: totalDone(data) };
  }, [data, period]); // eslint-disable-line react-hooks/exhaustive-deps

  // Barras: 7 días o las últimas 8 semanas
  const bars = period === 'week'
    ? Array.from({ length: 7 }, (_, i) => { const d = addDays(startOfWeek(t), i); return { label: DAY_SHORT[i], v: d > t ? null : dayScore(data, d) ?? 0, hl: sameDay(d, t) }; })
    : Array.from({ length: 8 }, (_, i) => {
        const ws = addDays(startOfWeek(t), -7 * (7 - i)); let s = 0, c = 0;
        for (let k = 0; k < 7; k++) { const d = addDays(ws, k); if (d > t) break; const v = dayScore(data, d); if (v !== null) { s += v; c++; } }
        return { label: `${ws.getDate()}/${ws.getMonth() + 1}`, v: c ? s / c : 0, hl: i === 7 };
      });

  // Mapa de calor: últimas 20 semanas
  const heatStart = addDays(startOfWeek(t), -7 * 19);
  const heat = Array.from({ length: 140 }, (_, i) => addDays(heatStart, i));

  return (
    <>
      <NavHeader title="Progreso" eyebrow="Tu constancia" />
      <div className="screen">
        <Segmented label="Periodo" value={period} onChange={setPeriod} options={[{ value: 'week', label: 'Semana' }, { value: 'month', label: 'Mes' }]} />

        <div className="widgets section" style={{ marginTop: 14 }}>
          <div className="widget" style={{ minHeight: 120 }}>
            <span className="w-label" style={{ color: 'var(--c-pink)' }}><Icon name="target" size={15} stroke={2.4} /> Cumplido</span>
            <span className="w-big tabular" style={{ marginTop: 'auto' }}>{Math.round(stats.pct * 100)}<span className="w-unit">%</span></span>
            <span className="w-foot">{period === 'week' ? 'Últimos 7 días' : 'Últimos 30 días'}</span>
          </div>
          <div className="widget" style={{ minHeight: 120 }}>
            <span className="w-label" style={{ color: 'var(--c-green)' }}><Icon name="star" size={15} stroke={2.4} /> Días perfectos</span>
            <span className="w-big tabular" style={{ marginTop: 'auto' }}>{stats.perfect}</span>
            <span className="w-foot">Con todo hecho</span>
          </div>
          <div className="widget" style={{ minHeight: 120 }}>
            <span className="w-label" style={{ color: 'var(--c-orange)' }}><Icon name="flame" size={15} stroke={2.4} /> Racha</span>
            <span className="w-big tabular" style={{ marginTop: 'auto' }}>{stats.streak}<span className="w-unit">días</span></span>
            <span className="w-foot">Mejor de un hábito: {stats.best}</span>
          </div>
          <div className="widget" style={{ minHeight: 120 }}>
            <span className="w-label" style={{ color: 'var(--c-cyan)' }}><Icon name="check" size={15} stroke={2.6} /> Completados</span>
            <span className="w-big tabular" style={{ marginTop: 'auto' }}>{stats.total}</span>
            <span className="w-foot">Desde el principio</span>
          </div>
        </div>

        <section className="section" aria-label="Gráfico">
          <div className="section-head"><h2>{period === 'week' ? 'Esta semana' : 'Últimas 8 semanas'}</h2></div>
          <div className="group" style={{ padding: '16px 12px 12px' }}>
            <div className="bars" role="img" aria-label={bars.map((b) => `${b.label}: ${b.v === null ? 'sin datos' : Math.round(b.v * 100) + '%'}`).join(', ')}>
              {bars.map((b, i) => (
                <div className="b" key={i}>
                  <span className="tabular" style={{ fontSize: 10 }}>{b.v === null ? '' : `${Math.round(b.v * 100)}`}</span>
                  <i style={{ height: '100%' }}><b style={{ height: `${(b.v ?? 0) * 100}%`, background: b.hl ? 'var(--c-pink)' : 'color-mix(in srgb, var(--c-pink) 50%, transparent)' }} /></i>
                  <span>{b.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section" aria-label="Calendario">
          <div className="section-head"><h2>Calendario</h2></div>
          <MonthCalendar data={data} onDay={goToDay} />
          <p className="footnote">
            Anillos: <b style={{ color: 'var(--c-pink)' }}>todos los hábitos</b> · <b style={{ color: 'var(--c-green)' }}>cuerpo</b> (deporte y cuidado) · <b style={{ color: 'var(--c-cyan)' }}>mente</b> (estudio, lectura y proyectos). Toca un día para verlo.
          </p>
        </section>

        <section className="section" aria-label="Por hábito">
          <div className="section-head"><h2>Por hábito</h2><span className="cap">30 días</span></div>
          <div className="group">
            {habits.map((h) => {
              const r = rate(data, h, 30); const s = habitStreak(data, h);
              return (
                <button type="button" key={h.id} className="row with-icon" onClick={() => openHabit(h.id)}>
                  <Ring value={r} color={h.color} size={32} width={4} />
                  <span className="grow">
                    <div className="title">{h.name}</div>
                    <div className="sub tabular">{Math.round(r * 100)}% · <span style={{ color: s ? 'var(--c-orange)' : undefined }}>🔥 {s} {s === 1 ? 'día' : 'días'}</span></div>
                  </span>
                  <span style={{ display: 'flex', gap: 3 }} aria-hidden="true">
                    {Array.from({ length: 7 }, (_, i) => {
                      const d = addDays(t, i - 6); const on = h.days.includes(weekday(d)); const p = progressOf(data, h, keyOf(d));
                      return <i key={i} style={{ width: 8, height: 18, borderRadius: 3, background: !on ? 'transparent' : p >= 1 ? cssColor(h.color) : p > 0 ? `color-mix(in srgb, ${cssColor(h.color)} 45%, transparent)` : 'var(--fill2)', border: on ? 'none' : '1px dashed var(--fill)' }} />;
                    })}
                  </span>
                  <Icon name="chevronRight" size={16} stroke={2.4} className="chev" />
                </button>
              );
            })}
          </div>
        </section>

        <section className="section" aria-label="Mapa de constancia">
          <div className="section-head"><h2>Constancia</h2><span className="cap">20 semanas</span></div>
          <div className="group">
            <div className="heat" role="img" aria-label="Mapa de calor de las últimas 20 semanas">
              {heat.map((d) => {
                const s = d > t ? null : dayScore(data, d);
                return <i key={keyOf(d)} title={`${d.getDate()}/${d.getMonth() + 1}: ${s === null ? '—' : Math.round(s * 100) + '%'}`} style={s ? { background: `color-mix(in srgb, var(--c-green) ${Math.round(20 + s * 80)}%, var(--fill3))` } : sameDay(d, t) ? { outline: '1.5px solid var(--c-red)' } : undefined} />;
              })}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
