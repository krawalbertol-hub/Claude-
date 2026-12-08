import { useMemo, useRef } from 'react';
import { useStore } from '../lib/store';
import { dayScore, habitsFor, perfectStreak, RING_GROUPS, valueOf } from '../lib/stats';
import { addDays, cap, DAY_SHORT, duration, fmtMin, keyOf, longDate, MONTHS, nowMin, sameDay, startOfWeek, today, toMin, weekday } from '../lib/date';
import { cssColor } from '../lib/colors';
import type { AppData, Category } from '../lib/types';
import { NavHeader, Ring, Rings } from '../components/ui';
import { Brand } from '../components/Logo';
import { Icon } from '../components/Icon';
import { HabitRow } from '../components/HabitRow';

export const CATEGORY_LABEL: Record<Category, string> = { deporte: 'Deporte', cuidado: 'Cuidado personal', mente: 'Mente', otro: 'Otros' };
const ORDER: Category[] = ['deporte', 'cuidado', 'mente', 'otro'];

export type AgendaItem = { id: string; name: string; icon: string; color: string; start: number; end: number; habitId?: string };

export function agendaFor(data: AppData, d: Date): AgendaItem[] {
  const wd = weekday(d);
  const items: AgendaItem[] = [];
  for (const b of data.blocks) if (b.days.includes(wd)) items.push({ id: b.id, name: b.name, icon: b.icon, color: b.color, start: toMin(b.start), end: toMin(b.end) });
  for (const h of habitsFor(data, d)) if (h.start) items.push({ id: h.id, name: h.name, icon: h.icon, color: h.color, start: toMin(h.start), end: h.end ? toMin(h.end) : toMin(h.start) + 30, habitId: h.id });
  return items.sort((a, b) => a.start - b.start || b.end - a.end);
}

