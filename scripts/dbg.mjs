import { JSDOM } from 'jsdom';
import fs from 'node:fs';

const html = fs.readFileSync('dist-smoke/index.html', 'utf8');
const dom = new JSDOM(html, { url: 'http://localhost' + (process.env.ROUTE || '/'), pretendToBeVisual: true, runScripts: 'outside-only' });
const { window } = dom;

window.matchMedia = (q) => ({ matches:false, media:q, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){}, dispatchEvent(){return false} });
window.scrollTo = () => {};
window.IntersectionObserver = class { observe(){} unobserve(){} disconnect(){} };
window.ResizeObserver = class { observe(){} unobserve(){} disconnect(){} };
window.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
window.cancelAnimationFrame = (id) => clearTimeout(id);
window.HTMLCanvasElement.prototype.getContext = () => ({
  clearRect(){}, fillRect(){}, drawImage(){}, save(){}, restore(){}, translate(){}, rotate(){},
  createRadialGradient: () => ({ addColorStop(){} }), createLinearGradient: () => ({ addColorStop(){} }),
  fillText(){}, getImageData: () => ({ data: new Uint8ClampedArray(4) }),
});
window.HTMLCanvasElement.prototype.toDataURL = () => 'data:,';
window.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) });

const files = fs.readdirSync('dist-smoke/assets').filter((f) => f.endsWith('.js'));
for (const f of files) {
  let code = fs.readFileSync('dist-smoke/assets/' + f, 'utf8')
    .replaceAll('import.meta.env', '({})')
    .replaceAll('import.meta.resolve', 'undefined')
    .replaceAll('import.meta.url', '"about:blank"');
  fs.writeFileSync('/tmp/' + f, code);
}

// Le bundle est un module ES : on l'injecte comme module dans le document JSDOM
const s = window.document.createElement('script');
s.type = 'module';
s.textContent = `import * as __m from "/assets/${files.find((f) => f.startsWith('index'))}";`;
window.document.head.appendChild(s);

// On évalue chaque fichier comme module dans l'ordre, via import() natif de Node avec les globals de JSDOM
for (const k of ['window','document','HTMLElement','Element','Node','Event','MouseEvent','KeyboardEvent','CustomEvent','DOMRect','navigator','localStorage','fetch','requestAnimationFrame','cancelAnimationFrame','IntersectionObserver','ResizeObserver','matchMedia','getComputedStyle','location','history','MutationObserver','HTMLCanvasElement','CSS']) {
  Object.defineProperty(globalThis, k, { value: window[k], configurable: true, writable: true });
}
try {
  await import('/tmp/' + files.find((f) => f.startsWith('index')));
} catch (e) {
  console.log('IMPORTFAIL', String(e).slice(0, 300));
}
await new Promise((r) => setTimeout(r, 900));
console.log('ROOT', window.document.getElementById('root')?.children.length);
console.log('TEXT', (window.document.getElementById('root')?.textContent || '').slice(0, 90));
process.exit(0);
