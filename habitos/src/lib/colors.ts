// Colores del sistema de Apple (modo claro / oscuro).
export const COLORS: Record<string, { name: string; light: string; dark: string }> = {
  red: { name: 'Rojo', light: '#FF3B30', dark: '#FF453A' },
  orange: { name: 'Naranja', light: '#FF9500', dark: '#FF9F0A' },
  yellow: { name: 'Amarillo', light: '#FFCC00', dark: '#FFD60A' },
  green: { name: 'Verde', light: '#34C759', dark: '#30D158' },
  mint: { name: 'Menta', light: '#00C7BE', dark: '#63E6E2' },
  teal: { name: 'Turquesa', light: '#30B0C7', dark: '#40CBE0' },
  cyan: { name: 'Cian', light: '#32ADE6', dark: '#64D2FF' },
  blue: { name: 'Azul', light: '#007AFF', dark: '#0A84FF' },
  indigo: { name: 'Índigo', light: '#5856D6', dark: '#5E5CE6' },
  purple: { name: 'Morado', light: '#AF52DE', dark: '#BF5AF2' },
  pink: { name: 'Rosa', light: '#FF2D55', dark: '#FF375F' },
  brown: { name: 'Marrón', light: '#A2845E', dark: '#AC8E68' },
  gray: { name: 'Gris', light: '#8E8E93', dark: '#98989D' },
};
export const COLOR_KEYS = Object.keys(COLORS);
/** Variable CSS que cambia sola con el tema */
export const cssColor = (k: string) => `var(--c-${k in COLORS ? k : 'blue'})`;
