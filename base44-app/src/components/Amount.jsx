/**
 * Een bedrag dat als een teller binnenrolt zodra het in beeld komt. Zonder
 * beweging staat het er gewoon. Elke kolom is precies zo breed als zijn
 * eigen cijfer, dus de eindstand is gelijk aan gewone tekst.
 */
import { cx } from '@/lib/cx';
import './Amount.css';

export default function Amount({ value, className }) {
  const digits = String(value).split('').map(Number);
  return (
    <span className={cx('amount', className)} data-reveal="price" aria-hidden="true">
      <span className="amount-cur">€</span>
      {digits.map((digit, i) => {
        /* Elke volgende kolom draait een stukje verder door. */
        const steps = 5 + i * 3;
        const reel = Array.from({ length: steps + 1 }, (_, k) => (digit - steps + k + 100) % 10);
        return (
          <span className="amount-col" key={i}>
            <span className="amount-digit">{digit}</span>
            <span className="amount-reel" style={{ '--steps': steps, '--i': i }}>
              {reel.map((n, k) => (
                <span key={k}>{n}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
