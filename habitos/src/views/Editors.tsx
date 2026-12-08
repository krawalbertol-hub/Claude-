import { LogoMark } from '../components/Logo';
import { useState } from 'react';
import { actions, getState, uid, useStore } from '../lib/store';
import { COLOR_KEYS, COLORS, cssColor } from '../lib/colors';
import { DAY_NAME, DAY_SHORT, duration, todayKey, toMin } from '../lib/date';
import type { Category, Habit, HabitKind, ScheduleBlock } from '../lib/types';
import { Badge, Confirm, Segmented, Sheet, Stepper, Toggle } from '../components/ui';
import { HABIT_ICONS, Icon } from '../components/Icon';

function DaysPicker({ days, onChange, color }: { days: number[]; onChange: (d: number[]) => void; color: string }) {
  const toggle = (i: number) => onChange(days.includes(i) ? days.filter((d) => d !== i) : [...days, i].sort());
  return (
    <>
      <div className="days" style={{ ['--sel' as string]: cssColor(color) }}>
        {DAY_SHORT.map((d, i) => <button key={i} type="button" aria-pressed={days.includes(i)} aria-label={DAY_NAME[i]} onClick={() => toggle(i)}>{d}</button>)}
      </div>
      <div style={{ display: 'flex', gap: 8, padding: '0 14px 14px', flexWrap: 'wrap' }}>
        {[['Todos', [0, 1, 2, 3, 4, 5, 6]], ['Laborables', [0, 1, 2, 3, 4]], ['Fin de semana', [5, 6]]].map(([l, v]) => (
          <button key={l as string} type="button" className="btn small tinted" style={{ ['--tint' as string]: cssColor(color) }} onClick={() => onChange(v as number[])}>{l as string}</button>
        ))}
      </div>
    </>
  );
}

function ColorIconPicker({ color, icon, setColor, setIcon }: { color: string; icon: string; setColor: (c: string) => void; setIcon: (i: string) => void }) {
  return (
    <>
      <div className="section-head section"><span className="cap">Color</span></div>
      <div className="group">
        <div className="swatches">
          {COLOR_KEYS.map((k) => <button key={k} type="button" className="swatch" aria-label={COLORS[k].name} aria-pressed={k === color} onClick={() => setColor(k)} style={{ background: cssColor(k), ['--sw' as string]: cssColor(k) }} />)}
        </div>
      </div>
      <div className="section-head section"><span className="cap">Icono</span></div>
      <div className="group">
        <div className="iconpick" style={{ ['--sel' as string]: cssColor(color) }}>
          {HABIT_ICONS.map((n) => <button key={n} type="button" aria-label={n} aria-pressed={n === icon} onClick={() => setIcon(n)}><Icon name={n} size={22} stroke={2.1} /></button>)}
        </div>
      </div>
    </>
  );
}

