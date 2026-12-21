import Link from 'next/link';
import CopyValue from '@/components/CopyValue';
import { DISCLOSURE_ADDRESS, FOOTER_LINKS, NAV, NETWORK, SITE, SOCIAL_GROUPS } from '@/lib/site';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative z-10 mt-32 border-t border-line/70 bg-abyss/60 backdrop-blur-sm">
      {/* status ticker */}
      <div className="overflow-hidden border-b border-line/50 bg-void/50 py-2">
        <div className="animate-marquee flex w-max gap-10 font-mono text-[11px] tracking-wider text-ink-faint">
          {Array.from({ length: 2 }).map((_, dup) => (
            <div key={dup} className="flex shrink-0 gap-10" aria-hidden={dup === 1}>
              <span className="text-signal">● OPERATIONAL</span>
              <span>ASSUME BREACH</span>
              <span className="text-red-blood">TTP: T1059 / T1055 / T1548</span>
              <span>PENETRATION TESTING</span>
              <span>DETECTION ENGINEERING</span>
              <span>ADVERSARY EMULATION</span>
              <span className="text-red-blood">PURPLE TEAM LOOP</span>
              <span>OPSEC FIRST</span>
              <span>REPORT · REMEDIATE · REPEAT</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-[1.3fr_0.7fr_0.9fr_0.7fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center border border-red-deep/60 bg-red-ash/20 font-mono text-[13px] font-bold text-red-blood">
                Z
              </span>
              <span className="font-mono text-[15px] font-semibold text-ink">
                {SITE.handle}
                <span className="text-red-blood">.in</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-dim">
              {SITE.craft}. Active Directory attack paths, tooling and CTF work — and the
              detection for each one, because I go back afterwards and check what would
              have caught me.
            </p>
            <p className="mt-4 font-mono text-[11px] leading-relaxed text-ink-faint">
              PGP fingerprint available on request via{' '}
              <span className="text-red-blood">{DISCLOSURE_ADDRESS}</span>{' '}
              <CopyValue value={DISCLOSURE_ADDRESS} label="security email address" />
            </p>
          </div>

          <nav aria-label="Footer">
            <h3 className="mb-4 font-mono text-[11px] tracking-[0.3em] text-ink-faint">ROUTES</h3>
            <ul className="space-y-2.5">
              {NAV.filter((item) => !item.external).map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group flex items-baseline gap-1.5 font-mono text-sm text-ink-dim transition-colors hover:text-red-blood"
                  >
                    {item.label}
                    <span
                      className="text-[10px] text-ink-faint transition-colors group-hover:text-red-blood"
                      aria-hidden
                    >
                      {item.cmd}
                    </span>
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
                      className="font-mono text-sm text-ink-dim transition-colors hover:text-red-blood"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link
                      href={item.href}
                      className="font-mono text-sm text-ink-dim transition-colors hover:text-red-blood"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="The Zephryx network">
            <h3 className="mb-4 font-mono text-[11px] tracking-[0.3em] text-ink-faint">NETWORK</h3>
            <ul className="space-y-3.5">
              {NETWORK.map((site) => (
                <li key={site.href}>
                  <a href={site.href} target="_blank" rel="noopener noreferrer external" className="group block">
                    <span className="flex items-center gap-1.5 font-mono text-sm text-ink-dim transition-colors group-hover:text-red-blood">
                      {site.host}
                      <span className="text-[10px] text-ink-faint" aria-hidden>
                        ↗
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[11px] text-ink-faint">{site.blurb}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Social profiles">
            <h3 className="mb-4 font-mono text-[11px] tracking-[0.3em] text-ink-faint">FIND ME</h3>
            {SOCIAL_GROUPS.map((g) => (
              <div key={g.id} className="mt-4 border-t border-line/50 pt-3 first:mt-0 first:border-0 first:pt-0">
                <h4 className="mb-2 font-mono text-[9.5px] tracking-[0.22em] text-ink-faint">{g.label}</h4>
                <ul className="space-y-2">
                  {g.links.map((s) => (
                    <li key={s.id}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer external"
                        className="group inline-flex items-center gap-2 font-mono text-sm text-ink-dim transition-colors hover:text-red-blood"
                      >
                        {s.label}
                        <span className="text-ink-faint transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-red-blood">
                          ↗
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-line/60 pt-6 font-mono text-[11px] text-ink-faint sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE.name}. All findings responsibly disclosed.
          </p>
          <p className="flex items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-signal" />
            edge: cloudflare · csp: enforced · hsts: on
          </p>
        </div>
      </div>
    </footer>
  );
}
