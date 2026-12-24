import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { techniqueName } from '@/lib/attack';
import { SERVICES_OPEN, SITE } from '@/lib/site';

/**
 * Static share card: the home page in one picture, headline on the left and
 * the event rail on the right. `output: 'export'` bakes it into a PNG at build
 * time. The font is read from the repo because next/og can't use next/font.
 */
export const alt = `${SITE.name} — ${SITE.craft}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const dynamic = 'force-static';

const font = (weight: 400 | 700) =>
  readFile(path.join(process.cwd(), `src/assets/share-card/jetbrains-mono-latin-${weight}-normal.woff`));

/** What the log on the home page looks like once somebody pokes at it. */
const ROWS = [
  { message: 'JNDI lookup attempt', technique: 'T1190', alert: true },
  { message: 'Path traversal attempt', technique: 'T1190', alert: true },
  { message: 'Session opened', technique: 'T1594', alert: false },
] as const;

export default async function OgImage() {
  const [regular, bold] = await Promise.all([font(400), font(700)]);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          backgroundColor: '#06070a',
          color: '#e8ebef',
          fontFamily: 'JetBrains Mono',
        }}
      >
        <div
          style={{
            width: 790,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '60px 0 60px 64px',
          }}
        >
          <div style={{ display: 'flex', fontSize: 28, fontWeight: 700 }}>{SITE.domain}</div>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 84, fontWeight: 700, lineHeight: 1.06, letterSpacing: -3 }}>
            <span>Open my site.</span>
            <span style={{ color: '#ff2d4b' }}>I&apos;ll log it.</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', fontSize: 25, lineHeight: 1.5, color: '#98a1af' }}>
            <span style={{ color: '#e8ebef', fontWeight: 700 }}>{SITE.name}</span>
            <span>{SITE.craft}</span>
            {SERVICES_OPEN ? <span>Taking penetration testing work</span> : null}
          </div>
        </div>

        <div
          style={{
            width: 410,
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#0a0c11',
            borderLeft: '1px solid #1c2230',
          }}
        >
          <div style={{ display: 'flex', padding: '60px 32px 32px', fontSize: 26, fontWeight: 700 }}>
            What I can see
          </div>
          {ROWS.map((r) => (
            <div
              key={r.message}
              style={{
                display: 'flex',
                flexDirection: 'column',
                padding: '22px 32px',
                borderTop: '1px solid #1c2230',
                backgroundColor: r.alert ? '#8f0d24' : '#0a0c11',
                color: r.alert ? '#ffffff' : '#98a1af',
                fontSize: 22,
                lineHeight: 1.45,
              }}
            >
              <span>{r.message}</span>
              <span style={{ fontSize: 17, color: r.alert ? '#f3c3cb' : '#7d8796' }}>
                {`${r.technique} ${techniqueName(r.technique)}`}
              </span>
            </div>
          ))}
          <div style={{ display: 'flex', borderTop: '1px solid #1c2230' }} />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'JetBrains Mono', data: regular, weight: 400, style: 'normal' },
        { name: 'JetBrains Mono', data: bold, weight: 700, style: 'normal' },
      ],
    },
  );
}
