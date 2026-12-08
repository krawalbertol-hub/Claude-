import { useState } from 'react';
import { useStore } from '../lib/store';
import { dayScore, progressOf } from '../lib/stats';
import { addDays, DAY_ABBR, DAY_SHORT, fmtMin, keyOf, MONTHS, nowMin, sameDay, startOfWeek, today } from '../lib/date';
import { cssColor } from '../lib/colors';
import { NavHeader, Ring } from '../components/ui';
import { Icon } from '../components/Icon';
import { agendaFor } from './Today';

const H0 = 7, H1 = 23, PX = 34; // horas visibles y píxeles por hora

export function Week({ goToDay, openHabit, now }: { goToDay: (d: Date) => void; openHabit: (id: string) => void; now: number }) {
  const data = useStore((s) => s);
  const [ws, setWs] = useState(() => startOfWeek(today()));
  const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const end = days[6];
  const range = ws.getMonth() === end.getMonth()
    ? `${ws.getDate()}–${end.getDate()} de ${MONTHS[end.getMonth()]}`
    : `${ws.getDate()} ${MONTHS[ws.getMonth()].slice(0, 3)} – ${end.getDate()} ${MONTHS[end.getMonth()].slice(0, 3)}`;
  const habits = data.habits.filter((h) => !h.archived);
  const scores = days.map((d) => dayScore(data, d, undefined, now));
  const valid = scores.filter((s, i): s is number => s !== null && keyOf(days[i]) <= keyOf(today()));
  const weekPct = valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : 0;
  const isThisWeek = sameDay(ws, startOfWeek(today()));
  const nm = nowMin(); void now;

  return (
    <>
      <NavHeader
        title="Semana"
        eyebrow={range}
        actions={<>
          {!isThisWeek && <button type="button" className="btn small tinted" onClick={() => setWs(startOfWeek(today()))}>Hoy</button>}
          <button type="button" className="icon-btn" onClick={() => setWs(addDays(ws, -7))} aria-label="Semana anterior"><Icon name="chevronLeft" size={18} stroke={2.4} /></button>
          <button type="button" className="icon-btn" onClick={() => setWs(addDays(ws, 7))} aria-label="Semana siguiente"><Icon name="chevronRight" size={18} stroke={2.4} /></button>
        </>}
      />
      <div className="screen">
        {/* Resumen */}
        <div className="widgets" style={{ marginTop: 6 }}>
          <div className="widget wide" style={{ minHeight: 0, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <Ring value={weekPct} color="pink" size={70} width={10} />
            <div>
              <div className="w-label">Esta semana</div>
              <div className="w-big tabular">{Math.round(weekPct * 100)}<span className="w-unit">% completado</span></div>
            </div>
          </div>
        </div>

        {/* Matriz hábitos × días */}
        <section className="section" aria-label="Seguimiento semanal">
          <div className="section-head"><h2>Seguimiento</h2></div>
          <div className="group">
            <div className="matrix">
              <span />
              {days.map((d, i) => (
                <button key={i} type="button" className="dh" onClick={() => goToDay(d)} style={{ color: sameDay(d, today()) ? 'var(--c-red)' : undefined }} aria-label={`Ir al ${DAY_ABBR[i]} ${d.getDate()}`}>
                  {DAY_SHORT[i]}<br /><span className="tabular">{d.getDate()}</span>
                </button>
              ))}
              {habits.map((h) => (
                <Row key={h.id}>
                  <button type="button" className="hn" onClick={() => openHabit(h.id)}>
                    <span style={{ color: cssColor(h.color), display: 'flex' }}><Icon name={h.icon} size={18} stroke={2.2} /></span>
                    <span>{h.name}{h.start ? <span style={{ color: 'var(--label2)', fontSize: 12 }}> {h.start}</span> : null}</span>
                  </button>
                  {days.map((d, i) => {
                    const on = h.days.includes(i);
                    if (!on) return <span key={i} className="cell" aria-hidden="true"><i style={{ width: 4, height: 4, borderRadius: 2, background: 'var(--fill)' }} /></span>;
                    const p = progressOf(data, h, keyOf(d), now);
                    const fut = keyOf(d) > keyOf(today());
                    return (
                      <span key={i} className="cell" role="img" aria-label={`${h.name}, ${DAY_ABBR[i]}: ${p >= 1 ? 'hecho' : fut ? 'pendiente' : `${Math.round(p * 100)}%`}`}
                        style={{ position: 'relative', ...(p >= 1 ? { background: cssColor(h.color), color: '#fff' } : {}) }}>
                        {p >= 1 ? <Icon name="check" size={14} stroke={3} /> : <Ring value={p} color={h.color} size={24} width={3} track={!fut} />}
                        {fut && p < 1 && <i style={{ position: 'absolute', left: 2, top: 2, width: 22, height: 22, borderRadius: '50%', border: '1.5px dashed var(--label3)' }} />}
                      </span>
                    );
                  })}
                </Row>
              ))}
            </div>
          </div>
        </section>

        {/* Calendario semanal */}
        <section className="section" aria-label="Horario semanal">
          <div className="section-head"><h2>Horario</h2></div>
          <div className="group" style={{ paddingBottom: 10 }}>
            <div className="whead">
              <span />
              {days.map((d, i) => (
                <button type="button" key={i} className={sameDay(d, today()) ? 'today' : ''} onClick={() => goToDay(d)}>
                  <div className="d">{DAY_SHORT[i]}</div>
                  <div className="n tabular">{d.getDate()}</div>
                </button>
              ))}
            </div>
            <div className="wgrid" style={{ height: (H1 - H0) * PX }}>
              <div className="hcol">
                {Array.from({ length: H1 - H0 + 1 }, (_, i) => <span key={i} className="hour" style={{ top: i * PX }}>{i + H0 === 24 ? '' : String(i + H0).padStart(2, '0')}</span>)}
              </div>
              {Array.from({ length: H1 - H0 + 1 }, (_, i) => <i key={i} className="hline" style={{ top: i * PX }} />)}
              {days.map((d, i) => (
                <div className="dcol" key={i}>
                  {agendaFor(data, d).map((a, k) => {
                    const top = (Math.max(a.start, H0 * 60) / 60 - H0) * PX; const h = Math.max(14, ((Math.min(a.end, H1 * 60) - Math.max(a.start, H0 * 60)) / 60) * PX - 1);
                    const done = a.habitId ? progressOf(data, data.habits.find((x) => x.id === a.habitId)!, keyOf(d)) >= 1 : false;
                    const overlay = a.id === 'descanso' || (k > 0 && agendaFor(data, d)[k - 1].end > a.start);
                    return (
                      <button
                        type="button"
                        key={a.id + k}
                        className="blk"
                        onClick={() => (a.habitId ? openHabit(a.habitId) : goToDay(d))}
                        style={{ top, height: h, ['--col' as string]: cssColor(a.color), background: `color-mix(in srgb, ${cssColor(a.color)} ${overlay ? 30 : 18}%, var(--bg2))`, color: 'var(--label)', left: overlay ? 6 : 2, zIndex: overlay ? 2 : 1, textAlign: 'left', opacity: done ? 0.55 : 1 }}
                        aria-label={`${a.name}, ${DAY_ABBR[i]} ${fmtMin(a.start)} a ${fmtMin(a.end)}${done ? ', hecho' : ''}`}
                      >
                        {done ? '✓ ' : ''}{a.name}
                      </button>
                    );
                  })}
                  {sameDay(d, today()) && nm >= H0 * 60 && nm <= H1 * 60 && <i className="now" style={{ top: (nm / 60 - H0) * PX }} />}
                </div>
              ))}
            </div>
          </div>
          <p className="footnote">Los hábitos sin hora (estudiar, leer…) aparecen en «Seguimiento». Ponles una hora en «Hábitos» para verlos aquí.</p>
        </section>
      </div>
    </>
  );
}

function Row({ children }: { children: React.ReactNode }) { return <>{children}</>; }
