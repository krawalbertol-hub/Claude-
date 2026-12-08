// Genera el icono de la app (SVG + PNG 180/192/512). Uso: npm run icons
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(require.resolve('playwright', { paths: [process.cwd(), '/opt/node22/lib/node_modules', '/usr/local/lib/node_modules'] }));

const ring = (r, w, color, frac) => {
  const c = 2 * Math.PI * r;
  return `<circle cx="256" cy="256" r="${r}" fill="none" stroke="${color}" stroke-opacity=".22" stroke-width="${w}"/>` +
    `<circle cx="256" cy="256" r="${r}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${c * frac} ${c}" transform="rotate(-90 256 256)"/>`;
};
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1C1C1E"/><stop offset="1" stop-color="#000"/></linearGradient></defs>
<rect width="512" height="512" fill="url(#bg)"/>
${ring(168, 46, '#FF375F', 0.82)}${ring(112, 46, '#30D158', 0.66)}${ring(56, 46, '#64D2FF', 0.9)}
</svg>`;
fs.writeFileSync('public/icon.svg', svg);
const b = await chromium.launch(); const p = await b.newPage();
for (const [n, s] of [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
  await p.setViewportSize({ width: s, height: s });
  await p.setContent(`<body style="margin:0">${svg.replace('<svg ', `<svg width="${s}" height="${s}" `)}</body>`);
  await p.screenshot({ path: `public/${n}` });
}
await b.close(); console.log('iconos listos');
