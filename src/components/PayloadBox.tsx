'use client';

import { useState } from 'react';
import { accessLogLine, matchPayload, SAMPLE_PAYLOADS, type PayloadRule } from '@/lib/payloadRules';
import { record } from '@/lib/visitorLog';

/**
 * "Try a payload." The input is matched against PAYLOAD_RULES in this tab and
 * rendered as text. It is never submitted anywhere: the field has no `name`, so
 * even a submit that beats hydration carries nothing.
 */
export default function PayloadBox() {
  const [value, setValue] = useState('');
  const [result, setResult] = useState<{ input: string; rule?: PayloadRule } | null>(null);

  const fire = (input: string) => {
    if (!input.trim()) return;
    const rule = matchPayload(input);
    if (rule) {
      record(
        'high',
        `${rule.name} attempt`,
        { event: 'input.payload', value: input, rule: rule.name },
        'T1190',
      );
    } else {
      record('low', 'Input matched no rule', { event: 'input.unmatched', value: input });
    }
    setResult({ input, rule });
  };

  return (
    <div className="lg-payload lg-js">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          fire(value);
        }}
      >
        <label htmlFor="payload" className="sr-only">
          Payload
        </label>
        <input
          id="payload"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={200}
          placeholder="Try a payload. See if I notice."
        />
        <button type="submit">Send</button>
      </form>

      <ul className="lg-samples" aria-label="Sample payloads">
        {SAMPLE_PAYLOADS.map((s) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => {
                setValue(s);
                fire(s);
              }}
            >
              {s}
            </button>
          </li>
        ))}
      </ul>

      <div role="status">
        {result?.rule ? (
          <div className="lg-hit">
            <p className="lg-hit__title">{result.rule.name}. Caught.</p>
            <dl>
              <dt>Rule</dt>
              <dd>
                <code>{String(result.rule.pattern)}</code>
              </dd>
              <dt>In a server log</dt>
              <dd>
                <code>{accessLogLine(result.input)}</code>
              </dd>
              <dt>Real fix</dt>
              <dd>{result.rule.fix}</dd>
            </dl>
          </div>
        ) : result ? (
          <div className="lg-hit lg-hit--quiet">
            <p className="lg-hit__title">Nothing fired.</p>
            <p>
              Either that&apos;s harmless or you walked past my regex. If it&apos;s the second one, tell me how.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
