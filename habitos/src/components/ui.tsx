import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from './Icon';
import { cssColor } from '../lib/colors';

/** Icono del hábito dentro de un cuadrado redondeado de color */
export function Badge({ icon, color, size = 'sm' }: { icon: string; color: string; size?: 'sm' | 'md' | 'lg' }) {
  const px = size === 'lg' ? 32 : size === 'md' ? 22 : 18;
  return <span className={`badge ${size === 'sm' ? '' : size}`} style={{ background: cssColor(color) }}><Icon name={icon} size={px} stroke={2.2} /></span>;
}

/** Anillo de progreso (estilo Actividad) */
export function Ring({ value, color, size = 44, width = 6, children, track = true }: { value: number; color: string; size?: number; width?: number; children?: ReactNode; track?: boolean }) {
  const r = (size - width) / 2; const c = 2 * Math.PI * r; const v = Math.max(0, Math.min(1, value));
  return (
    <span style={{ position: 'relative', width: size, height: size, display: 'inline-grid', placeItems: 'center', flex: 'none' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }} aria-hidden="true">
        {track && <circle className="ring-track" cx={size / 2} cy={size / 2} r={r} fill="none" stroke={cssColor(color)} strokeWidth={width} />}
        <circle className="ring-arc" cx={size / 2} cy={size / 2} r={r} fill="none" stroke={cssColor(color)} strokeWidth={width} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} style={{ opacity: v > 0 ? 1 : 0 }} />
      </svg>
      {children}
    </span>
  );
}

/** Tres anillos concéntricos */
export function Rings({ values, colors, size = 120, width = 14, gap = 3 }: { values: number[]; colors: string[]; size?: number; width?: number; gap?: number }) {
  return (
    <span style={{ position: 'relative', width: size, height: size, display: 'inline-block', flex: 'none' }}>
      {values.map((v, i) => {
        const s = size - i * 2 * (width + gap);
        return (
          <span key={i} style={{ position: 'absolute', left: (size - s) / 2, top: (size - s) / 2 }}>
            <Ring value={v} color={colors[i]} size={s} width={width} />
          </span>
        );
      })}
    </span>
  );
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((o) => <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>)}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <input type="checkbox" role="switch" className="toggle" aria-label={label} checked={checked} onChange={(e) => onChange(e.target.checked)} />;
}

export function Stepper({ onMinus, onPlus, label }: { onMinus: () => void; onPlus: () => void; label: string }) {
  return (
    <span className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={onMinus} aria-label="Menos"><Icon name="minus" size={18} /></button><i />
      <button type="button" onClick={onPlus} aria-label="Más"><Icon name="plus" size={18} /></button>
    </span>
  );
}

/** Hoja modal que sube desde abajo, como en iOS */
export function Sheet({ title, onClose, left, right, children }: { title: string; onClose: () => void; left?: ReactNode; right?: ReactNode; children: ReactNode }) {
  const [closing, setClosing] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = () => { setClosing(true); setTimeout(onClose, 260); };
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; prev?.focus?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Deslizar hacia abajo desde la cabecera para cerrar
  const startY = useRef<number | null>(null);
  return (
    <>
      <div className={`sheet-backdrop ${closing ? 'closing' : ''}`} onClick={close} />
      <div ref={ref} className={`sheet ${closing ? 'closing' : ''}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        <div
          className="sheet-head"
          onTouchStart={(e) => { startY.current = e.touches[0].clientY; }}
          onTouchMove={(e) => { if (startY.current !== null && e.touches[0].clientY - startY.current > 70) { startY.current = null; close(); } }}
        >
          <div className="l">{left ?? <button type="button" onClick={close}>Cerrar</button>}</div>
          <h2>{title}</h2>
          <div className="r">{right}</div>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </>
  );
}

export function Confirm({ title, text, action, onConfirm, onCancel }: { title: string; text: string; action: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="alert-wrap" onClick={onCancel}>
      <div className="alert" role="alertdialog" aria-labelledby="al-t" onClick={(e) => e.stopPropagation()}>
        <h3 id="al-t">{title}</h3>
        <p>{text}</p>
        <div className="actions">
          <button type="button" onClick={onCancel} autoFocus>Cancelar</button>
          <button type="button" className="destructive" onClick={onConfirm}>{action}</button>
        </div>
      </div>
    </div>
  );
}

/** Barra de navegación con título grande que se encoge al hacer scroll */
export function NavHeader({ title, eyebrow, actions, lead }: { title: string; eyebrow?: string; actions?: ReactNode; lead?: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <>
      <div className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        {lead && <div className="nav-lead">{lead}</div>}
        <span className="small-title" aria-hidden="true">{title}</span>
        <div className="nav-actions">{actions}</div>
      </div>
      <header className="large-title">
        {eyebrow && <p>{eyebrow}</p>}
        <h1>{title}</h1>
      </header>
    </>
  );
}

/** Reloj que se actualiza cada `ms` (para cronómetros y la línea de «ahora») */
export function useNow(ms = 30000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(t); }, [ms]);
  return now;
}
