/**
 * Het woordmerk: 'Scott Prins' in Besley, met een indigo punt. Vaste prijs,
 * punt. De paden komen uit scripts/make-logo.py. De letters volgen de
 * tekstkleur van de omgeving, de punt de accentkleur (.dot in global.css).
 */
import { cx } from '@/lib/cx';
import { WORDMARK } from './logo-paths';
import './Logo.css';

export default function Logo({ className = '' }) {
  return (
    <svg className={cx('logo', className)} viewBox={WORDMARK.viewBox} role="img" aria-label="Scott Prins">
      <path d={WORDMARK.d} fill="currentColor" />
      <circle className="logo-dot" cx={WORDMARK.cx} cy={WORDMARK.cy} r={WORDMARK.r} />
    </svg>
  );
}
