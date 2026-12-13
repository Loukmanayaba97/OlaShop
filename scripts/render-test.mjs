import { createCanvas, loadImage } from '@napi-rs/canvas';
import fs from 'node:fs';

// --- on charge les modules TS compilés par esbuild (via vite build d'un entrée dédiée)
// plus simple : on réimplémente le pipeline en appelant le build ESM généré
const { cutOutGarment } = await import('../dist-test/garment.js').catch(() => ({}));
console.log('module?', !!cutOutGarment);
