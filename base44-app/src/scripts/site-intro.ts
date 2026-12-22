/**
 * De intro van een nieuwe voorbeeldsite: woorden van de kop komen omhoog,
 * de foto zakt van iets te dichtbij op zijn plek, de rest volgt. Bij het
 * wisselen van branche en op /voorbeeld/.
 */
import { reducedMotion } from './motion';

const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

export function siteIntro(site: HTMLElement): void {
  if (reducedMotion() || !site.animate) return;
  const play = (selector: string, from: Keyframe, duration: number, start: number, step = 0) => {
    site.querySelectorAll<HTMLElement>(selector).forEach((el, i) => {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate([from, {}], { duration, delay: start + i * step, easing: EASE, fill: 'backwards' });
    });
  };
  play('.new-title .w', { transform: 'translateY(60%)', opacity: 0 }, 1050, 50, 45);
  play('[data-a="eyebrow"], [data-a="sub"], [data-a="ctas"]', { transform: 'translateY(26px)', opacity: 0 }, 900, 180, 70);
  play('[data-a="media"] img', { transform: 'scale(1.2)' }, 1700, 0);
  play('[data-a="facts"] li', { transform: 'translateY(18px)', opacity: 0 }, 800, 400, 70);
}
