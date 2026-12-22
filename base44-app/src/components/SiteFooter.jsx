/**
 * Footer: de zin van de site nog één keer, groot, en daaronder de
 * gegevens. De btw-regel verschijnt pas als er een echt nummer staat.
 */
import { site } from '@/data/site';
import { altPath } from '@/data/content';
import { url } from '@/lib/url';
import { waHref } from '@/lib/whatsapp';
import { useLocale, useT } from '@/lib/locale';
import Icon from './Icon';
import LangSwitch from './LangSwitch';
import Logo from './Logo';
import Words from './Words';
import './SiteFooter.css';

export default function SiteFooter({ home = true, orderHref: ownOrder }) {
  const locale = useLocale();
  const { footer, whatsapp } = useT();
  const orderHref = ownOrder ?? (home ? '#bestellen' : `${url(altPath('/', locale))}#bestellen`);
  const hasBtw = !footer.btw.startsWith('{');

  return (
    <footer className="footer on-ink">
      <div className="wrap">
        <div className="footer-closer">
          <p className="display footer-title" data-reveal="title">
            <Words text={footer.closer} />
          </p>
          <div data-reveal="up">
            <a className="btn btn-main" href={orderHref}>
              {footer.closerCta}
              <Icon name="arrow-right" />
            </a>
          </div>
        </div>

        <div className="footer-grid">
          <div className="footer-col" data-reveal="up">
            <h2 className="label footer-label">{footer.contactLabel}</h2>
            <a className="footer-link" href={waHref(whatsapp.generic)} data-wa={whatsapp.named} target="_blank" rel="noopener">
              <Icon name="whatsapp" />
              {site.whatsappDisplay}
            </a>
            <a className="footer-link" href={`tel:+${site.whatsapp}`}>
              <Icon name="phone" />
              {footer.phoneLabel}
            </a>
            <a className="footer-link" href={`mailto:${site.email}`}>
              <Icon name="envelope" />
              {site.email}
            </a>
          </div>
          {site.addressStreet && (
            <div className="footer-col" data-reveal="up">
              <h2 className="label footer-label">{footer.addressLabel}</h2>
              <p>
                {site.addressStreet}
                <br />
                {site.addressCity}
              </p>
              <p className="footer-note">{footer.addressNote}</p>
            </div>
          )}
          <div className="footer-col" data-reveal="up">
            <h2 className="label footer-label">{footer.detailsLabel}</h2>
            <p>
              {site.legalName}
              <br />
              {footer.kvkLabel} {footer.kvk}
              {hasBtw && (
                <>
                  <br />
                  {footer.btwLabel} {footer.btw}
                </>
              )}
            </p>
            <p className="footer-legal">
              <a className="text-link" href={url(altPath('/privacy', locale))}>
                {footer.privacyLink}
              </a>
              <a className="text-link" href={url(altPath('/voorwaarden', locale))}>
                {footer.termsLink}
              </a>
            </p>
          </div>
          <div className="footer-col footer-end" data-reveal="up">
            <Logo />
            <LangSwitch />
          </div>
        </div>

        <div className="footer-bottom">
          <p>{footer.rights}</p>
          <p>{footer.credits}</p>
        </div>
      </div>
    </footer>
  );
}