/** Crear o editar un hábito */
export function HabitEditor({ id, onClose }: { id: string | null; onClose: () => void }) {
  const existing = useStore((s) => s.habits.find((h) => h.id === id));
  const [h, setH] = useState<Habit>(() => existing ?? { id: uid(), name: '', icon: 'star', color: 'blue', category: 'mente', kind: 'check', target: 1, days: [0, 1, 2, 3, 4, 5, 6], createdAt: todayKey() });
  const [hasTime, setHasTime] = useState(!!h.start);
  const [confirm, setConfirm] = useState(false);
  const up = (p: Partial<Habit>) => setH((x) => ({ ...x, ...p }));
  const valid = h.name.trim().length > 0 && h.days.length > 0 && (!hasTime || !h.end || !h.start || toMin(h.end) > toMin(h.start));
  const save = () => {
    if (!valid) return;
    actions.saveHabit({ ...h, name: h.name.trim(), start: hasTime ? h.start || '18:00' : undefined, end: hasTime ? h.end || undefined : undefined });
    onClose();
  };
  const setKind = (k: HabitKind) => up({ kind: k, target: k === 'check' ? 1 : k === 'count' ? Math.max(2, h.kind === 'count' ? h.target : 2) : h.kind === 'time' ? h.target : 30 });
  const step = h.kind === 'time' ? (h.target >= 60 ? 15 : 5) : 1;

  return (
    <Sheet title={existing ? 'Editar hábito' : 'Nuevo hábito'} onClose={onClose} right={<button type="button" className="r" onClick={save} disabled={!valid}>{existing ? 'OK' : 'Añadir'}</button>}>
      <div style={{ display: 'grid', placeItems: 'center', padding: '8px 0 4px' }}><Badge icon={h.icon} color={h.color} size="lg" /></div>
      <div className="group section" style={{ marginTop: 14 }}>
        <label className="row"><span className="sr">Nombre</span><input className="field" placeholder="Nombre del hábito" value={h.name} onChange={(e) => up({ name: e.target.value })} autoFocus={!existing} maxLength={40} /></label>
        <label className="row"><span className="sr">Nota</span><input className="field" placeholder="Nota (opcional)" value={h.note ?? ''} onChange={(e) => up({ note: e.target.value })} maxLength={80} /></label>
      </div>

      <div className="section-head section"><span className="cap">Tipo de objetivo</span></div>
      <Segmented label="Tipo" value={h.kind} onChange={setKind} options={[{ value: 'check', label: 'Hecho / no' }, { value: 'count', label: 'Veces' }, { value: 'time', label: 'Tiempo' }]} />
      {h.kind !== 'check' && (
        <div className="group" style={{ marginTop: 10 }}>
          <div className="row">
            <span className="grow"><div className="title">Objetivo diario</div><div className="sub">{h.kind === 'count' ? `${h.target} ${h.target === 1 ? 'vez' : 'veces'}` : duration(h.target)}</div></span>
            <Stepper label="Objetivo" onMinus={() => up({ target: Math.max(h.kind === 'time' ? 5 : 1, h.target - step) })} onPlus={() => up({ target: Math.min(h.kind === 'time' ? 600 : 30, h.target + step) })} />
          </div>
        </div>
      )}

      <div className="section-head section"><span className="cap">Categoría</span></div>
      <Segmented<Category> label="Categoría" value={h.category} onChange={(c) => up({ category: c })} options={[{ value: 'deporte', label: 'Deporte' }, { value: 'cuidado', label: 'Cuidado' }, { value: 'mente', label: 'Mente' }, { value: 'otro', label: 'Otro' }]} />

      <div className="section-head section"><span className="cap">Qué días</span></div>
      <div className="group"><DaysPicker days={h.days} onChange={(d) => up({ days: d })} color={h.color} /></div>

      <div className="group section">
        <div className="row"><span className="grow title">Hora fija</span><Toggle label="Hora fija" checked={hasTime} onChange={(v) => { setHasTime(v); if (v && !h.start) up({ start: '18:00' }); }} /></div>
        {hasTime && <>
          <label className="row"><span className="grow">Empieza</span><input type="time" className="field" value={h.start ?? ''} onChange={(e) => up({ start: e.target.value })} /></label>
          <label className="row"><span className="grow">Termina</span><input type="time" className="field" value={h.end ?? ''} onChange={(e) => up({ end: e.target.value })} /></label>
        </>}
      </div>
      <p className="footnote">Con hora fija, el hábito aparece en tu horario del día y de la semana.</p>

      <ColorIconPicker color={h.color} icon={h.icon} setColor={(c) => up({ color: c })} setIcon={(i) => up({ icon: i })} />

      {existing && (
        <div className="section" style={{ display: 'grid', gap: 12 }}>
          <div className="group">
            <button type="button" className="row tinted" onClick={() => actions.moveHabit(h.id, -1)}><Icon name="arrowUp" size={18} /> <span className="grow">Subir en la lista</span></button>
            <button type="button" className="row tinted" onClick={() => actions.moveHabit(h.id, 1)}><Icon name="arrowDown" size={18} /> <span className="grow">Bajar en la lista</span></button>
            <button type="button" className="row tinted" onClick={() => { actions.saveHabit({ ...existing, archived: !existing.archived }); onClose(); }}>
              <Icon name="archive" size={18} /> <span className="grow">{existing.archived ? 'Recuperar hábito' : 'Archivar (guarda el historial)'}</span>
            </button>
          </div>
          <div className="group"><button type="button" className="row danger" onClick={() => setConfirm(true)}>Eliminar hábito</button></div>
        </div>
      )}
      {confirm && <Confirm title="¿Eliminar hábito?" text="Se borrará también todo su historial. No se puede deshacer." action="Eliminar" onCancel={() => setConfirm(false)} onConfirm={() => { actions.deleteHabit(h.id); onClose(); }} />}
    </Sheet>
  );
}

/** Crear o editar un bloque fijo del horario */
export function BlockEditor({ id, onClose }: { id: string | null; onClose: () => void }) {
  const existing = useStore((s) => s.blocks.find((b) => b.id === id));
  const [b, setB] = useState<ScheduleBlock>(() => existing ?? { id: uid(), name: '', icon: 'school', color: 'gray', days: [0, 1, 2, 3, 4], start: '08:00', end: '09:00' });
  const [confirm, setConfirm] = useState(false);
  const up = (p: Partial<ScheduleBlock>) => setB((x) => ({ ...x, ...p }));
  const valid = b.name.trim() && b.days.length && b.start && b.end && toMin(b.end) > toMin(b.start);
  return (
    <Sheet title={existing ? 'Editar bloque' : 'Nuevo bloque'} onClose={onClose} right={<button type="button" className="r" disabled={!valid} onClick={() => { actions.saveBlock({ ...b, name: b.name.trim() }); onClose(); }}>{existing ? 'OK' : 'Añadir'}</button>}>
      <div style={{ display: 'grid', placeItems: 'center', padding: '8px 0 4px' }}><Badge icon={b.icon} color={b.color} size="lg" /></div>
      <div className="group section" style={{ marginTop: 14 }}>
        <label className="row"><span className="sr">Nombre</span><input className="field" placeholder="Ej.: Instituto" value={b.name} onChange={(e) => up({ name: e.target.value })} maxLength={40} /></label>
        <label className="row"><span className="grow">Empieza</span><input type="time" className="field" value={b.start} onChange={(e) => up({ start: e.target.value })} /></label>
        <label className="row"><span className="grow">Termina</span><input type="time" className="field" value={b.end} onChange={(e) => up({ end: e.target.value })} /></label>
      </div>
      <div className="section-head section"><span className="cap">Qué días</span></div>
      <div className="group"><DaysPicker days={b.days} onChange={(d) => up({ days: d })} color={b.color} /></div>
      <ColorIconPicker color={b.color} icon={b.icon} setColor={(c) => up({ color: c })} setIcon={(i) => up({ icon: i })} />
      {existing && <div className="group section"><button type="button" className="row danger" onClick={() => setConfirm(true)}>Eliminar bloque</button></div>}
      {confirm && <Confirm title="¿Eliminar bloque?" text={`«${b.name}» desaparecerá de tu horario.`} action="Eliminar" onCancel={() => setConfirm(false)} onConfirm={() => { actions.deleteBlock(b.id); onClose(); }} />}
    </Sheet>
  );
}

