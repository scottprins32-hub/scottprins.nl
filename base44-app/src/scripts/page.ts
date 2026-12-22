/**
 * Wat elke pagina met de huisstijl nodig heeft: binnenkomende blokken, op de
 * goede plek landen bij een link met een anker, en WhatsApp-links met de
 * naam van je zaak erin. Scrollen doet de browser zelf.
 */
import { reveals } from './reveal';
import { currentName, getState, subscribe } from './state';

let started = false;

export function initPage(): void {
  if (started) return;
  started = true;
  jumpToHash();
  reveals(document);
  personalWhatsApp();
  document.addEventListener('pointerover', inkFromPointer, { passive: true });
  document.addEventListener('pointerout', inkFromPointer, { passive: true });
}

/** Een knop vult zich vanaf de plek waar je hem in gaat, en loopt leeg naar
    de plek waar je hem verlaat. De vulling zelf is CSS (global.css). */
function inkFromPointer(e: PointerEvent): void {
  if (e.pointerType !== 'mouse') return;
  const btn = (e.target as Element | null)?.closest?.<HTMLElement>('.btn');
  if (!btn || btn.contains(e.relatedTarget as Node | null)) return;
  const r = btn.getBoundingClientRect();
  btn.style.setProperty('--x', `${e.clientX - r.left}px`);
  btn.style.setProperty('--y', `${e.clientY - r.top}px`);
}

/**
 * Elke WhatsApp-link heeft al een eerste bericht. Typte de bezoeker de naam
 * van zijn zaak bij het voorbeeld, dan staat die erin (data-wa is het
 * sjabloon met {name}). Zonder naam blijft het algemene bericht staan.
 */
function personalWhatsApp(): void {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[data-wa]'));
  if (!links.length) return;
  const generic = links.map((link) => link.href);
  const apply = () => {
    const name = getState().typed.trim() ? currentName() : '';
    links.forEach((link, i) => {
      const text = link.dataset.wa?.replace('{name}', name);
      link.href = name && text ? `${generic[i].split('?')[0]}?text=${encodeURIComponent(text)}` : generic[i];
    });
  };
  apply();
  subscribe((_, changed) => {
    if ('typed' in changed) apply();
  });
}

/**
 * Binnenkomen op /#bestellen (vanaf een andere pagina, of een gedeelde
 * link): in een single-page app bestaat de sectie pas als React hem heeft
 * getekend, dus de browser kan er zelf niet naartoe springen. Dat doen we
 * hier, en nog een keer als de lettertypes er zijn (dan klopt de hoogte).
 */
function jumpToHash(): void {
  const hash = window.location.hash.slice(1);
  if (!hash) return;
  let el: HTMLElement | null = null;
  try {
    el = document.getElementById(decodeURIComponent(hash));
  } catch {
    return;
  }
  if (!el) return;
  const target = el;
  let y = 0;
  const go = () => {
    target.scrollIntoView({ behavior: 'instant', block: 'start' });
    y = window.scrollY;
  };
  go();
  document.fonts?.ready.then(() => {
    /* Intussen zelf gescrold? Dan niet meer aan de pagina trekken. */
    if (Math.abs(window.scrollY - y) < 4) go();
  });
}
