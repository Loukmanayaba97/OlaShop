import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import path from 'node:path';

const ROUTE = process.env.ROUTE || '/';
const html = fs.readFileSync('dist-smoke/index.html', 'utf8');
const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ''), {
  url: 'http://localhost' + ROUTE,
  pretendToBeVisual: true,
  runScripts: 'outside-only',
});
const { window } = dom;

// Polyfills the app needs in a JSDOM env
window.matchMedia = window.matchMedia || ((q) => ({ matches: false, media: q, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){}, onchange: null, dispatchEvent(){return false;} }));
window.scrollTo = () => {};
window.HTMLCanvasElement.prototype.getContext = () => ({
  clearRect(){}, fillRect(){}, drawImage(){}, save(){}, restore(){}, translate(){}, rotate(){},
  createRadialGradient: () => ({ addColorStop(){} }),
  createLinearGradient: () => ({ addColorStop(){} }),
  set fillStyle(v){}, set globalAlpha(v){}, set globalCompositeOperation(v){}, set font(v){}, set textAlign(v){}, set imageSmoothingQuality(v){},
  fillText(){},
});
window.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/jpeg;base64,';
window.IntersectionObserver = class { observe(){} unobserve(){} disconnect(){} };
window.ResizeObserver = class { observe(){} unobserve(){} disconnect(){} };
window.navigator.share = undefined;
window.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
window.cancelAnimationFrame = (id) => clearTimeout(id);

global.window = window;
global.document = window.document;
Object.defineProperty(globalThis, "navigator", { value: window.navigator, configurable: true });
global.HTMLElement = window.HTMLElement;
global.Element = window.Element;
global.Node = window.Node;
global.Event = window.Event;
global.MouseEvent = window.MouseEvent;
global.KeyboardEvent = window.KeyboardEvent;
global.getComputedStyle = window.getComputedStyle;
global.requestAnimationFrame = window.requestAnimationFrame;
global.cancelAnimationFrame = window.cancelAnimationFrame;
global.IntersectionObserver = window.IntersectionObserver;
global.ResizeObserver = window.ResizeObserver;
global.localStorage = window.localStorage;
global.matchMedia = window.matchMedia;
global.CustomEvent = window.CustomEvent;
global.DOMRect = window.DOMRect;
global.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
window.fetch = global.fetch;

const errors = [];
window.addEventListener('error', (e) => errors.push('window.error: ' + e.message));
const origErr = console.error;
console.error = (...a) => { errors.push('console.error: ' + a.map(String).join(' ').slice(0, 400)); };

const files = fs.readdirSync('dist-smoke/assets').filter((f) => f.endsWith('.js'));
for (const f of files) dom.window.eval(fs.readFileSync(path.join('dist-smoke/assets', f), 'utf8'));

await new Promise((r) => setTimeout(r, 800));

console.log('PATH', window.location.pathname);
const root = window.document.getElementById('root');
const text = root ? root.textContent : '';
console.log('ROOT children:', root ? root.children.length : 'no root');
console.log('TEXT sample:', text.slice(0, 200).replace(/\s+/g, ' '));
console.log('ERRORS:', errors.length);
errors.slice(0, 12).forEach((e) => console.log(' -', e));

process.exit(0);
