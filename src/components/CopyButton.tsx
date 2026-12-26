'use client';

import { useEffect, useState } from 'react';
import { copyText } from '@/lib/browser';

/** The full-size copy control on the home page. For a small one beside a value, use CopyValue. */
export default function CopyButton({ value, children }: { value: string; children: string }) {
  const [result, setResult] = useState<'Copied' | 'Copy failed' | null>(null);

  useEffect(() => {
    if (!result) return;
    const id = window.setTimeout(() => setResult(null), 2200);
    return () => window.clearTimeout(id);
  }, [result]);

  return (
    <>
      <button
        type="button"
        className="sg-btn sg-btn--line sg-js"
        onClick={() => void copyText(value).then((ok) => setResult(ok ? 'Copied' : 'Copy failed'))}
      >
        {result ?? children}
      </button>
      <span role="status" className="sr-only">
        {result ?? ''}
      </span>
    </>
  );
}
