/**
 * De schuif: links een verouderde site, rechts dezelfde zaak met een nieuwe.
 * Geen schermafbeeldingen maar echte, getekende pagina's, dus de naam die je
 * typt staat er meteen op. Slepen met muis of duim, of met de pijltjes.
 *
 * De bezoeker kiest een branche en typt de naam van de eigen zaak: dan is
 * het niet meer een voorbeeld, maar zijn of haar site. Die keuze gaat via
 * scripts/state.ts mee naar de bestelbon.
 */
import { useEffect, useRef } from 'react';
import { TRADE_IDS, SAMPLE_NAMES, DEFAULT_TRADE, MAX_NAME, toDomain } from '@/data/trade-ids';
import { url } from '@/lib/url';
import { useLocale, useT } from '@/lib/locale';
import { initCompare } from '@/scripts/compare';
import Icon from '../Icon';
import SiteBefore from './SiteBefore';
import SiteAfter from './SiteAfter';
import '@/styles/sites.css';
import './Upgrade.css';

export default function Upgrade({ trade, id = 'upgrade' }) {
  const start = trade ?? DEFAULT_TRADE;
  const locale = useLocale();
  const t = useT();
  const d = t.device;
  const exampleBase = url(locale === 'en' ? '/en/voorbeeld/' : '/voorbeeld/');
  const name = SAMPLE_NAMES[start];
  const ref = useRef(null);

  useEffect(() => {
    initCompare(ref.current);
  }, []);

  return (
    <div
      ref={ref}
      className="device"
      id={id}
      role="region"
      aria-label={d.regionLabel}
      data-trade={start}
      data-preset={trade}
      data-example-base={exampleBase}
    >
      <div className="device-controls">
        <div className="device-tabs" role="tablist" aria-label={d.tablistLabel}>
          {TRADE_IDS.map((tid) => (
            <button
              key={tid}
              type="button"
              role="tab"
              className="device-tab"
              id={`${id}-tab-${tid}`}
              aria-selected={tid === start ? 'true' : 'false'}
              aria-controls={`${id}-stage`}
              tabIndex={tid === start ? 0 : -1}
              data-tab={tid}
            >
              {t.trades[tid].tab}
            </button>
          ))}
        </div>
        <label className="device-name">
          <span className="device-name-label">{d.nameLabel}</span>
          <input
            type="text"
            data-name-input=""
            maxLength={MAX_NAME}
            placeholder={d.namePlaceholder}
            autoComplete="organization"
            autoCapitalize="words"
            spellCheck={false}
            enterKeyHint="done"
          />
        </label>
      </div>

      <div className="stage-tilt">
        <div
          className="stage"
          data-reveal="compare"
          id={`${id}-stage`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${start}`}
          data-stage=""
        >
          <div className="layer layer-before" data-layer="before" aria-hidden="true" inert="">
            <div className="vp">
              {TRADE_IDS.map((tid) => (
                <div className="site" data-site={tid} hidden={tid !== start} key={tid}>
                  <SiteBefore trade={tid} name={SAMPLE_NAMES[tid]} eager={tid === start} />
                </div>
              ))}
            </div>
          </div>
          <div className="layer layer-after" data-layer="after" aria-hidden="true" inert="">
            <div className="vp">
              {TRADE_IDS.map((tid) => (
                <div className="site" data-site={tid} hidden={tid !== start} key={tid}>
                  <SiteAfter trade={tid} name={SAMPLE_NAMES[tid]} eager={tid === start} />
                </div>
              ))}
            </div>
          </div>
          <input
            className="stage-range"
            type="range"
            min="0"
            max="100"
            step="1"
            defaultValue="52"
            aria-label={d.sliderLabel}
            data-value={d.sliderValue}
            data-range=""
          />
          <div className="stage-bar" aria-hidden="true">
            <span className="stage-line" />
            <span className="stage-ring" />
            <span className="stage-handle">
              <Icon name="arrows-horizontal" />
            </span>
          </div>
        </div>
      </div>

      <div className="device-foot">
        <p className="device-caption">{d.caption}</p>
        <a className="text-link device-open" href={`${exampleBase}${start}/`} data-open="">
          {d.openFull}
          <span className="sr-only" data-domain="">
            {toDomain(name)}
          </span>
        </a>
      </div>
    </div>
  );
}
