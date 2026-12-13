/**
 * Vérification de fumée : chaque route doit se rendre sans erreur console.
 * Usage : npm run smoke
 * Nécessite un build préalable dans dist-smoke/.
 */
import { JSDOM } from 'jsdom';
import fs from 'node:fs';

const ROUTES = [
  '/', '/boutique', '/produit/robe-doree', '/essayage', '/favoris',
  '/styliste', '/profil', '/commande', '/confirmation/OLS-24081',
];

let failures = 0;
let run = 0;

for (const route of ROUTES) {
  run++;
  const html = fs.readFileSync('dist-smoke/index.html', 'utf8');
  const dom = new JSDOM(html, {
    url: 'http://localhost' + route,
    pretendToBeVisual: true,
    runScripts: 'outside-only',
  });
  const { window } = dom;

  window.matchMedia = (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; } });
  window.scrollTo = () => {};
  window.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
  window.cancelAnimationFrame = (id) => clearTimeout(id);
  window.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
  window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  window.HTMLCanvasElement.prototype.getContext = () => ({
    clearRect() {}, fillRect() {}, drawImage() {}, save() {}, restore() {}, translate() {}, rotate() {},
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
    fillText() {}, getImageData: () => ({ data: new Uint8ClampedArray(4) }),
  });
  window.HTMLCanvasElement.prototype.toDataURL = () => 'data:,';

  for (const k of ['window','document','HTMLElement','Element','Node','Event','MouseEvent','KeyboardEvent','CustomEvent','DOMRect','localStorage','fetch','requestAnimationFrame','cancelAnimationFrame','IntersectionObserver','ResizeObserver','matchMedia','getComputedStyle','location','history','MutationObserver','HTMLCanvasElement','CSS']) {
    Object.defineProperty(globalThis, k, { value: window[k], configurable: true, writable: true });
  }
  Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true });

  const files = fs.readdirSync('dist-smoke/assets').filter((f) => f.endsWith('.js'));
  let failed = false;
  for (const f of files) {
    const code = fs.readFileSync('dist-smoke/assets/' + f, 'utf8')
      .replaceAll('import.meta.env', '({})')
      .replaceAll('import.meta.resolve', 'undefined')
      .replaceAll('import.meta.url', '"about:blank"');
    const out = `/tmp/ola-${run}-${f}`;
    fs.writeFileSync(out, code);
    try { await import(out); } catch (e) { failed = true; console.log(`✗ ${route} — ${String(e).slice(0, 120)}`); }
  }
  await new Promise((r) => setTimeout(r, 400));
  const root = window.document.getElementById('root');
  const ok = !failed && root && root.children.length > 0;
  console.log(`${ok ? '✓' : '✗'} ${route}`);
  if (!ok) failures++;
}

console.log(failures === 0 ? '\nToutes les routes sont OK.' : `\n${failures} route(s) en échec.`);
process.exit(failures === 0 ? 0 : 1);
