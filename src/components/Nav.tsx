'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { NAV, SITE } from '@/lib/site';
import ThemeToggle from './ThemeToggle';

/** Renders `Link` for an internal route, or a new-tab anchor for `external` — see NAV in site.ts. */
function NavLink({
  item,
  active,
  className,
  children,
}: {
  item: { href: string; external: boolean; label: string };
  active: boolean;
  className: string;
  children?: ReactNode;
}) {
  if (item.external) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer external"
        className={className}
        data-log={item.label}
      >
        {item.label}
        {children}
        <span className="sr-only"> — leaves zephryx.in, opens in a new tab</span>
      </a>
    );
  }
  return (
    <Link href={item.href} aria-current={active ? 'page' : undefined} className={className}>
      {item.label}
    </Link>
  );
}

export default function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the drawer on route change.
  useEffect(() => setOpen(false), [pathname]);

  // While it's open the drawer is a modal: the page behind it doesn't scroll and
  // can't be reached with Tab. Only the bar and the drawer stay live.
  useEffect(() => {
    if (!open) return;
    const abort = new AbortController();
    const on = { signal: abort.signal };

    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key !== 'Escape') return;
        setOpen(false);
        // The link that had focus is about to disappear with the drawer.
        toggle.current?.focus();
      },
      on,
    );
    // Turning a tablet sideways can hide the drawer without closing it, which would
    // leave the page locked with nothing on screen to unlock it.
    window.matchMedia('(min-width: 1024px)').addEventListener('change', () => setOpen(false), on);

    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const behind = document.querySelectorAll<HTMLElement>('a[href="#main"], #main, .site-foot');
    behind.forEach((el) => (el.inert = true));
    return () => {
      abort.abort();
      document.body.style.overflow = prev;
      behind.forEach((el) => (el.inert = false));
    };
  }, [open]);

  const isActive = (item: { href: string; external: boolean }) =>
    !item.external &&
    (item.href === '/' ? pathname === '/' : pathname.startsWith(item.href.replace(/\/$/, '')));

  return (
    <>
      {/* backdrop — closes the drawer on outside click, blocks the page behind it */}
      {open ? (
        <div
          className="fixed inset-x-0 bottom-0 top-16 z-40 bg-void/70 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      ) : null}
      {/* `site-bar` / `site-bar__in` are the hooks home.css uses to keep the bar
          clear of the event rail. */}
      <header
        className={`site-bar fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
          scrolled || open ? 'border-line bg-void' : 'border-transparent'
        }`}
      >
        <div className="site-bar__in mx-auto flex h-16 max-w-7xl items-center gap-6 px-5 sm:px-8">
          <Link
            href="/"
            className="mr-auto py-2 font-mono text-[17px] font-bold tracking-tight text-ink"
            aria-label={`${SITE.domain}, home`}
          >
            {SITE.domain}
          </Link>

          {/* desktop nav — home is the wordmark, the rest lives in the footer */}
          <nav className="hidden items-center gap-[clamp(14px,1.8vw,26px)] lg:flex" aria-label="Primary">
            {NAV.filter((item) => item.primary).map((item) => (
              <NavLink
                key={item.href}
                item={item}
                active={isActive(item)}
                className={`py-2 font-mono text-[15px] font-medium transition-colors hover:text-ink ${
                  isActive(item)
                    ? 'text-ink underline decoration-red-blood decoration-2 underline-offset-8'
                    : 'text-ink-dim'
                }`}
              />
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />

            {/* mobile toggle */}
            <button
              ref={toggle}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="flex h-11 w-11 flex-col items-center justify-center gap-1.5 border border-line lg:hidden"
            >
              <span
                className={`h-px w-4 bg-ink transition-all duration-300 ${open ? 'translate-y-[3.5px] rotate-45' : ''}`}
              />
              <span
                className={`h-px w-4 bg-ink transition-all duration-300 ${open ? '-translate-y-[3.5px] -rotate-45' : ''}`}
              />
            </button>
          </div>
        </div>

        {/* mobile drawer */}
        <div
          id="mobile-nav"
          inert={!open}
          className={`overflow-hidden bg-void transition-[max-height,opacity] duration-300 lg:hidden ${
            open ? 'max-h-[32rem] opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          {/* Scrolls on its own: on a phone held sideways the list is taller than the
              screen, and the page behind it is locked. */}
          <nav
            className="flex max-h-[calc(100dvh-4rem)] flex-col overflow-y-auto overscroll-contain border-t border-line px-5 py-2 sm:px-8"
            aria-label="Mobile"
          >
            {NAV.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                active={isActive(item)}
                className={`flex items-center justify-between border-b border-line py-3.5 font-mono text-[16px] last:border-0 ${
                  isActive(item) ? 'text-red-blood' : 'text-ink'
                }`}
              >
                <span className="text-ink-faint" aria-hidden>
                  ↗
                </span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
    </>
  );
}
