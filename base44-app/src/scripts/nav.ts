/**
 * Navigatie: het telefoonmenu als <dialog>, en op de homepage de link van de
 * sectie waar je nu bent.
 */
export function initNav(): void {
  const nav = document.querySelector<HTMLElement>('[data-site-nav]');
  if (!nav) return;
  currentSection(nav);

  const menu = document.querySelector<HTMLDialogElement>('[data-menu]');
  const openBtn = nav.querySelector<HTMLButtonElement>('[data-menu-open]');
  if (!menu || !openBtn) return;

  openBtn.setAttribute('aria-expanded', 'false');
  openBtn.addEventListener('click', () => {
    menu.showModal();
    openBtn.setAttribute('aria-expanded', 'true');
    /* De pagina eronder blijft staan waar hij staat. */
    document.documentElement.style.overflow = 'hidden';
  });
  const closed = () => {
    openBtn.setAttribute('aria-expanded', 'false');
    document.documentElement.style.overflow = '';
  };
  menu.addEventListener('close', closed);
  menu.querySelector('[data-menu-close]')?.addEventListener('click', () => menu.close());
  /* Een link in het menu: eerst dicht en de pagina los, dan pas springt de
     browser naar het anker. */
  for (const link of menu.querySelectorAll<HTMLAnchorElement>('[data-menu-link]')) {
    link.addEventListener('click', () => {
      menu.close();
      closed();
    });
  }
  /* Draai je de telefoon of maak je het venster breder, dan is het menu weg. */
  window.matchMedia('(min-width: 64rem)').addEventListener('change', (e) => {
    if (e.matches && menu.open) menu.close();
  });
}

/**
 * De link van de sectie die midden in beeld staat, krijgt aria-current.
 * Staat er een sectie zonder link in beeld, dan staat er niets aan.
 */
function currentSection(nav: HTMLElement): void {
  const pairs = Array.from(nav.querySelectorAll<HTMLAnchorElement>('.nav-links a[href^="#"]'))
    .map((link) => [link, document.getElementById(link.hash.slice(1))] as const)
    .filter((pair): pair is readonly [HTMLAnchorElement, HTMLElement] => pair[1] !== null);
  if (!pairs.length) return;
  const inView = new Set<Element>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) inView.add(entry.target);
        else inView.delete(entry.target);
      }
      for (const [link, section] of pairs) {
        if (inView.has(section)) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
    },
    /* Een smalle band net boven het midden van het scherm. */
    { rootMargin: '-40% 0px -55% 0px' },
  );
  for (const [, section] of pairs) io.observe(section);
}
