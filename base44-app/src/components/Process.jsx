/** Werkwijze: vijf stappen. De punt loopt de lijn af, dag voor dag. */
import { useT } from '@/lib/locale';
import Words from './Words';
import './Process.css';

export default function Process() {
  const { process } = useT();
  return (
    <section className="process section-pad" id="werkwijze" aria-labelledby="process-title">
      <div className="wrap">
        <p className="label process-label" data-reveal="up">
          {process.label}
        </p>
        <h2 id="process-title" className="display process-title" data-reveal="title">
          <Words text={process.title} />
        </h2>
        <ol className="process-steps">
          {process.steps.map((step, i) => (
            <li className="process-step" data-reveal="step" style={{ '--n': i }} key={step.title}>
              <span className="ln" aria-hidden="true" />
              <p className="process-when">{step.when}</p>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="process-note" data-reveal="up">
          {process.note}
        </p>
      </div>
    </section>
  );
}
