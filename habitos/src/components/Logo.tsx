import { useId } from 'react';

/** Trazos del logo de Ritmo: un anillo abierto (la semana) que termina en un check (hecho). */
export const LOGO_RING = 'M 307 115 A 150 150 0 1 0 404 230';
export const LOGO_CHECK = 'M 178 262 L 238 322 L 378 172';

/** Logo de la app: icono redondeado con degradado */
export function LogoMark({ size = 32, title }: { size?: number; title?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} style={{ display: 'block', flex: 'none' }}>
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF5E7A" />
          <stop offset=".55" stopColor="#FF375F" />
          <stop offset="1" stopColor="#FF8A3D" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="115" fill={`url(#g${id})`} />
      <path d={LOGO_RING} fill="none" stroke="#fff" strokeWidth="46" strokeLinecap="round" opacity=".95" />
      <path d={LOGO_CHECK} fill="none" stroke="#fff" strokeWidth="46" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Logo + nombre */
export function Brand({ size = 28 }: { size?: number }) {
  return (
    <span className="brand">
      <LogoMark size={size} />
      <span className="brand-name">Ritmo</span>
    </span>
  );
}
