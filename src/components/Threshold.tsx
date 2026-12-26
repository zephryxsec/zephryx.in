'use client';

import { useState } from 'react';

/** An alert threshold you can move over a made-up day of events. The page says it is simulated. */
export default function Threshold({ quiet, attacks }: { quiet: number[]; attacks: number[] }) {
  const [at, setAt] = useState(33);
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  const caught = sum(attacks.slice(at));
  const total = sum(attacks);
  const top = Math.sqrt(Math.max(...quiet));
  const height = (n: number, scale: number) => `${n ? Math.max(1.6, (Math.sqrt(n) / top) * 82 * scale).toFixed(2) : 0}%`;

  return (
    <>
      <div className="sg-hist" aria-hidden="true">
        {quiet.map((n, i) => (
          <i key={i} className={i >= at ? 'is-hot' : undefined}>
            <s style={{ height: height(attacks[i], 0.75) }} />
            <u style={{ height: height(n, 1) }} />
          </i>
        ))}
      </div>
      <div className="sg-js">
        <input
          id="threshold"
          type="range"
          min="0"
          max={quiet.length - 1}
          value={at}
          aria-label="Alert threshold"
          aria-valuetext={`${caught} of ${total} attacks caught, ${sum(quiet.slice(at))} false alarms`}
          onChange={(e) => setAt(Number(e.target.value))}
        />
        <p className="sg-ends" aria-hidden="true">
          <span>Alert on almost everything</span>
          <span>Alert on almost nothing</span>
        </p>
      </div>
      <dl className="sg-num">
        <div>
          <dt>attacks caught, of {total}</dt>
          <dd>{caught}</dd>
        </div>
        <div>
          <dt>attacks missed</dt>
          <dd>{total - caught}</dd>
        </div>
        <div>
          <dt>false alarms to read</dt>
          <dd>{sum(quiet.slice(at)).toLocaleString('en-IN')}</dd>
        </div>
      </dl>
    </>
  );
}
