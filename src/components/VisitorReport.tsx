'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { copyText } from '@/lib/browser';
import { record, reportText, subscribeLog } from '@/lib/visitorLog';

type Copied = { what: 'email' | 'report'; ok: boolean } | null;

/**
 * The page's own report on the visitor, with copy controls for it and for the
 * mailbox. `children` leads the button row and stays when JavaScript is off.
 */
export default function VisitorReport({ email, children }: { email: string; children: ReactNode }) {
  const pre = useRef<HTMLPreElement>(null);
  const [text, setText] = useState('');
  const [copied, setCopied] = useState<Copied>(null);

  useEffect(() => {
    const write = () => {
      // Replacing the text would throw away a selection somebody is making in it.
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed && pre.current?.contains(sel.anchorNode)) return;
      setText(reportText());
    };
    write();
    const id = window.setInterval(write, 1000);
    const unsubscribe = subscribeLog(write);
    return () => {
      window.clearInterval(id);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(null), 2200);
    return () => window.clearTimeout(id);
  }, [copied]);

  const copy = async (what: 'email' | 'report') => {
    const ok = await copyText(what === 'email' ? email : reportText());
    setCopied({ what, ok });
    if (what === 'email' && ok) {
      record('med', 'Took my email address', { event: 'clipboard.copy', value: 'contact address' }, 'T1589.002');
    }
  };

  const label = (what: 'email' | 'report', idle: string) =>
    copied?.what === what ? (copied.ok ? 'Copied' : 'Copy failed') : idle;

  return (
    <>
      <pre ref={pre} className="lg-js">
        {text.split('\n').map((line, i) => (
          <span key={i}>{line}</span>
        ))}
      </pre>
      <div className="lg-actions">
        {children}
        <button type="button" className="lg-btn lg-btn--line lg-js" onClick={() => void copy('email')}>
          {label('email', `Copy ${email}`)}
        </button>
        <button type="button" className="lg-btn lg-btn--line lg-js" onClick={() => void copy('report')}>
          {label('report', 'Copy the report')}
        </button>
        <span role="status" className="sr-only">
          {copied
            ? copied.ok
              ? `Copied the ${copied.what === 'email' ? 'email address' : 'report'} to the clipboard`
              : 'Copy failed. Select the text manually.'
            : ''}
        </span>
      </div>
    </>
  );
}
