import { useStore, actions } from '../lib/store';
import { bestStreak, habitStreak, rate, totalDone, valueOf } from '../lib/stats';
import { cap, keyOf, longDate, sameDay, today, type DateKey } from '../lib/date';
import { cssColor } from '../lib/colors';
import { Badge, Ring, Sheet } from '../components/ui';
import { Icon } from '../components/Icon';
import { daysLabel, goalLabel, valueLabel } from '../components/HabitRow';
import { MonthCalendar } from './Progress';

export function HabitDetail({ id, date, now, onClose, onEdit }: { id: string; date: Date; now: number; onClose: () => void; onEdit: () => void }) {
  const data = useStore((s) => s);
  const h = data.habits.find((x) => x.id === id);
  if (!h) return null;
  const key: DateKey = keyOf(date);
  const v = valueOf(data, h, key, now);
  const p = Math.min(1, v / h.target);
  const running = data.timer?.habitId === h.id && data.timer.date === key;
  const col = cssColor(h.color);
  const streak = habitStreak(data, h); const best = bestStreak(data, h);
  const elapsed = running ? Math.floor((now - data.timer!.startedAt) / 1000) : 0;
  const scheduledToday = h.days.includes((date.getDay() + 6) % 7);

  return (
    <Sheet title={h.name} onClose={onClose} right={<button type="button" className="r" onClick={onEdit}>Editar</button>}>
      <div style={{ display: 'grid', placeItems: 'center', gap: 6, padding: '6px 0 2px', textAlign: 'center' }}>
        <Badge icon={h.icon} color={h.color} size="lg" />
        <div style={{ fontSize: 13, color: 'var(--label2)' }}>{goalLabel(h)} · {daysLabel(h.days)}{h.start ? ` · ${h.start}${h.end ? `–${h.end}` : ''}` : ''}</div>
        {h.note && <div style={{ fontSize: 13, color: 'var(--label2)' }}>{h.note}</div>}
      </div>

      {/* Registro del día */}
      <div className="group section" style={{ padding: 18, display: 'grid', justifyItems: 'center', gap: 14 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--label2)', textTransform: 'uppercase' }}>
          {sameDay(date, today()) ? 'Hoy' : cap(longDate(date))}{!scheduledToday && ' · no toca'}
        </div>
        <Ring value={p} color={h.color} size={150} width={16}>
          <div style={{ textAlign: 'center' }}>
            {h.kind === 'time' && running
              ? <div className="tabular" style={{ fontFamily: 'var(--round)', fontSize: 30, fontWeight: 700 }}>{String(Math.floor(elapsed / 60)).padStart(2, '0')}:{String(elapsed % 60).padStart(2, '0')}</div>
              : <div className="tabular" style={{ fontFamily: 'var(--round)', fontSize: 34, fontWeight: 700, color: p >= 1 ? col : undefined }}>{h.kind === 'check' ? (p >= 1 ? '✓' : '—') : Math.floor(v)}</div>}
            <div style={{ fontSize: 13, color: 'var(--label2)' }}>{h.kind === 'check' ? (p >= 1 ? 'Hecho' : 'Pendiente') : h.kind === 'count' ? `de ${h.target}` : running ? `${Math.floor(v)} de ${h.target} min` : `de ${h.target} min`}</div>
          </div>
        </Ring>

        {h.kind === 'check' && (
          <button type="button" className={`btn ${p >= 1 ? 'tinted' : 'primary'}`} style={{ ['--tint' as string]: col }} onClick={() => actions.setValue(h.id, key, p >= 1 ? 0 : 1)}>
            {p >= 1 ? 'Desmarcar' : <><Icon name="check" size={20} stroke={2.8} /> Marcar como hecho</>}
          </button>
        )}
        {h.kind === 'count' && (
          <div style={{ display: 'flex', gap: 12, width: '100%' }}>
            <button type="button" className="btn tinted" style={{ ['--tint' as string]: col, flex: 1 }} onClick={() => actions.addValue(h.id, key, -1)} aria-label="Restar una vez"><Icon name="minus" size={22} stroke={2.6} /></button>
            <button type="button" className="btn primary" style={{ ['--tint' as string]: col, flex: 2 }} onClick={() => actions.addValue(h.id, key, 1)}><Icon name="plus" size={22} stroke={2.6} /> Una vez más</button>
          </div>
        )}
        {h.kind === 'time' && (
          <>
            <button type="button" className="btn primary" style={{ ['--tint' as string]: running ? 'var(--c-red)' : col }} onClick={() => (running ? actions.stopTimer() : actions.startTimer(h.id, key))}>
              <Icon name={running ? 'pause' : 'play'} size={18} stroke={2.6} fill={!running} /> {running ? 'Parar y guardar' : 'Empezar cronómetro'}
            </button>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, width: '100%' }}>
              {[-15, 15, 30, 60].map((m) => (
                <button key={m} type="button" className="btn tinted small" style={{ ['--tint' as string]: col, width: '100%', whiteSpace: 'nowrap', paddingInline: 4 }} onClick={() => actions.addValue(h.id, key, m)}>{m > 0 ? '+' : '−'}{Math.abs(m)}′</button>
              ))}
            </div>
            <button type="button" className="btn tinted" style={{ ['--tint' as string]: col }} onClick={() => { if (running) actions.stopTimer(); actions.setValue(h.id, key, p >= 1 ? 0 : h.target); }}>
              {p >= 1 ? 'Reiniciar el día' : `Completar (${h.target} min)`}
            </button>
          </>
        )}
      </div>

      {/* Estadísticas */}
      <div className="widgets section">
        <div className="widget" style={{ minHeight: 96 }}><span className="w-label" style={{ color: 'var(--c-orange)' }}><Icon name="flame" size={14} stroke={2.4} /> Racha</span><span className="w-big tabular" style={{ marginTop: 'auto', fontSize: 28 }}>{streak}<span className="w-unit">{streak === 1 ? 'día' : 'días'}</span></span></div>
        <div className="widget" style={{ minHeight: 96 }}><span className="w-label" style={{ color: 'var(--c-yellow)' }}><Icon name="star" size={14} stroke={2.4} /> Mejor racha</span><span className="w-big tabular" style={{ marginTop: 'auto', fontSize: 28 }}>{best}<span className="w-unit">{best === 1 ? 'día' : 'días'}</span></span></div>
        <div className="widget" style={{ minHeight: 96 }}><span className="w-label" style={{ color: col }}><Icon name="target" size={14} stroke={2.4} /> 30 días</span><span className="w-big tabular" style={{ marginTop: 'auto', fontSize: 28 }}>{Math.round(rate(data, h, 30) * 100)}<span className="w-unit">%</span></span></div>
        <div className="widget" style={{ minHeight: 96 }}><span className="w-label" style={{ color: 'var(--c-green)' }}><Icon name="check" size={14} stroke={2.6} /> Total</span><span className="w-big tabular" style={{ marginTop: 'auto', fontSize: 28 }}>{totalDone(data, h)}<span className="w-unit">veces</span></span></div>
      </div>

      <div className="section-head section"><h2 style={{ fontSize: 20 }}>Historial</h2></div>
      <MonthCalendar data={data} habit={h} onDay={(d) => { const k = keyOf(d); actions.setValue(h.id, k, valueOf(data, h, k) >= h.target ? 0 : h.target); }} />
      <p className="footnote">Toca un día pasado para marcarlo o desmarcarlo. Hoy: {valueLabel(h, v)}.</p>
    </Sheet>
  );
}
