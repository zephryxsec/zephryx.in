import type { Metadata } from 'next';
import Link from 'next/link';
import PageSignal from '@/components/PageSignal';
import TraceReadout from '@/components/TraceReadout';
import { buildMetadata } from '@/lib/metadata';
import '../pages.css';

export const metadata: Metadata = buildMetadata({
  title: 'What your browser leaks',
  description:
    'Every site you open can read this the moment you arrive: browser, screen, timezone, where you came from. This page shows it back to you, and says what the visit itself gave away.',
  path: '/trace/',
});

const MEANS: ReadonlyArray<[field: string, what: string]> = [
  ['browser · engine', 'Your user-agent string, parsed. Every request you make carries it in a header, to every site.'],
  ['screen · viewport', 'Resolution, pixel density and window size. Together these narrow down your exact device fast.'],
  ['timezone · languages', 'Your clock offset and language order. High-signal: most people in a city share few combinations.'],
  ['came from', 'The site you were on before this one, if your browser passed it on. Sites use it to see where traffic starts.'],
  ['network · hardware', 'Connection class, CPU cores, memory. The browser volunteers these for performance tuning.'],
  ['signals', 'Whether cookies are on, and whether you set Do Not Track / Global Privacy Control. Few people do.'],
];

export default function TracePage() {
  return (
    <div className="pg">
      <section className="pg-hero">
        <PageSignal kind="agent" caption="On air in bits: your own user-agent string" />
        <h1>What your browser leaks</h1>
        <p className="pg-lede">
          Any website you open can read this about you before you click anything. Here it is, shown back to you.
        </p>
        <p className="pg-note">
          The list is worked out in your browser, and this page&apos;s code sends it nowhere. Opening the page still took
          a request to a server, like any page does.{' '}
          <Link href="#ip" className="pg-in">
            What that gave away
          </Link>
          .
        </p>
      </section>

      <section className="pg-row" id="readout">
        <header>
          <h2>1. The read</h2>
          <p>Live from your own browser. Resize the window and the viewport line moves with it.</p>
        </header>
        <TraceReadout />
      </section>

      <section className="pg-row" id="fields">
        <header>
          <h2>2. What each line is</h2>
          <p>None of it is a bug or a trick. Browsers hand it out by design.</p>
        </header>
        <ol className="pg-list">
          {MEANS.map(([field, what]) => (
            <li key={field}>
              <b>{field}</b>
              <div>
                <p>{what}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="pg-row" id="ip">
        <header>
          <h2>3. What the visit gave away</h2>
          <p>The part a page can&apos;t show you from inside your browser.</p>
        </header>
        <div>
          <p>
            Your IP address isn&apos;t in the list, because a browser doesn&apos;t hand it to a page&apos;s scripts. The
            server does see it, or it couldn&apos;t answer you.
          </p>
          <p>
            This site runs on Cloudflare. So your request reached Cloudflare with your IP address, your user-agent
            string and, if your browser sent it, the page you came from. Request logging is switched on for this site.
          </p>
          <p>
            Cloudflare also adds its own analytics script to these pages, unless your browser blocks it. It isn&apos;t in
            the code I wrote, and the list above isn&apos;t passed to it.
          </p>
          <p>
            One thing stays in your browser: the visit count. Clear this site&apos;s data and it starts again.
          </p>
        </div>
      </section>
    </div>
  );
}
