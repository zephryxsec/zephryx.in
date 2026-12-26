'use client';

import { useEffect, useState } from 'react';
import CopyValue from '@/components/CopyValue';

/**
 * What this browser tells any page that asks, read live. The values are never
 * sent anywhere by this component; the page around it says what the request
 * itself gave away. Without JavaScript there is nothing to read, so a sentence
 * stands in for the list.
 */

type Row = [key: string, value: string];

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
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const started = Date.now();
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

    let from = 'not given';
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
    const size = () => `${window.innerWidth}×${window.innerHeight}`;
    setRows([
      ['browser', `${browser} · ${engine}`],
      ['system', system],
      ['screen', screenStr],
      ['viewport', size()],
      ['timezone', `${tz} · ${offStr}`],
      ['arrived', `${arrived}, your time`],
      ['languages', langs || 'not reported'],
      ['came from', from],
      ['network', network],
      ['signals', `cookies ${navigator.cookieEnabled ? 'on' : 'off'} · Do Not Track ${dnt ? 'on' : 'not set'} · Global Privacy Control ${gpc ? 'on' : 'not set'}`],
      ['visits', visits === 1 ? 'first from this browser' : `${visits} from this browser`],
    ]);

    const onResize = () => setRows((rs) => rs && rs.map((r): Row => (r[0] === 'viewport' ? ['viewport', size()] : r)));
    window.addEventListener('resize', onResize);
    const tick = window.setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => {
      window.removeEventListener('resize', onResize);
      window.clearInterval(tick);
    };
  }, []);

  if (!rows) return <p>This list is read by JavaScript in your browser. Without it, there is nothing to show here.</p>;

  return (
    <div className="pg-read">
      <dl>
        {rows.map(([key, value]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div>
          <dt>on this page</dt>
          <dd>{`${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`}</dd>
        </div>
      </dl>
      <div className="pg-actions">
        <p>The visit count is saved in this browser. The rest is read fresh each time.</p>
        <CopyValue value={rows.map(([k, v]) => `${k.padEnd(10)} ${v}`).join('\n')} label="this list" />
      </div>
    </div>
  );
}
