import type { Metadata } from 'next';
import ErrorScreen from '@/components/ErrorScreen';

export const metadata: Metadata = {
  title: 'Not allowed',
  robots: { index: false, follow: false },
  // The layout's canonical would say this is the home page.
  alternates: { canonical: null },
};

export default function Forbidden() {
  return (
    <ErrorScreen
      code={403}
      title="Not for you"
      message="This isn’t public, and signing in won’t help because there is no login."
      actions={[
        { href: '/', label: 'Go to the home page' },
        { href: '/security/', label: 'Think that’s a bug? Report it' },
      ]}
    />
  );
}
