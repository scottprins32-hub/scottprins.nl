/**
 * Binnenkomende blokken, gestuurd door data-reveal (de beweging zelf staat
 * in global.css):
 *
 *   title    koppen: woord voor woord uit een masker, de punt springt erin
 *   up       blokken: rustig omhoog
 *   step     stappen: de lijn tekent zich, de tekst volgt
 *   curtain  beelden: schuiven open
 *   slip     de bestelbon
 *   wipe     een donker vlak: de punt groeit tot hij alles vult
 *   price    het bedrag rolt binnen (Price.css)
 *   compare  de schuif veegt van oud naar nieuw (Upgrade.css)
 *
 * Eén IntersectionObserver, die elk blok loslaat zodra het binnen is. Alles
 * boven het scherm telt meteen als gezien, zodat er na een sprong naar een
 * anker nooit een leeg stuk pagina achterblijft.
 */
import { reducedMotion } from './motion';

export function reveals(root: ParentNode = document): void {
  const all = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]:not([data-in])'));
  const wipeAround = (el: HTMLElement) => el.parentElement?.closest<HTMLElement>('[data-reveal="wipe"]') ?? null;
  const show = (el: HTMLElement) => {
    if (el.hasAttribute('data-in')) return;
    el.setAttribute('data-in', '');
    el.dispatchEvent(new Event('reveal'));
    /* Wat in een donker vlak staat, komt pas als het vlak open is. */
    if (el.dataset.reveal === 'wipe') {
      const inside = all.filter((x) => wipeAround(x) === el);
      window.setTimeout(() => watch(inside, '-8%'), reducedMotion() ? 0 : 800);
    }
  };
  if (!('IntersectionObserver' in window)) {
    all.forEach(show);
    return;
  }

  function watch(els: HTMLElement[], bottom: string, threshold = 0): void {
    const io = new IntersectionObserver(
      (entries) => {
        let n = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          /* Komen er een paar tegelijk in beeld, dan om de beurt. */
          el.style.animationDelay = `${Math.min(n, 6) * 80}ms`;
          if (entry.boundingClientRect.bottom > 0) n += 1;
          show(el);
          io.unobserve(el);
        }
      },
      { rootMargin: `1000000px 0px ${bottom} 0px`, threshold },
    );
    els.forEach((el) => io.observe(el));
  }
  /* De footer staat onderaan: die haalt een marge misschien nooit. */
  const inFooter = (el: HTMLElement) => el.closest('footer') !== null;
  /* De schuif veegt pas als je er echt iets van ziet. */
  const inSlider = (el: HTMLElement) => el.dataset.reveal === 'compare';
  const isWipe = (el: HTMLElement) => el.dataset.reveal === 'wipe';
  watch(all.filter((el) => !inFooter(el) && !inSlider(el) && !isWipe(el) && !wipeAround(el)), '-8%');
  watch(all.filter(isWipe), '-22%');
  watch(all.filter(inSlider), '0px', 0.4);
  watch(all.filter(inFooter), '0px');

  /* Achter een dicht gordijn denkt de browser dat een foto nog niet nodig
     is. Dus zelf laden zodra hij in de buurt komt: nooit een leeg vak. */
  const near = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        near.unobserve(entry.target);
        entry.target.querySelectorAll('img').forEach((img) => (img.loading = 'eager'));
      }
    },
    { rootMargin: '1400px 0px' },
  );
  all.filter((el) => el.dataset.reveal === 'curtain').forEach((el) => near.observe(el));

  /* Met de tab-toets kun je verder springen dan je scrolt. */
  document.addEventListener('focusin', (e) => {
    let el = (e.target as Element | null)?.closest?.<HTMLElement>('[data-reveal]');
    while (el) {
      show(el);
      el = el.parentElement?.closest<HTMLElement>('[data-reveal]');
    }
  });
}
