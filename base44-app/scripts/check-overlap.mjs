/**
 * Loopt elke pagina van boven naar beneden door en controleert op elke
 * scrollstand of er nergens tekst over andere tekst heen valt. Op een paar
 * schermmaten, in beide talen. Faalt met een lijst van wat elkaar raakt.
 *
 * Twee rondes: zonder beweging op elke scrollstand, en met beweging, waarbij
 * elke stand pas telt als alles wat daar speelt is uitgespeeld. Daarna mag
 * er ook niets meer lopen: een eindeloze animatie vreet accu.
 *
 *     PREVIEW=1 npm run build && node scripts/check-overlap.mjs
 *
 * preview.sh draait dit vóór het publiceren.
 */
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname } from 'node:path';

const require = createRequire(import.meta.url);
const load = () => {
  for (const p of ['playwright', '/opt/node22/lib/node_modules/playwright']) {
    try {
      return require(p);
    } catch {
      /* volgende */
    }
  }
  console.error('Playwright ontbreekt: npm install --no-save playwright && npx playwright install chromium');
  process.exit(2);
};
const { chromium } = load();

const DIST = process.env.DIST ?? new URL('../dist', import.meta.url).pathname;
const BASE = '/scottprins.nl';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  let file = DIST + decodeURIComponent(req.url.split('?')[0]).replace(BASE, '');
  if (existsSync(file) && statSync(file).isDirectory()) file += '/index.html';
  if (!existsSync(file)) file = `${DIST}/404.html`;
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}${BASE}`;

const PAGES = ['/', '/website-laten-maken-fysiotherapie/', '/privacy/', '/voorwaarden/', '/voorbeeld/bakker/', '/bestaat-niet/'];
/* 960 x 600 is een scherm van 1440 x 900 op 150% ingezoomd. */
const SIZES = [[320, 640], [390, 844], [768, 1024], [960, 600], [1024, 700], [1280, 600], [1440, 900], [1440, 1150], [2000, 1150]];
const MOTION = [[390, 844], [960, 600], [1280, 600], [1440, 900]];

/* Draait in de pagina. */
const scan = async (motion) => {
  const BLOCK = 'h1,h2,h3,p,li,dt,dd,summary,label,a,button,figcaption,small,td';
  /* Bewust bovenop de pagina, met een dichte achtergrond, of een tekening. */
  const SKIP = '.nav,.vb-bar,.stage,.menu,.skip-link,.sr-only,.amount-reel,script,style,option';
  const found = new Map();
  document.querySelectorAll('details').forEach((d) => (d.open = true));
  const max = document.documentElement.scrollHeight - innerHeight;
  const step = motion ? Math.round(innerHeight * 0.45) : 120;
  /* Alles wat op tijd loopt; wat aan het scrollen hangt, staat al stil. */
  const running = () => document.getAnimations().filter((a) => a.timeline === document.timeline && a.playState === 'running');
  const settle = async () => {
    const until = performance.now() + 14000;
    await new Promise((ok) => setTimeout(ok, 120));
    while (running().length && performance.now() < until) await new Promise((ok) => setTimeout(ok, 60));
    if (running().length) found.set(`animatie stopt niet: ${running().map((a) => a.animationName ?? a.id ?? 'waapi').slice(0, 3)}`, scrollY);
  };
  for (let y = 0; ; y = Math.min(y + step, max)) {
    scrollTo({ top: y, behavior: 'instant' });
    await new Promise(requestAnimationFrame);
    if (motion) await settle();
    const boxes = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement;
      if (!node.data.trim() || parent.closest(SKIP) || !parent.checkVisibility({ opacityProperty: true })) continue;
      const block = parent.closest(BLOCK) ?? parent;
      /* Wat achter een masker of buiten een afgesneden vak valt, zie je niet. */
      const clip = { l: -Infinity, r: Infinity, t: 0, b: innerHeight };
      for (let el = parent; el && el !== document.body; el = el.parentElement) {
        if (getComputedStyle(el).overflow === 'visible') continue;
        const c = el.getBoundingClientRect();
        clip.l = Math.max(clip.l, c.left);
        clip.r = Math.min(clip.r, c.right);
        clip.t = Math.max(clip.t, c.top);
        clip.b = Math.min(clip.b, c.bottom);
      }
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) {
        if (r.width < 2 || r.bottom < 0 || r.top > innerHeight) continue;
        /* Een regel is hoger dan zijn letters: alleen de kern telt. */
        const trim = r.height * 0.24;
        const box = { block, text: node.data.trim().slice(0, 28), l: Math.max(r.left + 1, clip.l), r: Math.min(r.right - 1, clip.r), t: Math.max(r.top + trim, clip.t), b: Math.min(r.bottom - trim, clip.b) };
        if (box.r > box.l && box.b > box.t) boxes.push(box);
      }
    }
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        if (a.block === b.block || a.block.contains(b.block) || b.block.contains(a.block)) continue;
        if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1) {
          const key = `"${a.text}" over "${b.text}"`;
          if (!found.has(key)) found.set(key, y);
        }
      }
    }
    if (y >= max) break;
  }
  return [...found].map(([k, y]) => `${k} (scroll ${Math.round(y)})`);
};

const browser = await chromium.launch();
const jobs = [
  /* De langste eerst, dan is alles tegelijk klaar. */
  ...['/', '/en/', '/website-laten-maken-fysiotherapie/'].flatMap((p) => MOTION.map((s) => [p, ...s, true])),
  ...PAGES.flatMap((p) => [p, ...(p === '/bestaat-niet/' ? [] : [`/en${p}`])]).flatMap((p) => SIZES.map((s) => [p, ...s, false])),
];
const total = jobs.length;
let bad = 0;
const worker = async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [path, width, height, motion] = job;
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: motion ? 'no-preference' : 'reduce' });
    await page.goto(origin + path, { waitUntil: 'load' });
    await page.waitForSelector('main');
    await page.evaluate(() => document.fonts.ready);
    const hits = await page.evaluate(scan, motion);
    if (hits.length) {
      bad += 1;
      console.log(`FOUT ${path} op ${width}x${height}${motion ? ' met beweging' : ''}\n  ${hits.slice(0, 6).join('\n  ')}`);
    }
    await page.close();
  }
};
await Promise.all(Array.from({ length: 10 }, worker));
await browser.close();
server.close();
console.log(bad ? `Tekst over tekst op ${bad} van de ${total} combinaties.` : `Geen tekst over tekst: ${total} combinaties gecontroleerd.`);
process.exit(bad ? 1 : 0);
