import type { Metadata } from 'next';
import Link from 'next/link';
import PageSignal from '@/components/PageSignal';
import CopyValue from '@/components/CopyValue';
import { SITE, DISCLOSURE_ADDRESS } from '@/lib/site';
import { buildMetadata } from '@/lib/metadata';
import '../pages.css';

export const metadata: Metadata = buildMetadata({
  title: 'Disclosure policy',
  description:
    "If you found a bug in my site or my tools, here's exactly how to tell me, what I'll do about it, and why you won't get a legal letter for trying to help.",
  path: '/security/',
});

const IN_SCOPE = [
  `${SITE.domain} and any subdomain serving this site`,
  'The /api/contact endpoint and its rate limiting',
  'Published tooling in the arsenal, at the latest released commit',
  'Detection rules that fail open in a way that is not documented',
];

const OUT_OF_SCOPE = [
  'Denial of service, volumetric testing, or anything that degrades availability',
  'Social engineering of me or anyone hosting infrastructure for me',
  'Physical attacks, or access to accounts you do not own',
  'Missing security headers with no demonstrated impact',
  'Reports generated wholesale by a scanner with no validation',
  'Third-party services I merely link to: report those to their owners',
];

const PROCESS: ReadonlyArray<[when: string, title: string, body: string]> = [
  [
    'Day 0',
    'You report it',
    `Mail ${DISCLOSURE_ADDRESS} with reproduction steps, affected URL or version, and the impact you can demonstrate. A proof of concept beats a paragraph of theory.`,
  ],
  [
    '72 hours',
    'I reply',
    'Usually sooner. If you do not hear back, assume the mail was lost and use the contact form rather than assuming you were ignored.',
  ],
  [
    '7 days',
    'You get a verdict',
    'A severity assessment, whether it is in scope, and a rough remediation timeline. If I disagree with your severity I will say why rather than quietly downgrading it.',
  ],
  [
    '30 days',
    'It gets fixed',
    'Typical for issues in the site itself. You are credited by whatever name or handle you choose, or not at all if you prefer. Coordinated publication after the fix ships is welcome.',
  ],
];

const SAFE_HARBOUR = [
  'Stay within the scope above and stop at the point where you have demonstrated impact.',
  'Access only data that is yours or clearly synthetic. If you encounter someone else’s data, stop and tell me.',
  'Do not degrade the service for anyone else, and do not run automated tooling at volume.',
  'Give me reasonable time to fix the issue before disclosing it publicly.',
];

export default function SecurityPage() {
  return (
    <div className="pg">
      <section className="pg-hero">
        <PageSignal kind="chirp" caption="A sweep, looking for a way in" />
        <h1>Break my stuff</h1>
        <p className="pg-lede">
          Then tell me how. No bounty, no legal theatre: an honest reply, a fix, and public credit if you want it.
        </p>
        <div className="pg-cmd pg-cmd--hero">
          <a href={`mailto:${DISCLOSURE_ADDRESS}`}>
            <code>{DISCLOSURE_ADDRESS}</code>
          </a>
          <CopyValue value={DISCLOSURE_ADDRESS} label="the security address" />
        </div>
        <p className="pg-note">
          Mail me first for the PGP fingerprint if what you found is sensitive. This page is the policy that{' '}
          <a href="/.well-known/security.txt" className="pg-in">
            security.txt
          </a>{' '}
          points to.
        </p>
      </section>

      <section className="pg-row" id="scope">
        <header>
          <h2>1. Scope</h2>
          <p>Scope is sacred when I test something. It works the same way pointed at me.</p>
        </header>
        <div className="pg-two">
          <div>
            <h3>In scope</h3>
            <ul>
              {IN_SCOPE.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Out of scope</h3>
            <ul>
              {OUT_OF_SCOPE.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="pg-row" id="timeline">
        <header>
          <h2>2. What happens next</h2>
          <p>Timelines I hold myself to. If I miss one, chase me.</p>
        </header>
        <ol className="pg-list">
          {PROCESS.map(([when, title, body]) => (
            <li key={when}>
              <b>{when}</b>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="pg-row" id="safe-harbour">
        <header>
          <h2>3. Safe harbour</h2>
          <p>
            Research under these terms is authorised. I will not pursue or support legal action against you for it.
          </p>
        </header>
        <div>
          <ol className="pg-list pg-list--num">
            {SAFE_HARBOUR.map((rule, i) => (
              <li key={rule}>
                <b>{i + 1}</b>
                <p>{rule}</p>
              </li>
            ))}
          </ol>
          <p className="pg-limit">
            This covers infrastructure I control. It cannot and does not extend to my employer or any third party.
            Testing those without their own written authorisation is on you, and it is the one thing I will not defend.
          </p>
        </div>
      </section>

      <section className="pg-end">
        <h2>Found something?</h2>
        <p>Mail is best for anything sensitive. The contact form works for the rest.</p>
        <div className="pg-actions">
          <a href={`mailto:${DISCLOSURE_ADDRESS}`} className="pg-btn">
            Mail the report
          </a>
          <Link href="/handshake/" className="pg-btn">
            Contact form
          </Link>
        </div>
      </section>
    </div>
  );
}
