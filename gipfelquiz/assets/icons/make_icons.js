// Renders the app icons from one SVG. Run: NODE_PATH=/opt/node-tools/node_modules node make_icons.js
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const art = (inset) => {
  // inset scales the motif into the safe zone for maskable icons
  const s = inset, o = (512 - 512 * s) / 2;
  return `<g transform="translate(${o} ${o}) scale(${s})">
    ${[[70, 96, 3], [132, 58, 2.2], [402, 82, 2.6], [452, 150, 2], [96, 178, 1.8], [356, 44, 1.6], [214, 70, 1.8], [470, 236, 1.6], [40, 262, 1.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="#fff" opacity=".85"/>`).join('')}
    <path d="M-10 452 L84 372 L150 318 L196 262 L222 232 L246 214 L286 208 L322 216 L350 240 L384 284 L430 334 L522 412 L522 522 L-10 522 Z" fill="url(#m)"/>
    <path d="M286 208 L322 216 L350 240 L384 284 L430 334 L522 412 L522 522 L300 522 Z" fill="#1A2350" opacity=".55"/>
    <path d="M222 232 L246 214 L286 208 L322 216 L350 240 L340 252 L330 243 L320 262 L308 246 L296 266 L284 248 L272 264 L260 246 L248 260 L238 244 L230 252 Z" fill="#F6F2EA"/>
    <path d="M-10 470 C 90 440 170 470 256 452 C 350 432 420 468 522 446 L522 522 L-10 522 Z" fill="#0A0F2A"/>
    <line x1="262" y1="212" x2="262" y2="118" stroke="#F6F2EA" stroke-width="9" stroke-linecap="round"/>
    <path d="M266 120 C 296 112 318 132 352 124 L 344 150 L 352 176 C 318 184 296 164 266 172 Z" fill="#F6B427"/>
    <path d="M266 120 C 296 112 318 132 352 124 L 348 137 C 316 144 296 126 266 133 Z" fill="#FFD166" opacity=".7"/>
  </g>`;
};
const svg = (rounded, inset) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>
  <radialGradient id="bg" cx=".5" cy=".3" r=".85"><stop offset="0" stop-color="#2C3D8F"/><stop offset=".6" stop-color="#151D44"/><stop offset="1" stop-color="#0D1330"/></radialGradient>
  <linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6A7BD0"/><stop offset=".55" stop-color="#34428C"/><stop offset="1" stop-color="#1F2A5C"/></linearGradient>
  <clipPath id="c"><rect width="512" height="512" rx="${rounded ? 112 : 0}"/></clipPath></defs>
  <g clip-path="url(#c)"><rect width="512" height="512" fill="url(#bg)"/>${art(inset)}</g></svg>`;
(async () => {
  fs.writeFileSync(path.join(__dirname, 'icon.svg'), svg(true, 1));
  const browser = await chromium.launch(); const page = await browser.newPage();
  const shot = async (file, size, rounded, inset) => {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<html><body style="margin:0;background:transparent">${svg(rounded, inset).replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
    await page.screenshot({ path: path.join(__dirname, file), omitBackground: true });
  };
  await shot('icon-192.png', 192, true, 1);
  await shot('icon-512.png', 512, true, 1);
  await shot('maskable-512.png', 512, false, 0.8);
  await shot('apple-touch-icon.png', 180, false, 0.92);
  await browser.close();
  console.log('icons written');
})();
