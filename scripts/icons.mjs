// Genera los iconos PWA: "F1." en Playfair Display (cifras de caja alta) sobre terracota.
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
const g = JSON.parse(readFileSync(new URL('./glyphs.json', import.meta.url)));
const glyphs = g.paths.map(([x, d]) => `<path transform="translate(${x} 0)" d="${d}"/>`).join('');
const svg = (size, inset) => {
  const s = 0.25 * (1 - inset * 2.5); // escala del texto
  const w = g.w * s;
  const tx = 256 - w / 2 - 10, ty = 256 + 700 * s / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
<rect width="512" height="512" fill="#BA6548"/>
<circle cx="256" cy="256" r="${200 - inset * 400}" fill="none" stroke="#F8EFE5" stroke-opacity="0.22" stroke-width="3"/>
<g fill="#F8EFE5" transform="translate(${tx} ${ty}) scale(${s} ${-s})">${glyphs}</g>
<circle cx="${tx + w + 20 * s * 3}" cy="${ty - 40 * s}" r="${48 * s}" fill="#58382D"/>
</svg>`;
};
const out = [['public/pwa-192.png',192,0],['public/pwa-512.png',512,0],['public/maskable-512.png',512,0.06],['public/apple-touch-icon.png',180,0],['public/favicon.png',64,0]];
for (const [f, size, inset] of out) await sharp(Buffer.from(svg(size, inset))).png().toFile(f);
console.log('ok');
