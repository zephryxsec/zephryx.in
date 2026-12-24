import { techniqueName } from './attack';

/**
 * What the home page has noticed about the current visit.
 *
 * Everything here lives in memory in the visitor's own tab. There is no
 * request, no cookie and no storage, and the page says so in as many words, so
 * keep it that way: anything that sends or persists an event makes that
 * sentence a lie. A reload starts a new session. Client-side navigation keeps
 * the module alive, so the log survives a trip to /whoami/ and back.
 */
export type Severity = 'info' | 'low' | 'med' | 'high';

export type LogEvent = {
  id: number;
  at: number;
  severity: Severity;
  message: string;
  /** ATT&CK technique id. */
  technique?: string;
  /** Extra fields shown when the row is opened. */
  detail: Record<string, string | number>;
};

export type LogState = {
  startedAt: number;
  events: readonly LogEvent[];
  /** Events of severity med or high. */
  alerts: number;
  techniques: readonly string[];
};

const EMPTY: LogState = { startedAt: 0, events: [], alerts: 0, techniques: [] };

let state: LogState = EMPTY;
const listeners = new Set<() => void>();

export const getLog = (): LogState => state;
/** Prerendered HTML has seen nobody, so it shows zeros. */
export const getServerLog = (): LogState => EMPTY;

export function subscribeLog(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function record(
  severity: Severity,
  message: string,
  detail: LogEvent['detail'],
  technique?: string,
): void {
  const event: LogEvent = {
    id: state.events.length + 1,
    at: Date.now(),
    severity,
    message,
    technique,
    detail,
  };
  state = {
    startedAt: state.startedAt || event.at,
    events: [...state.events, event],
    alerts: state.alerts + (severity === 'med' || severity === 'high' ? 1 : 0),
    techniques:
      technique && !state.techniques.includes(technique)
        ? [...state.techniques, technique]
        : state.techniques,
  };
  listeners.forEach((fn) => fn());
}

/* ---------------------------------------------------------------- dwell */

const dwell = new Map<string, number>();
let section: string | null = null;
let sectionSince = 0;

/** Move the clock to `next`, crediting the time so far to the section being left. */
export function enterSection(next: string | null): void {
  const now = Date.now();
  if (section) dwell.set(section, (dwell.get(section) ?? 0) + now - sectionSince);
  section = next;
  sectionSince = now;
}

/* --------------------------------------------------------------- output */

const pad = (n: number) => String(n).padStart(2, '0');

export function clock(at: number): string {
  const d = new Date(at);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function elapsed(startedAt: number): string {
  const s = startedAt ? Math.floor((Date.now() - startedAt) / 1000) : 0;
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** The raw record behind a row, as the visitor sees it when they open one. */
export function eventJson(e: LogEvent): string {
  return JSON.stringify(
    {
      ts: new Date(e.at).toISOString(),
      severity: e.severity,
      ...e.detail,
      ...(e.technique ? { attack: e.technique, technique: techniqueName(e.technique) } : {}),
    },
    null,
    1,
  );
}

/** The visitor's report. Browser only: it reads the clock, screen and time zone. */
export function reportText(): string {
  enterSection(section);
  const { startedAt, events, alerts, techniques } = state;
  const read = [...dwell]
    .filter(([, ms]) => ms > 1500)
    .sort((a, b) => b[1] - a[1])
    .map(([name, ms]) => `${name} ${Math.round(ms / 1000)}s`);
  const tried = new Map<string, number>();
  for (const e of events) {
    if (e.detail.event !== 'input.payload') continue;
    const rule = String(e.detail.rule);
    tried.set(rule, (tried.get(rule) ?? 0) + 1);
  }
  const payloads = [...tried].map(([rule, n]) => (n > 1 ? `${rule} x${n}` : rule));

  return [
    'Subject    one visitor, name unknown',
    `Window     ${clock(startedAt || Date.now())} to ${clock(Date.now())} (${elapsed(startedAt)})`,
    `Screen     ${window.innerWidth} x ${window.innerHeight}, ${Intl.DateTimeFormat().resolvedOptions().timeZone}`,
    `Activity   ${plural(events.length, 'event')}, ${plural(alerts, 'alert')}`,
    `Read       ${read.join(', ') || 'nothing for long'}`,
    `Payloads   ${payloads.join(', ') || 'none, which is polite'}`,
    `Techniques ${techniques.join(', ') || 'none'}`,
    '',
    `Verdict    ${
      payloads.length
        ? 'Curious, and willing to poke at things. We should talk.'
        : 'Reconnaissance only. No action needed, you are welcome here.'
    }`,
  ].join('\n');
}