export function Today({ date, setDate, now, openHabit, openSettings }: { date: Date; setDate: (d: Date) => void; now: number; openHabit: (id: string) => void; openSettings: () => void }) {
  const data = useStore((s) => s);
  const key = keyOf(date);
  const isToday = sameDay(date, today());
  const habits = habitsFor(data, date);
  const groups = ORDER.map((c) => ({ c, hs: habits.filter((h) => h.category === c) })).filter((g) => g.hs.length);
  const rings = [RING_GROUPS.all, RING_GROUPS.body, RING_GROUPS.mind].map((g) => dayScore(data, date, g.filter, now) ?? 0);
  const allDone = habits.length > 0 && rings[0] >= 1;
  const doneCount = habits.filter((h) => valueOf(data, h, key, now) >= h.target).length;
  const streak = useMemo(() => perfectStreak(data), [data]);
  const agenda = agendaFor(data, date);
  const nm = nowMin(); void now;
  const next = isToday ? agenda.find((a) => a.end > nm) : agenda[0];

  // Tira semanal: deslizar para cambiar de semana
  const ws = startOfWeek(date);
  const touch = useRef<number | null>(null);
  const title = isToday ? 'Hoy' : sameDay(date, addDays(today(), -1)) ? 'Ayer' : sameDay(date, addDays(today(), 1)) ? 'Mañana' : `${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)}`;

  // Últimos 7 días para el widget de barras
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(date, i - 6));

  return (
    <>
      <NavHeader
        title={title}
        lead={<Brand size={26} />}
        eyebrow={cap(longDate(date))}
        actions={<>
          {!isToday && <button type="button" className="btn small tinted" onClick={() => setDate(today())}>Hoy</button>}
          <button type="button" className="icon-btn" onClick={openSettings} aria-label="Ajustes"><Icon name="gear" size={19} /></button>
        </>}
      />
      <div className="screen">
        <div
          className="weekstrip"
          role="group"
          aria-label="Elegir día"
          onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (touch.current === null) return;
            const dx = e.changedTouches[0].clientX - touch.current; touch.current = null;
            if (Math.abs(dx) > 50) setDate(addDays(date, dx < 0 ? 7 : -7));
          }}
        >
          {Array.from({ length: 7 }, (_, i) => {
            const d = addDays(ws, i); const s = dayScore(data, d, undefined, now);
            return (
              <button key={i} type="button" className={`daypill ${sameDay(d, today()) ? 'is-today' : ''}`} aria-pressed={sameDay(d, date)} onClick={() => setDate(d)} aria-label={cap(longDate(d))}>
                <span className="dn">{DAY_SHORT[i]}</span>
                <span className="dd tabular">{d.getDate()}</span>
                <Ring value={s ?? 0} color="pink" size={16} width={2.6} />
              </button>
            );
          })}
        </div>

        {/* Widgets */}
        <div className="widgets section" style={{ marginTop: 14 }}>
          <div className="widget wide" style={{ flexDirection: 'row', alignItems: 'center', gap: 18, minHeight: 0 }}>
            <Rings values={rings} colors={['pink', 'green', 'cyan']} size={124} width={15} />
            <div className="rings-legend">
              {[RING_GROUPS.all, RING_GROUPS.body, RING_GROUPS.mind].map((g, i) => (
                <div key={g.label}>
                  <div className="k" style={{ color: cssColor(g.color) }}>{g.label}</div>
                  <div className="v tabular">{Math.round(rings[i] * 100)}<span className="w-unit">%</span></div>
                </div>
              ))}
            </div>
            <div style={{ marginLeft: 'auto', textAlign: 'right', alignSelf: 'stretch', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <span className="w-label" style={{ justifyContent: 'flex-end' }}>Hechos</span>
              <span className="w-big tabular">{doneCount}<span className="w-unit">/{habits.length}</span></span>
            </div>
          </div>

          <div className="widget">
            <span className="w-label" style={{ color: 'var(--c-orange)' }}><Icon name="flame" size={15} stroke={2.4} /> Racha</span>
            <span className="w-big tabular" style={{ marginTop: 10 }}>{streak}<span className="w-unit">{streak === 1 ? 'día' : 'días'}</span></span>
            <span className="w-foot">Días seguidos con todo completado.</span>
          </div>

          <div className="widget" style={next ? { background: `color-mix(in srgb, ${cssColor(next.color)} 14%, var(--bg2))` } : undefined}>
            <span className="w-label"><Icon name="clock" size={15} stroke={2.4} /> {isToday ? 'Ahora / próximo' : 'Primero'}</span>
            {next ? (
              <>
                <span style={{ marginTop: 10, color: cssColor(next.color) }}><Icon name={next.icon} size={26} stroke={2.2} /></span>
                <span style={{ fontWeight: 700, fontSize: 17, marginTop: 6, lineHeight: 1.15 }}>{next.name}</span>
                <span className="w-foot tabular">
                  {fmtMin(next.start)}–{fmtMin(next.end)}
                  {isToday && (next.start > nm ? ` · en ${duration(next.start - nm)}` : ' · ahora')}
                </span>
              </>
            ) : <span className="w-foot">Nada más en el horario. ¡Tiempo libre!</span>}
          </div>

          <div className="widget wide" style={{ minHeight: 0 }}>
            <span className="w-label"><Icon name="chart" size={15} stroke={2.4} /> Últimos 7 días</span>
            <div className="bars" style={{ height: 96, marginTop: 10 }}>
              {last7.map((d) => {
                const s = dayScore(data, d, undefined, now);
                return (
                  <div className="b" key={keyOf(d)}>
                    <i style={{ height: '100%' }}><b style={{ height: `${(s ?? 0) * 100}%`, background: sameDay(d, date) ? 'var(--c-pink)' : 'color-mix(in srgb, var(--c-pink) 55%, transparent)' }} /></i>
                    <span style={{ color: sameDay(d, today()) ? 'var(--c-red)' : undefined }}>{DAY_SHORT[weekday(d)]}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {allDone && <div className="celebrate section" role="status">🎉 ¡Día completado! Todo hecho.</div>}

        {/* Hábitos por categoría */}
        {groups.length === 0 && <div className="empty section">No tienes hábitos este día.<br />Descansa o añade uno en «Hábitos».</div>}
        {groups.map((g) => (
          <section className="section" key={g.c} aria-label={CATEGORY_LABEL[g.c]}>
            <div className="section-head"><h2>{CATEGORY_LABEL[g.c]}</h2><span className="cap tabular">{g.hs.filter((h) => valueOf(data, h, key) >= h.target).length}/{g.hs.length}</span></div>
            <div className="group">
              {g.hs.map((h) => <HabitRow key={h.id} h={h} date={key} now={now} onOpen={() => openHabit(h.id)} />)}
            </div>
          </section>
        ))}
        {habits.length > 0 && <p className="footnote">Toca el círculo para marcar. Mantén pulsado para restar una vez o para completar el tiempo de golpe.</p>}

        {/* Agenda */}
        {data.settings.showSchedule && agenda.length > 0 && (
          <section className="section" aria-label="Horario del día">
            <div className="section-head"><h2>Horario</h2></div>
            <div className="group agenda">
              {agenda.map((a, i) => {
                const past = isToday && a.end <= nm;
                const showNow = isToday && nm < a.start && (i === 0 || agenda[i - 1].start <= nm);
                return (
                  <div key={a.id + i}>
                    {showNow && <div className="ag-now" aria-label={`Ahora, ${fmtMin(nm)}`}><span className="tabular">{fmtMin(nm)}</span><i /></div>}
                    <button type="button" className={`ag-item ${past ? 'past' : ''}`} style={{ width: '100%', textAlign: 'left' }} onClick={() => a.habitId && openHabit(a.habitId)} disabled={!a.habitId}>
                      <span className="ag-time">{fmtMin(a.start)}</span>
                      <span className="ag-card" style={{ ['--col' as string]: cssColor(a.color), background: `color-mix(in srgb, ${cssColor(a.color)} 14%, transparent)` }}>
                        <span style={{ color: cssColor(a.color) }}><Icon name={a.icon} size={18} stroke={2.2} /></span>
                        <span>
                          <div className="t">{a.name}</div>
                          <div className="s tabular">{fmtMin(a.start)}–{fmtMin(a.end)} · {duration(a.end - a.start)}</div>
                        </span>
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
