import type { Metadata } from 'next';
import Link from 'next/link';
import PageSignal from '@/components/PageSignal';
import ContactForm from '@/components/ContactForm';
import CopyValue from '@/components/CopyValue';
import { MAILBOXES, SERVICES_OPEN, SOCIALS } from '@/lib/site';
import { buildMetadata } from '@/lib/metadata';
import '../pages.css';

export const metadata: Metadata = buildMetadata({
  title: 'Contact',
  description:
    "One place to reach me — everywhere else I post, a contact form that lands in my own inbox, and the mailboxes sorted by what you're writing about.",
  path: '/handshake/',
});

export default function ContactPage() {
  return (
    <div className="pg">
      <section className="pg-hero">
        <PageSignal kind="morse" caption="On air in Morse: CQ CQ DE ZEPHRYX" />
        <h1>Write to me</h1>
        <p className="pg-lede">
          {SERVICES_OPEN ? 'A penetration test, a' : 'A'} second pair of eyes on your detections, a talk, or something
          you found in my own stuff. It lands in my inbox, not a shared queue.
        </p>
      </section>

      {/* Without JavaScript the browser would put the message in the address bar
          and send it nowhere, so the form is hidden. */}
      <noscript>
        <style>{'.pg-write{display:none!important}'}</style>
        <p className="pg-hero">The form needs JavaScript. The addresses below work without it.</p>
      </noscript>
      <ContactForm />

      <section className="pg-row">
        <header>
          <h2>Or use mail</h2>
          <p>
            Disclosures get a reply within 72 hours{SERVICES_OPEN ? ', engagements in 1 to 2 business days' : ''}.
            Everything else, when I surface.
          </p>
        </header>
        <ul className="pg-list">
          {MAILBOXES.map((m) => (
            <li key={m.address}>
              <b>{m.purpose}</b>
              <div>
                <h3 style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px 14px' }}>
                  <a href={`mailto:${m.address}`} className="pg-in">
                    {m.address}
                  </a>
                  <CopyValue value={m.address} label={m.address} />
                </h3>
                <p>{m.detail}</p>
                {m.pgp ? (
                  <p>
                    Ask and I&apos;ll send my PGP fingerprint. The{' '}
                    <Link href="/security/" className="pg-in">
                      disclosure policy
                    </Link>{' '}
                    says what happens next.
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="pg-row" id="channels">
        <header>
          <h2>Elsewhere</h2>
          <p>A DM works too.</p>
        </header>
        <table className="pg-table">
          <caption className="sr-only">My profiles on other sites</caption>
          <tbody>
            {SOCIALS.map((s) => (
              <tr key={s.id}>
                <th scope="row">{s.label}</th>
                <td>
                  <a href={s.href} target="_blank" rel="noopener noreferrer external" className="pg-in">
                    {s.handle}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
