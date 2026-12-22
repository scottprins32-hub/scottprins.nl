/**
 * Een kop, woord voor woord: elk woord zit in een eigen masker en komt
 * omhoog als de kop in beeld komt (data-reveal="title", zie global.css).
 * Eindigt de kop op een punt, dan is die indigo: het logo in het klein.
 *
 * `accent` komt cursief achter `text`; `end` weer recht daarachter. Voor een
 * schermlezer is het gewoon één zin.
 */
import { Fragment } from 'react';

const split = (text) => (text ?? '').split(/\s+/).filter(Boolean);

export default function Words({ text, accent, end }) {
  const words = [
    ...split(text).map((w) => ({ w })),
    ...split(accent).map((w) => ({ w, em: true })),
    ...split(end).map((w) => ({ w })),
  ];
  /* Een los leesteken ('.') hoort bij het woord ervoor. */
  if (words.length > 1 && words.at(-1).w === '.') {
    words.pop();
    words.at(-1).w += '.';
  }
  const last = words.length - 1;
  return words.map(({ w, em }, i) => {
    const stop = i === last && w.endsWith('.');
    const Tag = em ? 'em' : 'span';
    const word = (
      <span className="hw">
        <Tag className="hw-in" style={{ '--i': i }}>
          {stop ? w.slice(0, -1) : w}
        </Tag>
      </span>
    );
    return (
      <Fragment key={i}>
        {stop ? (
          <span className="hw-last">
            {word}
            <span className="dot" style={{ '--i': i }}>
              .
            </span>
          </span>
        ) : (
          word
        )}
        {i < last && ' '}
      </Fragment>
    );
  });
}
