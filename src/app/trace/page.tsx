import type { Metadata } from 'next';
import TraceReadout from '@/components/TraceReadout';
import { buildMetadata } from '@/lib/metadata';
import '../pages.css';

export const metadata: Metadata = buildMetadata({
  title: 'What your browser leaks',
  description:
    'Every site you open reads this the moment you arrive — browser, screen, timezone, where you came from. This page shows it back to you, computes it entirely in your browser, and sends none of it anywhere.',
  path: '/trace/',
});

const MEANS: ReadonlyArray<[field: string, what: string]> = [
  ['browser · engine', 'Your user-agent string, parsed. Every request you make carries it in a header, to every site.'],
  ['screen · viewport', 'Resolution, pixel density and window size. Together these narrow down your exact device fast.'],
  ['timezone · languages', 'Your clock offset and language order. High-signal: most people in a city share few combinations.'],
  ['came from', 'The Referer header — the page you were on before this one. Sites use it to see where traffic starts.'],
  ['network · hardware', 'Connection class, CPU cores, memory. The browser volunteers these for performance tuning.'],
  ['signals', 'Whether cookies are on, and whether you set Do Not Track / Global Privacy Control. Few people do.'],
];

export default function TracePage() {
  return (
    <div className="pg">
      <section className="pg-hero">
        <h1>What your browser leaks</h1>
        <p className="pg-lede">
          Open any website and it learns this about you before you click anything. Here is the same read, shown back to
          you — and then thrown away.
        </p>
        <p className="pg-note">
          Everything below is computed in your browser. Nothing is sent to a server, logged, or kept past this tab —
          there is no server call on this page to send it with.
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
          <p>None of it is a bug or a trick — it is what the web platform hands out by design.</p>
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
          <h2>3. Why your IP isn’t here</h2>
          <p>The one thing a page like this cannot show you.</p>
        </header>
        <div>
          <p>
            Your IP address, and the rough location it maps to, are not in the list above. A browser never exposes them
            to page scripts — they travel in the connection itself, which only a server sees. To print your IP, this
            page would have to call a server and ask. It doesn’t, so it can’t, so it doesn’t.
          </p>
          <p>
            That is the whole difference. A real site logs every field above on its own machine, tied to your IP, the
            moment you connect. This page is a static file: it reads you, shows you, and forgets you when you close the
            tab. If you want the version that keeps nothing even in your browser, turn off JavaScript and reload — the
            panel goes dark, because there is nothing left to read you with.
          </p>
        </div>
      </section>
    </div>
  );
}
