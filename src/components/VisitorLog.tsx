'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { techniqueName } from '@/lib/attack';
import {
  clock,
  elapsed,
  enterSection,
  eventJson,
  getLog,
  getServerLog,
  plural,
  record,
  subscribeLog,
} from '@/lib/visitorLog';

/** Rows kept in the DOM. The counters and the report still use every event. */
const MAX_ROWS = 90;
const HOVER_MS = 350;
const RATE_SECONDS = 60;

/** Set when a visitor leaves by client-side navigation, so coming back is an event too. */
let leftFor: string | null = null;
/** Sections already logged. Once per visit is news, twice is noise. */
const seen = new Set<string>();

/** A short, human name for a link: `data-log` where the markup sets one, else its text. */
function linkName(a: HTMLAnchorElement): string {
  return a.dataset.log ?? (a.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
}

/**
 * The event rail on the home page, and the listeners that feed it.
 *
 * Everything the page notices goes through `record()`. Sections opt in with
 * `data-section`, links are watched by delegation, and a link can carry
 * `data-technique` when opening it really is that ATT&CK technique.
 */
export default function VisitorLog() {
  const log = useSyncExternalStore(subscribeLog, getLog, getServerLog);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [time, setTime] = useState('00:00');
  const chart = useRef<HTMLCanvasElement>(null);

  /* ---- what the page notices ---- */
  useEffect(() => {
    const abort = new AbortController();
    const on = { signal: abort.signal };

    if (getLog().events.length === 0) {
      record(
        'info',
        'Session opened',
        {
          event: 'session.start',
          viewport: `${window.innerWidth}x${window.innerHeight}`,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          language: navigator.language,
          referrer: document.referrer ? 'present' : 'none',
        },
        'T1594',
      );
    } else if (leftFor) {
      record('info', `Back from ${leftFor}`, { event: 'page.return', from: leftFor });
    }
    leftFor = null;

    /* sections: whichever one crosses the middle of the screen is being read */
    const sections = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          const name = el.dataset.section ?? '';
          enterSection(name);
          if (name === 'home' || seen.has(name)) continue;
          seen.add(name);
          record(
            el.dataset.technique ? 'low' : 'info',
            `Reading: ${name}`,
            { event: 'section.view', section: name },
            el.dataset.technique,
          );
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    document.querySelectorAll('[data-section]').forEach((el) => sections.observe(el));

    /* links: a pause on one is interest, a click is a decision */
    const hovered = new WeakSet<Element>();
    let hoverTimer = 0;
    document.addEventListener(
      'pointerover',
      (e) => {
        window.clearTimeout(hoverTimer);
        const a = (e.target as Element).closest?.('a');
        if (e.pointerType !== 'mouse' || !a || hovered.has(a)) return;
        hoverTimer = window.setTimeout(() => {
          hovered.add(a);
          const target = linkName(a);
          record('info', `Hovering over ${target}`, { event: 'pointer.dwell', target, ms: HOVER_MS });
        }, HOVER_MS);
      },
      on,
    );
    document.addEventListener(
      'click',
      (e) => {
        const a = (e.target as Element).closest?.('a');
        if (!a?.href || a.hash) return;
        window.clearTimeout(hoverTimer);
        const url = new URL(a.href);
        const external = url.host !== window.location.host;
        const to = external ? url.host : url.pathname;
        if (!external && url.pathname === window.location.pathname) return;
        if (!external) leftFor = to;
        record('low', `Opened ${to}`, { event: 'link.open', to }, a.dataset.technique);
      },
      // Capture: Next's Link handles the click and can navigate before it bubbles up here.
      { ...on, capture: true },
    );

    let lastY = window.scrollY;
    let lastAt = Date.now();
    let lastFast = 0;
    // The browser restores the scroll position on the way back. That isn't the visitor.
    const settled = Date.now() + 1000;
    window.addEventListener(
      'scroll',
      () => {
        const now = Date.now();
        const gap = now - lastAt;
        if (gap <= 400) return;
        const speed = Math.abs(window.scrollY - lastY) / gap;
        if (speed > 5 && now > settled && now - lastFast > 15_000) {
          lastFast = now;
          record('low', 'Scrolling faster than anyone reads', {
            event: 'scroll.fast',
            px_per_s: Math.round(speed * 1000),
          });
        }
        lastY = window.scrollY;
        lastAt = now;
      },
      { ...on, passive: true },
    );

    document.addEventListener(
      'visibilitychange',
      () =>
        record('info', document.hidden ? 'You switched tabs' : 'You came back', {
          event: document.hidden ? 'tab.hidden' : 'tab.visible',
        }),
      on,
    );
    document.addEventListener(
      'copy',
      () => {
        const length = String(window.getSelection()).length;
        if (length) record('low', `Copied ${plural(length, 'character')}`, { event: 'clipboard.copy', length });
      },
      on,
    );
    document.addEventListener(
      'contextmenu',
      () => record('low', 'Right-click menu opened', { event: 'contextmenu' }),
      on,
    );
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape') setOpen(false);
        // Browser autofill fires a bare keydown with no code at all.
        if (!e.code) return;
        // e.code, not e.key: Option+I on a Mac types a different character.
        const key = e.code.replace('Key', '');
        const devtools =
          e.key === 'F12' ||
          (e.ctrlKey && e.shiftKey && 'IJCK'.includes(key)) ||
          (e.metaKey && e.altKey && 'IJCU'.includes(key)) ||
          (e.ctrlKey && key === 'U');
        if (devtools && !e.repeat) {
          record('med', 'Opening the source. Good instinct.', { event: 'devtools.shortcut', key: e.code }, 'T1594');
        }
      },
      on,
    );

    return () => {
      abort.abort();
      sections.disconnect();
      window.clearTimeout(hoverTimer);
      enterSection(null);
    };
  }, [pathname]);

  /* ---- the clock, and one bar per second for the last minute ---- */
  useEffect(() => {
    const draw = () => {
      const { startedAt, events } = getLog();
      setTime(elapsed(startedAt));

      const canvas = chart.current;
      const ctx = canvas?.getContext('2d');
      const w = canvas?.clientWidth ?? 0;
      const h = canvas?.clientHeight ?? 0;
      if (!canvas || !ctx || !w) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.scale(dpr, dpr);
      const css = getComputedStyle(canvas);
      const bar = w / RATE_SECONDS;
      const now = Date.now();
      for (let i = 0; i < RATE_SECONDS; i++) {
        const age = RATE_SECONDS - 1 - i;
        const hits = events.filter((e) => Math.floor((now - e.at) / 1000) === age);
        const alert = hits.some((e) => e.severity === 'med' || e.severity === 'high');
        const height = hits.length ? Math.min(h - 4, 12 + hits.length * 13) : 2;
        ctx.fillStyle = css.getPropertyValue(
          alert ? '--color-red-blood' : hits.length ? '--color-ink-dim' : '--color-line',
        );
        ctx.fillRect(i * bar + 1, h - height, bar - 2, height);
      }
    };
    draw();
    const id = window.setInterval(draw, 1000);
    const unsubscribe = subscribeLog(draw);
    return () => {
      window.clearInterval(id);
      unsubscribe();
    };
  }, []);

  const rows = log.events.slice(-MAX_ROWS).reverse();

  return (
    <section className={`lg-soc lg-js ${open ? 'is-open' : ''}`} aria-label="Live event log">
      {/* Phones: the rail is a sheet, and this bar is the part that stays visible. */}
      <button
        type="button"
        className="lg-soc__toggle"
        aria-expanded={open}
        aria-controls="visitor-log"
        onClick={() => setOpen((v) => !v)}
      >
        <span>{rows[0]?.message ?? 'Watching'}</span>
        <b>{plural(log.alerts, 'alert')}</b>
      </button>

      <div className="lg-soc__body" id="visitor-log">
        <header>
          <h2>
            What I can see <span>{time}</span>
          </h2>
          <canvas ref={chart} aria-hidden="true" />
          <dl className="lg-counts">
            <div>
              <dd>{log.events.length}</dd>
              <dt>{log.events.length === 1 ? 'event' : 'events'}</dt>
            </div>
            <div className="lg-counts__alerts">
              <dd>{log.alerts}</dd>
              <dt>{log.alerts === 1 ? 'alert' : 'alerts'}</dt>
            </div>
            <div>
              <dd>{log.techniques.length}</dd>
              <dt>{log.techniques.length === 1 ? 'technique' : 'techniques'}</dt>
            </div>
          </dl>
        </header>

        <ol className="lg-rows">
          {rows.map((e) => (
            <li key={e.id} data-severity={e.severity}>
              <details>
                <summary>
                  <time>{clock(e.at)}</time>
                  <span>
                    {e.message}
                    {e.technique ? (
                      <small>
                        {e.technique} {techniqueName(e.technique)}
                      </small>
                    ) : null}
                  </span>
                </summary>
                <pre>{eventJson(e)}</pre>
              </details>
            </li>
          ))}
        </ol>

        <p className="lg-soc__note">Runs in this tab. Nothing is sent or stored.</p>
      </div>
    </section>
  );
}
