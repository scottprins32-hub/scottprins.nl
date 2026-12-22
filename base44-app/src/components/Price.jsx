/**
 * De prijs. Eén bedrag, groot, en ernaast wat erin zit. Op een breed scherm
 * blijft het bedrag staan terwijl de lijst voorbij schuift. Daaronder de
 * vergelijking en waarom het zo weinig kost.
 */
import { offer } from '@/data/offer';
import { eur } from '@/lib/format';
import { cx } from '@/lib/cx';
import { useLocale, useT } from '@/lib/locale';
import Amount from './Amount';
import Icon from './Icon';
import './Price.css';

export default function Price() {
  const locale = useLocale();
  const t = useT();
  const p = t.price;
  return (
    <section className="price section-pad" id="prijs" aria-labelledby="price-title">
      <div className="wrap price-grid">
        <div className="price-head">
          <p className="label price-label" data-reveal="up">
            {p.label}
          </p>
          <h2 id="price-title" className="price-question" data-reveal="up">
            {p.question}
          </h2>
          <p className="price-amount">
            <span className="sr-only">
              {eur(offer.price, locale)} {t.order.slip.exVat}
            </span>
            <Amount value={offer.price} />
          </p>
          <p className="label price-vat" aria-hidden="true">
            {t.order.slip.exVat}
          </p>
          <p className="price-once" data-reveal="up">
            {p.once}
          </p>
          <div data-reveal="up">
            <a className="btn btn-main" href="#bestellen">
              {p.cta}
              <Icon name="arrow-right" />
            </a>
          </div>
          <p className="price-terms" data-reveal="up">
            {p.terms}
          </p>
        </div>

        <div>
          <h3 className="price-subtitle" data-reveal="up">
            {p.includedTitle}
          </h3>
          <ul className="price-included">
            {p.included.map((item) => (
              <li data-reveal="up" key={item.term}>
                <span className="bullet" aria-hidden="true" />
                <span>
                  <strong>{item.term}</strong>
                  <span className="price-text">{item.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

      </div>

      {/* Een eigen rij: het plakkende bedrag kan nooit verder dan de zijne. */}
      <div className="wrap price-grid price-more">
        <div>
          <h3 className="label price-sub" data-reveal="up">
            {p.compareLabel}
          </h3>
          <ul className="price-compare">
            {p.compare.map((row) => (
              <li className={cx('price-row', { 'is-mine': row.mine })} data-reveal="up" key={row.who}>
                <span className="price-who">{row.who}</span>
                <span>{row.what}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="price-why" id="waarom">
          <h3 className="price-subtitle" data-reveal="up">
            {p.whyTitle}
          </h3>
          {p.why.map((paragraph) => (
            <p data-reveal="up" key={paragraph}>
              {paragraph}
            </p>
          ))}
          <p className="price-care" data-reveal="up">
            {p.care}
          </p>
        </div>
      </div>
    </section>
  );
}
