/**
 * Loopt elke pagina van boven naar beneden door en controleert op elke
 * scrollstand of er nergens tekst over andere tekst heen valt. Op een paar
 * schermmaten, in beide talen. Faalt met een lijst van wat elkaar raakt.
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

const DIST = new URL('../dist', import.meta.url).pathname;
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
const SIZES = [[320, 640], [390, 844], [768, 1024], [1024, 700], [1280, 720], [1440, 900], [1440, 1150], [2000, 1150]];

/* Draait in de pagina. */
const scan = async () => {
  const BLOCK = 'h1,h2,h3,p,li,dt,dd,summary,label,a,button,figcaption,small,td';
  /* Bewust bovenop de pagina, met een dichte achtergrond, of een tekening. */
  const SKIP = '.nav,.vb-bar,.stage,.menu,.skip-link,.sr-only,.amount-reel,script,style,option';
  const found = new Map();
  document.querySelectorAll('details').forEach((d) => (d.open = true));
  const max = document.documentElement.scrollHeight - innerHeight;
  for (let y = 0; ; y = Math.min(y + 120, max)) {
    scrollTo({ top: y, behavior: 'instant' });
    await new Promise(requestAnimationFrame);
    const boxes = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement;
      if (!node.data.trim() || parent.closest(SKIP) || !parent.checkVisibility()) continue;
      const block = parent.closest(BLOCK) ?? parent;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) {
        if (r.width < 2 || r.bottom < 0 || r.top > innerHeight) continue;
        /* Een regel is hoger dan zijn letters: alleen de kern telt. */
        const trim = r.height * 0.24;
        boxes.push({ block, text: node.data.trim().slice(0, 28), l: r.left + 1, r: r.right - 1, t: r.top + trim, b: r.bottom - trim });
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
const jobs = PAGES.flatMap((p) => [p, ...(p === '/bestaat-niet/' ? [] : [`/en${p}`])]).flatMap((p) => SIZES.map((s) => [p, ...s]));
const total = jobs.length;
let bad = 0;
const worker = async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [path, width, height] = job;
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    await page.goto(origin + path, { waitUntil: 'load' });
    await page.waitForSelector('main');
    await page.evaluate(() => document.fonts.ready);
    const hits = await page.evaluate(scan);
    if (hits.length) {
      bad += 1;
      console.log(`FOUT ${path} op ${width}x${height}\n  ${hits.slice(0, 6).join('\n  ')}`);
    }
    await page.close();
  }
};
await Promise.all(Array.from({ length: 4 }, worker));
await browser.close();
server.close();
console.log(bad ? `Tekst over tekst op ${bad} van de ${total} combinaties.` : `Geen tekst over tekst: ${total} combinaties gecontroleerd.`);
process.exit(bad ? 1 : 0);
