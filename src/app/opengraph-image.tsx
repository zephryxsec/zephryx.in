import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { bytesOf, hex } from '@/lib/hexdump';
import { SERVICES_OPEN, SITE } from '@/lib/site';

/**
 * Static share card: the name as the bytes that spell it, like the home page.
 * `output: 'export'` bakes it into a PNG at build time. The font is read from
 * the repo because next/og can't use next/font.
 */
export const alt = `${SITE.name} — ${SITE.craft}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const dynamic = 'force-static';

const font = (weight: 400 | 700) =>
  readFile(path.join(process.cwd(), `src/assets/share-card/jetbrains-mono-latin-${weight}-normal.woff`));

const BYTES = [...bytesOf(SITE.name), 0];

export default async function OgImage() {
  const [regular, bold] = await Promise.all([font(400), font(700)]);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 72px',
          backgroundColor: '#06070a',
          color: '#e8ebef',
          fontFamily: 'JetBrains Mono',
        }}
      >
        <div style={{ display: 'flex', fontSize: 28, fontWeight: 700 }}>{SITE.domain}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', width: 1056 }}>
          {BYTES.map((b, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', width: 264, paddingTop: 14 }}>
              <span style={{ fontSize: 138, fontWeight: 700, lineHeight: 0.95, letterSpacing: -6, color: b ? '#e8ebef' : '#768396' }}>
                {hex(b)}
              </span>
              <span style={{ fontSize: 30, fontWeight: 700, color: b ? '#ff2d4b' : '#768396' }}>
                {b ? String.fromCharCode(b) : '\\0'}
              </span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 25, lineHeight: 1.5, color: '#98a1af' }}>
          <span>{SITE.craft}</span>
          {SERVICES_OPEN ? <span>Taking penetration testing work</span> : null}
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
