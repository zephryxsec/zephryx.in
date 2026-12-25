import type { Metadata } from 'next';
import ErrorScreen from '@/components/ErrorScreen';

export const metadata: Metadata = {
  title: 'Page Removed',
  robots: { index: false, follow: false },
};

/** The Worker serves this, with a real 410, for the paths in its GONE list. */
export default function Gone() {
  return (
    <ErrorScreen
      code="410"
      status="Page Removed"
      title="I took this page down."
      message="Your link is fine. The page was removed on purpose and isn't coming back. Everything I've published since is on the writeups site."
      log={[
        'GET /??? HTTP/2',
        '[*] resolving route in manifest …',
        '[-] endpoint retired',
        '[!] 410 — gone',
      ]}
      actions={[
        { href: 'https://writeups.zephryx.in/', label: './writeups', primary: true },
        { href: 'https://writeups.zephryx.in/detections/', label: './detections' },
        { href: '/', label: 'cd ~' },
      ]}
    />
  );
}
