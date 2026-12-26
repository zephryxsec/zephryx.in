'use client';

import { useEffect, useRef, useState } from 'react';
import CopyValue from '@/components/CopyValue';

/**
 * What your own browser hands every site, read live in the browser and sent
 * nowhere. This is the honest version of a "we tracked you" card: it shows the
 * visitor what they expose, then says plainly that none of it left the machine
 * and that the one thing missing — the IP — is missing because it needs a
 * server this page never calls.
 *
 * Rendered only after mount (like CopyValue): without JavaScript there is
 * nothing to read, so a visible-but-empty table would be a lie. The server
 * renders the static fallback below instead.
 *
 * Byte offsets are counted from the values themselves, the same rule the home
 * page holds to — never typed.
 */

type Row = { key: string; value: string; tone?: 'ink' | 'signal' | 'warn' };

const byteLen = (s: string) => new TextEncoder().encode(s).length;

/** A small, honest UA read: name what we can, say "unknown" when we cannot. */
function readBrowser(): { browser: string; engine: string; system: string } {
  const ua = navigator.userAgent || '';
  // High-entropy-free hints where the browser offers them.
  const uaData = (navigator as unknown as { userAgentData?: { brands?: { brand: string; version: string }[]; platform?: string } }).userAgentData;

  let browser = 'unknown';
  let engine = 'unknown';
  if (/Firefox\/(\d+)/.test(ua)) {
    browser = `Firefox ${RegExp.$1}`;
    engine = 'Gecko';
  } else if (/Edg\/(\d+)/.test(ua)) {
    browser = `Edge ${RegExp.$1}`;
    engine = 'Blink';
  } else if (/OPR\/(\d+)/.test(ua)) {
    browser = `Opera ${RegExp.$1}`;
    engine = 'Blink';
  } else if (/Chrome\/(\d+)/.test(ua) && !/Chromium/.test(ua)) {
    browser = `Chrome ${RegExp.$1}`;
    engine = 'Blink';
  } else if (/Version\/(\d+).*Safari/.test(ua)) {
    browser = `Safari ${RegExp.$1}`;
    engine = 'WebKit';
  } else if (/Chromium\/(\d+)/.test(ua)) {
    browser = `Chromium ${RegExp.$1}`;
    engine = 'Blink';
  }

  let system = uaData?.platform || 'unknown';
  if (system === 'unknown' || !uaData?.platform) {
    if (/Windows NT 10/.test(ua)) system = 'Windows 10/11';
    else if (/Windows/.test(ua)) system = 'Windows';
    else if (/Android/.test(ua)) system = 'Android';
    else if (/iPhone|iPad|iPod/.test(ua)) system = 'iOS';
    else if (/Mac OS X/.test(ua)) system = 'macOS';
    else if (/Linux/.test(ua)) system = 'Linux';
  }
  if (/x86_64|Win64|WOW64/.test(ua)) system += ' · x86_64';
  else if (/aarch64|arm64/.test(ua)) system += ' · arm64';

  return { browser, engine, system };
}

