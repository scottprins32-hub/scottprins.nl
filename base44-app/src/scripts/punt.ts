/**
 * De punt vliegt uit de kop en wordt de greep van de schuif.
 *
 * Eén keer, als de schuif in beeld komt en de punt in de kop geland is. Er
 * vliegt een kopie, los boven de pagina: de punt achter de zin blijft staan
 * en er verschuift niets. Raakt de bezoeker de schuif eerder aan, of staat
 * 'minder beweging' aan, dan gebeurt dit niet en werkt alles meteen.
 */
import { reducedMotion } from './motion';

const wait = (ms: number) => new Promise<void>((ok) => window.setTimeout(ok, ms));

/** Midden en doorsnede van de punt achter de kop, op het scherm. */
function measure(dot: HTMLElement): { x: number; y: number; d: number } {
  const box = dot.getBoundingClientRect();
  /* Een leeg blokje in de regel staat precies op de basislijn. */
  const probe = document.createElement('i');
  probe.style.display = 'inline-block';
  dot.append(probe);
  const base = probe.getBoundingClientRect().bottom;
  probe.remove();
  const d = parseFloat(getComputedStyle(dot).fontSize) * 0.14;
  return { x: box.left + box.width / 2, y: base - d / 2, d };
}

/** Laat de punt vliegen naar het midden van `stage`, rechts. Klaar = geland. */
export async function flyToSlider(stage: HTMLElement, cancelled: () => boolean): Promise<void> {
  const dot = document.querySelector<HTMLElement>('[data-punt] .dot');
  if (!dot || reducedMotion() || !dot.animate) return;

  /* Eerst landen, dan pas weer opstijgen (en nooit eindeloos wachten). De kop
     kan een tel later in beeld gemeld zijn dan de schuif. */
  for (let i = 0; i < 20 && !dot.closest('[data-in]'); i++) await wait(50);
  await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  await Promise.race([Promise.allSettled(dot.getAnimations().map((a) => a.finished)), wait(2600)]);
  if (cancelled()) return;

  const from = measure(dot);
  /* Is de kop al uit beeld, dan komt hij van net boven het scherm. */
  from.y = Math.max(from.y, -20);
  const goal = stage.getBoundingClientRect();
  const to = { x: goal.right, y: goal.top + goal.height / 2, d: 48 };
  if (to.y < 0 || to.y > window.innerHeight * 1.6) return;

  const layer = document.createElement('div');
  layer.className = 'punt-layer';
  layer.setAttribute('aria-hidden', 'true');
  const across = document.createElement('span');
  const ball = document.createElement('span');
  ball.className = 'punt-ball';
  across.append(ball);
  layer.append(across);
  document.body.append(layer);

  /* Zijwaarts gelijkmatig, op en neer met zwaartekracht: samen een boog. */
  const y0 = from.y + window.scrollY;
  const y1 = to.y + window.scrollY;
  const small = from.d / to.d;
  const lift = Math.min(90, 40 + (y1 - y0) * 0.12);
  const time = { duration: 950, fill: 'both' as const };
  across.animate([{ transform: `translateX(${from.x}px)` }, { transform: `translateX(${to.x}px)` }], { ...time, easing: 'cubic-bezier(0.35, 0, 0.75, 1)' });
  const flight = ball.animate(
    [
      { transform: `translateY(${y0}px) scale(${small})`, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
      { transform: `translateY(${y0 - lift}px) scale(${small * 1.35})`, offset: 0.32, easing: 'cubic-bezier(0.55, 0, 0.85, 0.6)' },
      { transform: `translateY(${y1}px) scale(1)` },
    ],
    time,
  );
  const stop = window.setInterval(() => {
    if (cancelled()) flight.finish();
  }, 50);
  await Promise.race([flight.finished.catch(() => undefined), wait(1400)]);
  window.clearInterval(stop);
  layer.remove();
}
