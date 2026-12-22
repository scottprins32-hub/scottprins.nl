/**
 * De hero: de zin waar de hele site om draait, en eronder het bewijs. De
 * schuif veegt bij het laden één keer van de oude naar de nieuwe site.
 */
import { useT } from '@/lib/locale';
import Icon from './Icon';
import Words from './Words';
import Upgrade from './upgrade/Upgrade';
import './Hero.css';

export default function Hero() {
  const { hero } = useT();
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="wrap">
        <p className="label hero-label" data-reveal="up">
          {hero.label}
        </p>
        <h1 id="hero-title" className="display hero-title" data-reveal="title" data-punt="">
          <Words text={hero.titleStart} accent={hero.titleAccent} end={hero.titleEnd} />
        </h1>
        <div className="hero-side">
          <p className="lead hero-lead" data-reveal="up">
            {hero.lead}
          </p>
          <div className="hero-ctas" data-reveal="up">
            <a className="btn btn-main" href="#bestellen">
              {hero.cta}
              <Icon name="arrow-right" />
            </a>
            <a className="hero-why text-link" href="#waarom">
              {hero.ctaWhy}
            </a>
          </div>
        </div>
        <div className="hero-device" data-reveal="up">
          <Upgrade id="upgrade" />
        </div>
      </div>
    </section>
  );
}