function pad(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

export default function TraceReadout() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [onPage, setOnPage] = useState('00:00');
  const [plain, setPlain] = useState('');
  const started = useRef(0);

  useEffect(() => {
    started.current = Date.now();
    const { browser, engine, system } = readBrowser();

    const dpr = window.devicePixelRatio || 1;
    const screenStr = `${screen.width}×${screen.height} @${Number.isInteger(dpr) ? dpr : dpr.toFixed(2)}x · ${screen.colorDepth}-bit`;

    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'unknown';
    const off = -new Date().getTimezoneOffset();
    const offStr = `UTC${off >= 0 ? '+' : '-'}${pad(Math.floor(Math.abs(off) / 60))}:${pad(Math.abs(off) % 60)}`;
    const now = new Date();
    const arrived = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    const langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language])
      .filter(Boolean)
      .join(', ');

    let from = 'typed or bookmarked';
    try {
      if (document.referrer) from = new URL(document.referrer).hostname;
    } catch {
      /* keep default */
    }

    const conn = (navigator as unknown as { connection?: { effectiveType?: string; downlink?: number } }).connection;
    const cores = navigator.hardwareConcurrency;
    const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory;
    const netBits = [
      conn?.effectiveType,
      typeof conn?.downlink === 'number' ? `~${conn.downlink} Mbps` : null,
      typeof cores === 'number' ? `${cores} cores` : null,
      typeof mem === 'number' ? `${mem} GB RAM` : null,
    ].filter(Boolean);
    const network = netBits.length ? netBits.join(' · ') : 'not reported';

    const dntRaw =
      navigator.doNotTrack ||
      (window as unknown as { doNotTrack?: string }).doNotTrack ||
      (navigator as unknown as { msDoNotTrack?: string }).msDoNotTrack;
    const dnt = dntRaw === '1' || dntRaw === 'yes';
    const gpc = (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

    // Visit count: this browser only. Validated on read, never sent.
    let visits = 1;
    try {
      const prev = Number.parseInt(window.localStorage.getItem('zx:trace:visits') || '', 10);
      visits = Number.isFinite(prev) && prev > 0 && prev < 1e6 ? prev + 1 : 1;
      window.localStorage.setItem('zx:trace:visits', String(visits));
    } catch {
      visits = 1;
    }
    const ordinal = visits === 1 ? '1st' : visits === 2 ? '2nd' : visits === 3 ? '3rd' : `${visits}th`;

    const base: Row[] = [
      { key: 'browser', value: `${browser} · ${engine}` },
      { key: 'system', value: system },
      { key: 'screen', value: screenStr },
      { key: 'viewport', value: `${window.innerWidth}×${window.innerHeight}` },
      { key: 'timezone', value: `${tz} · ${offStr}` },
      { key: 'arrived', value: `${arrived} local` },
      { key: 'languages', value: langs || 'not reported' },
      { key: 'came from', value: from },
      { key: 'network', value: network },
      {
        key: 'signals',
        value: `cookies ${navigator.cookieEnabled ? 'on' : 'off'} · DNT ${dnt || gpc ? 'on' : 'unset'}`,
        tone: dnt || gpc ? 'signal' : 'warn',
      },
      { key: 'visits', value: `${ordinal} from this browser`, tone: 'ink' },
    ];
    setRows(base);
    setPlain(base.map((r) => `${r.key.padEnd(10)} ${r.value}`).join('\n'));

    const onResize = () =>
      setRows((rs) => rs && rs.map((r) => (r.key === 'viewport' ? { ...r, value: `${window.innerWidth}×${window.innerHeight}` } : r)));
    window.addEventListener('resize', onResize);

    const tick = window.setInterval(() => {
      const s = Math.floor((Date.now() - started.current) / 1000);
      setOnPage(`${pad(Math.floor(s / 60))}:${pad(s % 60)}`);
    }, 1000);

    return () => {
      window.removeEventListener('resize', onResize);
      window.clearInterval(tick);
    };
  }, []);

  if (!rows) {
    return (
      <div className="border border-line bg-abyss p-5 font-mono text-[13px] leading-relaxed text-ink-faint">
        This panel reads your browser live, in your browser. With JavaScript off there is nothing to read — which is
        itself the point: a static page like this one learns nothing about you.
      </div>
    );
  }

  let offset = 0;
  const toneClass = { ink: 'text-ink', signal: 'text-signal', warn: 'text-warn' } as const;

  return (
    <div className="border border-line bg-abyss">
      <div className="flex items-center gap-2.5 border-b border-line px-4 py-3 font-mono text-[13px] text-ink-dim">
        <span className="h-[7px] w-[7px] bg-red-core" aria-hidden />
        <b className="font-semibold tracking-[0.04em] text-ink">what your browser just told me</b>
        <span className="ml-auto text-[12px] text-ink-dim">read live · 0 bytes sent</span>
      </div>

      <div role="list" aria-label="Signals your browser exposed">
        {rows.map((r) => {
          const row = (
            <div
              key={r.key}
              role="listitem"
              className="grid grid-cols-[62px_120px_1fr] gap-4 border-t border-line/60 px-4 py-2 font-mono text-[13.5px] first:border-t-0 [font-variant-ligatures:none]"
            >
              <span className="text-ink-dim">{`0x${offset.toString(16).padStart(2, '0')}`}</span>
              <span className="text-ink-dim">{r.key}</span>
              <span className={r.tone ? toneClass[r.tone] : 'text-ink'}>{r.value}</span>
            </div>
          );
          offset += byteLen(r.value);
          return row;
        })}
      </div>

      <div className="flex items-center gap-4 border-t border-line bg-elevated px-4 py-3">
        <span className="font-mono text-[28px] font-bold leading-none tracking-tight text-signal tabular-nums">{onPage}</span>
        <span className="font-mono text-[12.5px] leading-snug text-ink-dim">
          on this page, counting
          <br />
          and never leaving your machine
        </span>
        <span className="ml-auto flex items-center gap-2">
          <CopyValue value={plain} label="this readout" />
        </span>
      </div>

      <div className="border-t border-line px-4 py-3.5 font-mono text-[12.5px] leading-[1.7] text-ink-dim">
        <span className="text-signal">stored here:</span> a visit counter, in your browser only ·{' '}
        <span className="text-signal">sent anywhere:</span> nothing
        <br />
        no IP address — that needs a server, and this page never calls one.
      </div>
    </div>
  );
}