/** Ajustes */
export function SettingsSheet({ onClose, toast }: { onClose: () => void; toast: (t: string) => void }) {
  const s = useStore((x) => x.settings);
  const [confirm, setConfirm] = useState<null | 'reset' | 'wipe'>(null);
  const exportData = () => {
    const blob = new Blob([JSON.stringify(getState(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `ritmo-copia-${todayKey()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Copia descargada');
  };
  const importData = (f: File) => {
    f.text().then((t) => {
      const d = JSON.parse(t);
      if (d?.version !== 1 || !Array.isArray(d.habits)) throw new Error('formato');
      actions.replaceAll(d); toast('Copia restaurada');
    }).catch(() => toast('Ese archivo no es una copia válida'));
  };
  const standalone = typeof window !== 'undefined' && (window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone);

  return (
    <Sheet title="Ajustes" onClose={onClose} left={<span />} right={<button type="button" className="r" onClick={onClose}>OK</button>}>
      <div className="about">
        <LogoMark size={76} />
        <div className="about-name">Ritmo</div>
        <div className="about-tag">Tus hábitos, cada semana.</div>
      </div>
      <div className="section-head section" style={{ marginTop: 8 }}><span className="cap">Apariencia</span></div>
      <Segmented label="Apariencia" value={s.theme} onChange={(v) => actions.setSettings({ theme: v })} options={[{ value: 'auto', label: 'Automático' }, { value: 'light', label: 'Claro' }, { value: 'dark', label: 'Oscuro' }]} />

      <div className="group section">
        <div className="row"><span className="grow title">Mostrar horario en «Hoy»</span><Toggle label="Mostrar horario" checked={s.showSchedule} onChange={(v) => actions.setSettings({ showSchedule: v })} /></div>
      </div>

      {!standalone && (
        <>
          <div className="section-head section"><span className="cap">Instalar en el iPhone</span></div>
          <div className="group" style={{ padding: '12px 16px', fontSize: 15, lineHeight: 1.45 }}>
            <ol style={{ margin: 0, paddingLeft: 20 }}>
              <li>Abre esta página en <b>Safari</b>.</li>
              <li>Toca <b>Compartir</b> <Icon name="share" size={15} /> abajo.</li>
              <li>Elige <b>«Añadir a pantalla de inicio»</b>.</li>
            </ol>
            <p style={{ margin: '8px 0 0', color: 'var(--label2)', fontSize: 13 }}>Se abrirá a pantalla completa, como una app, y funciona sin conexión.</p>
          </div>
        </>
      )}

      <div className="section-head section"><span className="cap">Tus datos</span></div>
      <div className="group">
        <button type="button" className="row tinted" onClick={exportData}><Icon name="download" size={18} /><span className="grow">Exportar copia de seguridad</span></button>
        <label className="row tinted pressable" style={{ cursor: 'pointer' }}>
          <Icon name="share" size={18} /><span className="grow">Importar copia</span>
          <input type="file" accept="application/json,.json" className="sr" onChange={(e) => { const f = e.target.files?.[0]; if (f) importData(f); e.target.value = ''; }} />
        </label>
      </div>
      <p className="footnote">Tus datos se guardan solo en este dispositivo. Exporta una copia de vez en cuando por si cambias de móvil o borras Safari.</p>

      <div className="group section">
        <button type="button" className="row danger" onClick={() => setConfirm('reset')}>Volver a mis hábitos iniciales</button>
      </div>
      <p className="footnote" style={{ textAlign: 'center', marginTop: 18 }}>Ritmo · v1.1</p>

      {confirm && (
        <Confirm
          title="¿Empezar de nuevo?"
          text="Se borra el historial y vuelven los hábitos y el horario iniciales."
          action="Restablecer"
          onCancel={() => setConfirm(null)}
          onConfirm={() => { actions.reset(); setConfirm(null); toast('Datos restablecidos'); }}
        />
      )}
    </Sheet>
  );
}
