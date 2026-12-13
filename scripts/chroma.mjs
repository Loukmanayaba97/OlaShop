/**
 * Détourage chroma key propre.
 *  - retire le fond vert (dominance du canal vert)
 *  - supprime le "spill" vert sur les bords (désaturation ciblée)
 *  - produit : public/img/cut/*.png (transparent) et public/img/p-*.jpg (fond crème)
 */
import { createCanvas, loadImage, ImageData } from '@napi-rs/canvas';
import fs from 'node:fs';

const FILES = {
  'robe-doree': 'robe-doree',
  'ensemble-rose': 'ensemble-rose',
  'ensemble-blanc': 'ensemble-blanc',
  'sac-majeste': 'sac-majeste',
  'escarpins': 'escarpins',
  'sneakers': 'sneakers',
  'lunettes': 'lunettes',
  'turban': 'turban',
  'hoops': 'hoops',
  'pochette': 'pochette',
};

fs.mkdirSync('public/img/cut', { recursive: true });

for (const [src, out] of Object.entries(FILES)) {
  const img = await loadImage(`raw/${src}.png`);
  const S = 1100;
  const scale = S / Math.max(img.width, img.height);
  const W = Math.round(img.width * scale);
  const H = Math.round(img.height * scale);

  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, W, H);
  const id = ctx.getImageData(0, 0, W, H);
  const d = id.data;

  let minX = W, minY = H, maxX = 0, maxY = 0;

  for (let i = 0; i < W * H; i++) {
    const o = i * 4;
    const r = d[o], g = d[o + 1], b = d[o + 2];
    // dominance du vert (le fond est un vert franc, les produits sont or/rose/blanc)
    const dom = g - Math.max(r, b);
    let alpha = 255;
    if (dom > 55) alpha = 0;
    else if (dom > 18) alpha = Math.round(((55 - dom) / 37) * 255);

    // désaturation du vert résiduel (spill) sur les pixels conservés
    if (alpha > 0 && dom > 0) {
      const limit = Math.max(r, b);
      d[o + 1] = Math.round(g - (g - limit) * 0.85);
    }
    d[o + 3] = alpha;

    if (alpha > 40) {
      const x = i % W, y = (i - x) / W;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  ctx.putImageData(new ImageData(d, W, H), 0, 0);

  const pad = 6;
  const x0 = Math.max(0, minX - pad), y0 = Math.max(0, minY - pad);
  const cw = Math.min(W - x0, maxX - minX + pad * 2), ch = Math.min(H - y0, maxY - minY + pad * 2);

  const cut = createCanvas(cw, ch);
  cut.getContext('2d').drawImage(c, x0, y0, cw, ch, 0, 0, cw, ch);
  fs.writeFileSync(`public/img/cut/${out}.png`, cut.toBuffer('image/png'));

  // --- version catalogue : fond crème dégradé
  const card = createCanvas(1000, 1000);
  const cc = card.getContext('2d');
  const grad = cc.createLinearGradient(0, 0, 1000, 1000);
  grad.addColorStop(0, '#f3e9da');
  grad.addColorStop(0.5, '#eadcc7');
  grad.addColorStop(1, '#dcc9ae');
  cc.fillStyle = grad;
  cc.fillRect(0, 0, 1000, 1000);
  // halo doux derrière le produit
  const halo = cc.createRadialGradient(500, 430, 60, 500, 430, 520);
  halo.addColorStop(0, 'rgba(255,255,255,0.55)');
  halo.addColorStop(1, 'rgba(255,255,255,0)');
  cc.fillStyle = halo;
  cc.fillRect(0, 0, 1000, 1000);

  const fit = Math.min((1000 * 0.82) / cw, (1000 * 0.86) / ch);
  const w = cw * fit, h = ch * fit;
  // ombre portée
  cc.save();
  cc.shadowColor = 'rgba(90,65,40,0.35)';
  cc.shadowBlur = 40;
  cc.shadowOffsetY = 18;
  cc.drawImage(cut, (1000 - w) / 2, (1000 - h) / 2 + 10, w, h);
  cc.restore();
  fs.writeFileSync(`public/img/p-${out}.jpg`, card.toBuffer('image/jpeg', 92));

  console.log(`${out}: ${cw}x${ch} → cut + carte`);
}
