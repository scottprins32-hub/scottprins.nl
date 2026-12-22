/**
 * Maakt het plaatje voor gedeelde links (public/og.png, 1200 x 630) en het
 * icoon voor het beginscherm van een iPhone (public/apple-touch-icon.png).
 * Draai opnieuw als het logo, de zin of de prijs verandert:
 *
 *     npm install --no-save playwright && node scripts/make-og.mjs
 */
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const root = new URL('..', import.meta.url);
const b64 = (p) => readFileSync(new URL(p, root)).toString('base64');
const font = (family, file, style = 'normal') =>
  `@font-face{font-family:'${family}';font-style:${style};font-weight:100 900;src:url(data:font/woff2;base64,${b64(`public/fonts/${file}`)})}`;
const logo = readFileSync(new URL('src/assets/logo/scott-prins-woordmerk.svg', root), 'utf8');
const price = readFileSync(new URL('src/data/offer.ts', root), 'utf8').match(/price: (\d+)/)[1];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<style>
${font('Besley', 'Besley-Regular.woff2')}${font('Besley', 'Besley-Italic.woff2', 'italic')}${font('Hanken Grotesk', 'HankenGrotesk-Variable.woff2')}
body{margin:0;width:1200px;height:630px;box-sizing:border-box;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between;background:#faf8f4;color:#0b0e11}
svg{height:46px;width:auto;align-self:flex-start}
h1{margin:0;font:400 124px/1.02 Besley;letter-spacing:-.025em}
h1 b{color:#4f46e5;font-weight:400}
p{margin:0;padding-top:28px;border-top:2px solid #0b0e11;display:flex;justify-content:space-between;font:500 31px/1.2 'Hanken Grotesk'}
</style>${logo}<h1>Onder je website zit een <em>betere</em><b>.</b></h1><p><span>Ik bouw hem voor € ${price}</span><span>scottprins.nl</span></p>`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: new URL('public/og.png', root).pathname });

const icon = readFileSync(new URL('public/favicon.svg', root), 'utf8').replace(/ rx="\d+"/, '');
await page.setViewportSize({ width: 180, height: 180 });
await page.setContent(`<style>body{margin:0}svg{display:block;width:180px;height:180px}</style>${icon}`);
await page.screenshot({ path: new URL('public/apple-touch-icon.png', root).pathname });
await browser.close();
