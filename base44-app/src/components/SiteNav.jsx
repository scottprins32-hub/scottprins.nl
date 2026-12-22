/**
 * Navigatie. Blijft bovenaan staan, met een dunne lijn die laat zien hoe ver
 * je bent (puur CSS, waar de browser het kan). De knop is dus altijd één tik
 * weg. Op de telefoon opent het menu als <dialog>: focus blijft erin en Esc
 * sluit hem, zonder eigen focus-val.
 */
import { useEffect } from 'react';
import { site } from '@/data/site';
import { altPath } from '@/data/content';
import { url } from '@/lib/url';
import { waHref } from '@/lib/whatsapp';
import { useLocale, useT } from '@/lib/locale';
import { initNav } from '@/scripts/nav';
import Logo from './Logo';
import LangSwitch from './LangSwitch';
import Icon from './Icon';
import './SiteNav.css';

/** Op de homepage zijn de ankers lokaal (#prijs); elders wijzen ze naar de homepage. */
export default function SiteNav({ home = true, orderHref }) {
  const locale = useLocale();
  const { nav, whatsapp } = useT();
  const homeUrl = url(altPath('/', locale));
  const href = (hash) => (home ? hash : `${homeUrl}${hash}`);
  const order = orderHref ?? href('#bestellen');

  useEffect(() => {
    initNav();
  }, []);

  return (
    <header className="nav" data-site-nav="">
      <div className="wrap nav-inner">
        <a className="nav-home" href={home ? '#main' : homeUrl} aria-label={nav.home}>
          <Logo />
        </a>
        <nav className="nav-links" aria-label={nav.label}>
          <ul>
            {nav.links.map((link) => (
              <li key={link.href}>
                <a href={href(link.href)}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="nav-end">
          <LangSwitch className="nav-lang" />
          <a className="btn btn-main nav-cta" href={order}>
            {nav.cta}
          </a>
          <button type="button" className="nav-menu" aria-haspopup="dialog" aria-controls="menu" aria-label={nav.menu} data-menu-open="">
            <Icon name="list" />
          </button>
        </div>
      </div>
      <div className="nav-progress" aria-hidden="true" />

      <dialog id="menu" className="menu" aria-label={nav.label} data-menu="">
        <div className="menu-inner wrap">
          <div className="menu-top">
            <Logo />
            <button type="button" className="nav-menu" aria-label={nav.close} data-menu-close="">
              <Icon name="x" />
            </button>
          </div>
          <nav aria-label={nav.label}>
            <ul className="menu-links">
              {nav.links.map((link) => (
                <li key={link.href}>
                  <a href={href(link.href)} data-menu-link="">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="menu-bottom">
            <a className="btn btn-main" href={order} data-menu-link="">
              {nav.cta}
              <Icon name="arrow-right" />
            </a>
            <a className="menu-contact" href={waHref(whatsapp.generic)} data-wa={whatsapp.named} rel="noopener" target="_blank">
              <Icon name="whatsapp" />
              {site.whatsappDisplay}
            </a>
            <LangSwitch />
          </div>
        </div>
      </dialog>
    </header>
  );
}
