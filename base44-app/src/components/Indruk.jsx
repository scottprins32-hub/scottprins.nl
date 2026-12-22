/** Vijftig milliseconden: waarom een eerste indruk telt. Eén donker vlak. */
import { useT } from '@/lib/locale';
import Words from './Words';
import './Indruk.css';

export default function Indruk() {
  const { indruk: v } = useT();
  const words = v.punch.split(' ');
  return (
    <section className="indruk on-ink section-pad" data-reveal="wipe" aria-labelledby="indruk-title">
      <div className="wrap indruk-grid">
        <h2 id="indruk-title" className="display indruk-title" data-reveal="title">
          <Words text={v.title} />
        </h2>
        <div className="indruk-body">
          {v.body.map((paragraph) => (
            <p className="lead" data-reveal="up" key={paragraph}>
              {paragraph}
            </p>
          ))}
          <p className="indruk-punch" data-reveal="up">
            {words.map((w, i) => (
              <span className="lit" style={{ '--i': i / words.length }} key={i}>
                {w}{' '}
              </span>
            ))}
          </p>
          <p className="indruk-source" data-reveal="up">
            <a className="text-link" href={v.sourceHref} target="_blank" rel="noopener">
              {v.source}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
