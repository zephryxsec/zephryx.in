import type { Metadata } from 'next';
import ErrorScreen from '@/components/ErrorScreen';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false },
  // The layout's canonical would say this is the home page.
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <ErrorScreen
      code={404}
      title="Nothing at this address"
      message="The link is old, or there is a typo in it. Writeups, detections and cheatsheets moved to their own sites."
      actions={[
        { href: '/', label: 'Go to the home page' },
        { href: 'https://writeups.zephryx.in/', label: 'Writeups' },
      ]}
    />
  );
}
