/**
 * Over Scott. Echte foto, echte cijfers (die Scott zelf onderschrijft) en
 * een site waar je zelf doorheen kunt klikken. Geen verzonnen klanten. Bij
 * modernpitching.nl staan echte schermafbeeldingen van de live site.
 */
import { waHref } from '@/lib/whatsapp';
import { useT } from '@/lib/locale';
import Icon from './Icon';
import Img from './Img';
import Words from './Words';
import './About.css';

/** Schermafbeelding per site uit de lijst; sites zonder blijven tekst. */
const shots = { 'modernpitching.nl': 'modernpitching-desktop' };

export default function About() {
  const { about, whatsapp } = useT();
  return (
    <section className="about section-pad" aria-labelledby="about-title">
      <div className="wrap about-grid">
        <figure className="about-photo" data-reveal="curtain">
          <Img className="drift" name="scott" alt={about.photoAlt} sizes="(min-width: 1024px) 27rem, 90vw" />
        </figure>
        <div>
          <p className="label about-label" data-reveal="up">
            {about.label}
          </p>
          <h2 id="about-title" className="display about-title" data-reveal="title">
            <Words text={about.title} />
          </h2>
          {about.paragraphs.map((paragraph) => (
            <p className="lead about-text" data-reveal="up" key={paragraph}>
              {paragraph}
            </p>
          ))}

          <dl className="about-stats">
            {about.stats.map((stat) => (
              <div data-reveal="up" key={stat.value}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>

          <h3 className="label about-proof-label" data-reveal="up">
            {about.proofLabel}
          </h3>
          <ul className="about-proof">
            {about.proof.map((item) => {
              const external = item.href.startsWith('http');
              const shot = shots[item.name];
              return (
                <li key={item.name}>
                  <a href={item.href} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>
                    {shot && (
                      <span className="about-shot" data-reveal="curtain" aria-hidden="true">
                        <Img name={shot} alt="" sizes="(min-width: 1024px) 32rem, 90vw" />
                      </span>
                    )}
                    <span className="about-proof-name" data-reveal="up">
                      {item.name}
                      <Icon name={external ? 'arrow-up-right' : 'arrow-right'} />
                      {external && <span className="sr-only">({about.newTab})</span>}
                    </span>
                    <span className="about-proof-text" data-reveal="up">
                      {item.text}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div data-reveal="up">
            <a className="btn btn-line" href={waHref(whatsapp.generic)} data-wa={whatsapp.named} target="_blank" rel="noopener">
              <Icon name="whatsapp" />
              {about.whatsapp}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
