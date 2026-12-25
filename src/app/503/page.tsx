import type { Metadata } from 'next';
import ErrorScreen from '@/components/ErrorScreen';

export const metadata: Metadata = {
  title: 'Down for a moment',
  robots: { index: false, follow: false },
  // The layout's canonical would say this is the home page.
  alternates: { canonical: null },
};

export default function ServiceUnavailable() {
  return (
    <ErrorScreen
      code={503}
      title="Down for a moment"
      message="The site is off for maintenance. Nothing is wrong on your side. Try again in a while."
      actions={[
        { href: '/', label: 'Try again' },
        { href: 'https://writeups.zephryx.in/', label: 'Writeups are still up' },
      ]}
    />
  );
}
