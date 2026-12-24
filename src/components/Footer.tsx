import Link from 'next/link';
import CopyValue from '@/components/CopyValue';
import { DISCLOSURE_ADDRESS, FOOTER_LINKS, NAV, NETWORK, SITE, SOCIAL_GROUPS } from '@/lib/site';

const HEADING = 'mb-3 font-mono text-[15px] font-semibold text-ink';
const LINK = 'inline-block py-1 font-mono text-[14.5px] text-ink-dim transition-colors hover:text-red-blood';

/** The ATT&CK technique a visitor uses when they open one of my profiles, for the home page's log. */
const PROFILE_TECHNIQUE: Record<string, string> = {
  github: 'T1593.003',
  tryhackme: 'T1593',
  hackthebox: 'T1593',
};

/** `site-foot` is the hook home.css uses to keep the footer clear of the event rail. */
export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-foot mt-32 border-t border-line">
      <div className="site-foot__in mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))] gap-x-8 gap-y-10">
          <div>
            <p className="font-mono text-[17px] font-bold tracking-tight text-ink">{SITE.domain}</p>
            <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-ink-dim">
              {SITE.craft}. Active Directory attack paths, tooling and CTF work, and the detections that
              come out of them, because I go back afterwards and check what would have caught me.
            </p>
            <p className="mt-4 text-[14px] leading-relaxed text-ink-dim">
              PGP fingerprint available on request via{' '}
              <span className="font-mono text-ink">{DISCLOSURE_ADDRESS}</span>{' '}
              <CopyValue value={DISCLOSURE_ADDRESS} label="security email address" />
            </p>
          </div>

          <nav aria-label="Footer">
            <h2 className={HEADING}>Pages</h2>
            <ul>
              {NAV.filter((item) => !item.external).map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={LINK}>
                    {item.label}
                  </Link>
                </li>
              ))}
              {FOOTER_LINKS.map((item) => (
                <li key={item.href}>
                  {item.external || item.asset ? (
                    <a
                      href={item.href}
                      target={item.external ? '_blank' : undefined}
                      rel={item.external ? 'noopener noreferrer' : undefined}
                      className={LINK}
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link href={item.href} className={LINK}>
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="The Zephryx network">
            <h2 className={HEADING}>Network</h2>
            <ul className="space-y-3">
              {NETWORK.map((site) => (
                <li key={site.href}>
                  <a
                    href={site.href}
                    target="_blank"
                    rel="noopener noreferrer external"
                    className="group block"
                    data-log={site.host}
                  >
                    <span className="font-mono text-[14.5px] text-ink-dim transition-colors group-hover:text-red-blood">
                      {site.host}
                    </span>
                    <span className="mt-0.5 block text-[14px] leading-snug text-ink-faint">{site.blurb}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Find me">
            <h2 className={HEADING}>Find me</h2>
            <ul className="[columns:120px]">
              {SOCIAL_GROUPS.flatMap((g) => g.links).map((s) => (
                <li key={s.id}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer external"
                    className={LINK}
                    data-technique={PROFILE_TECHNIQUE[s.id] ?? 'T1593.001'}
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <p className="mt-12 border-t border-line pt-6 text-[14px] text-ink-faint">
          © {year} {SITE.name}. All findings responsibly disclosed.
        </p>
      </div>
    </footer>
  );
}
