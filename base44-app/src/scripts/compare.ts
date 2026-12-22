/**
 * De schuif tussen de oude en de nieuwe site. Zie Upgrade.jsx voor wat het
 * doet; hier staat hoe.
 *
 * De stand is één CSS-variabele (--pos, 0 tot 100%): de nieuwe site wordt
 * daarop bijgesneden en de lijn schuift ermee mee. Er loopt niets als je
 * niets doet.
 *
 *   muis       : klik of sleep, de lijn springt mee
 *   duim       : zijwaarts slepen, of tikken; verticaal scrollen blijft van
 *                de browser (touch-action: pan-y)
 *   toetsenbord: het onzichtbare schuifveld eronder, met de pijltjes
 */
import { reducedMotion } from './motion';
import { flyToSlider } from './punt';
import { siteIntro } from './site-intro';
import { isTradeId, toDomain, type TradeId } from '../data/trade-ids';
import { currentName, getState, setState, subscribe, wasRestored } from './state';

const START = 52;

export function initCompare(root: HTMLElement): void {
  const stage = root.querySelector<HTMLElement>('[data-stage]');
  const after = root.querySelector<HTMLElement>('[data-layer="after"]');
  const range = root.querySelector<HTMLInputElement>('[data-range]');
  const open = root.querySelector<HTMLAnchorElement>('[data-open]');
  const input = root.querySelector<HTMLInputElement>('[data-name-input]');
  const domain = root.querySelector<HTMLElement>('[data-domain]');
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  if (!stage || !after || !range) return;
  const exampleBase = root.dataset.exampleBase ?? '/voorbeeld/';

  /* De voorbeeldsites zijn getekend op 1280 px (telefoon: 960) en schalen mee. */
  const measure = () => {
    const virtual = root.clientWidth < 640 ? 960 : 1280;
    stage.style.setProperty('--s-js', String(stage.clientWidth / virtual));
  };
  measure();
  new ResizeObserver(measure).observe(root);

  /* ------------------------------------------------------------ stand -- */
  let pos = START;
  let frame = 0;
  function set(next: number): void {
    pos = Math.min(100, Math.max(0, next));
    stage!.style.setProperty('--pos', `${pos.toFixed(2)}%`);
    range!.value = String(Math.round(pos));
    range!.setAttribute('aria-valuetext', (range!.dataset.value ?? '{n}%').replace('{n}', String(Math.round(100 - pos))));
  }

  /** Vanzelf naar een stand glijden, bijvoorbeeld na een tik. */
  function glide(to: number, ms = 700): void {
    cancelAnimationFrame(frame);
    if (reducedMotion()) {
      set(to);
      return;
    }
    const from = pos;
    let t0 = 0;
    const step = (t: number) => {
      t0 ||= t;
      const k = Math.min(1, (t - t0) / ms);
      set(from + (to - from) * (1 - Math.pow(1 - k, 4)));
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  /** De eerste aanraking stopt de demonstratie bij het laden. */
  function touched(): void {
    cancelAnimationFrame(frame);
    root.setAttribute('data-touched', '');
  }

  /* In beeld: de punt uit de kop komt aanvliegen en trekt de schuif open. */
  stage.addEventListener(
    'reveal',
    async () => {
      await flyToSlider(stage, () => root.hasAttribute('data-touched')).catch(() => undefined);
      root.setAttribute('data-go', '');
    },
    { once: true },
  );

  set(START);
  range.addEventListener('input', () => {
    touched();
    set(Number(range.value));
  });

  /* ----------------------------------------------------------- slepen -- */
  let box = stage.getBoundingClientRect();
  let down = false;
  let startX = 0;
  let moved = false;
  const at = (x: number) => ((x - box.left) / box.width) * 100;

  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    box = stage.getBoundingClientRect();
    down = true;
    moved = false;
    startX = e.clientX;
    if (e.pointerType === 'mouse') {
      touched();
      e.preventDefault();
      stage.setPointerCapture(e.pointerId);
      moved = true;
      set(at(e.clientX));
    }
  });
  stage.addEventListener('pointermove', (e) => {
    if (!down) return;
    /* Een duim die alleen scrolt, verplaatst de lijn niet. */
    if (!moved && Math.abs(e.clientX - startX) < 6) return;
    if (!moved) touched();
    moved = true;
    set(at(e.clientX));
  });
  stage.addEventListener('pointerup', (e) => {
    if (down && !moved) {
      touched();
      glide(at(e.clientX), 450);
    }
    down = false;
  });
  stage.addEventListener('pointercancel', () => {
    down = false;
  });

  /* ----------------------------------------------------- branche en naam -- */
  let trade: TradeId = isTradeId(root.dataset.trade) ? root.dataset.trade : getState().trade;
  /* Een pagina met een vaste branche (data-preset) wint; anders komt een
     eerdere keuze uit dit tabblad terug. */
  const preset = isTradeId(root.dataset.preset) ? root.dataset.preset : null;
  const startTrade: TradeId = preset ?? (wasRestored() ? getState().trade : trade);

  function applyName(): void {
    const name = currentName();
    for (const el of root.querySelectorAll<HTMLElement>('[data-naam]')) {
      if (el.textContent !== name) el.textContent = name;
    }
    if (domain) domain.textContent = toDomain(name);
    if (open) {
      const typed = getState().typed.trim();
      open.href = `${exampleBase}${trade}/${typed ? `#${encodeURIComponent(typed)}` : ''}`;
    }
  }

  function selectTrade(id: TradeId, focus = false, intro = true): void {
    if (id === trade) return;
    trade = id;
    root.dataset.trade = id;
    for (const tab of tabs) {
      const on = tab.dataset.tab === id;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      if (!on) continue;
      if (focus) tab.focus({ preventScroll: true });
      /* Alleen de tabrij zelf schuiven, nooit de pagina. */
      const list = tab.parentElement;
      if (list && list.scrollWidth > list.clientWidth) {
        const t = tab.getBoundingClientRect();
        const l = list.getBoundingClientRect();
        list.scrollLeft += t.left - l.left - (l.width - t.width) / 2;
      }
      stage!.setAttribute('aria-labelledby', tab.id);
    }
    for (const el of root.querySelectorAll<HTMLElement>('.site[data-site]')) el.hidden = el.dataset.site !== id;
    setState({ trade: id });
    const site = after!.querySelector<HTMLElement>(`.site[data-site="${id}"]`);
    if (site && intro) siteIntro(site);
  }

  /* Past de tabrij niet (telefoon), dan laat een vervaagde rand zien dat
     er nog meer branches zijn. */
  const tablist = tabs[0]?.parentElement;
  if (tablist) {
    const edges = (): void => {
      const rest = tablist.scrollWidth - tablist.clientWidth - tablist.scrollLeft;
      tablist.toggleAttribute('data-more-start', tablist.scrollLeft > 4);
      tablist.toggleAttribute('data-more-end', rest > 4);
    };
    tablist.addEventListener('scroll', edges, { passive: true });
    new ResizeObserver(edges).observe(tablist);
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      if (isTradeId(tab.dataset.tab)) selectTrade(tab.dataset.tab);
    });
    tab.addEventListener('keydown', (e) => {
      let next = -1;
      if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      if (next < 0) return;
      e.preventDefault();
      const id = tabs[next].dataset.tab;
      if (isTradeId(id)) selectTrade(id, true);
    });
  });

  /* De eerste letter: schuif de nieuwe site open, zodat je je eigen naam
     erop ziet staan. Alleen als je de schuif zelf nog niet gebruikte. */
  let firstTyped = true;
  input?.addEventListener('input', () => {
    setState({ typed: input.value });
    if (firstTyped && input.value.trim()) {
      firstTyped = false;
      if (!root.hasAttribute('data-touched')) {
        touched();
        glide(18, 1100);
      }
    }
  });
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      input.blur();
    }
  });

  subscribe((state, changed) => {
    if ('typed' in changed || 'trade' in changed) applyName();
    if (input && 'typed' in changed && document.activeElement !== input && input.value !== state.typed) {
      input.value = state.typed;
    }
    if (changed.trade && changed.trade !== trade) selectTrade(changed.trade);
  });
  if (input && getState().typed) input.value = getState().typed;
  if (startTrade !== trade) selectTrade(startTrade, false, false);
  else setState({ trade });
  applyName();
}
