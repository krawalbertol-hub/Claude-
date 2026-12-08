// Genera el icono de la app (SVG + PNG 180/192/512). Uso: npm run icons
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), '/opt/node22/lib/node_modules', '/usr/local/lib/node_modules'] }));

// Logo de Ritmo: anillo abierto (la semana) que termina en un check. Mismo trazo que src/components/Logo.tsx
const RING = 'M 307 115 A 150 150 0 1 0 404 230';
const CHECK = 'M 178 262 L 238 322 L 378 172';
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF5E7A"/><stop offset=".55" stop-color="#FF375F"/><stop offset="1" stop-color="#FF8A3D"/></linearGradient></defs>
<rect width="512" height="512" fill="url(#g)"/>
<path d="${RING}" fill="none" stroke="#fff" stroke-width="46" stroke-linecap="round" opacity=".95"/>
<path d="${CHECK}" fill="none" stroke="#fff" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
fs.writeFileSync('public/icon.svg', svg);
fs.writeFileSync('public/logo.svg', svg.replace('<rect width="512" height="512"', '<rect width="512" height="512" rx="115"'));
const b = await chromium.launch(); const p = await b.newPage();
for (const [n, s] of [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
  await p.setViewportSize({ width: s, height: s });
  await p.setContent(`<body style="margin:0">${svg.replace('<svg ', `<svg width="${s}" height="${s}" `)}</body>`);
  await p.screenshot({ path: `public/${n}` });
}
await b.close(); console.log('iconos listos');
