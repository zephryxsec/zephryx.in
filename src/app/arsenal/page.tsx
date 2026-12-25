import type { Metadata } from 'next';
import Link from 'next/link';
import CopyValue from '@/components/CopyValue';
import { TOOLS, getPublicTools } from '@/lib/arsenal';
import { attackUrl } from '@/lib/attack';
import { buildMetadata } from '@/lib/metadata';
import '../pages.css';

export const metadata: Metadata = {
  ...buildMetadata({
    title: 'arsenal',
    description: `Tools I've actually released: ${TOOLS.map((t) => t.name).join(', ')}. The stuff you can go check for yourself.`,
    path: '/arsenal/',
  }),
  keywords: TOOLS.map((t) => t.name),
};

export default function ArsenalPage() {
  const tools = getPublicTools();
  return (
    <div className="pg">
      <section className="pg-hero">
        <h1>Tools</h1>
        <p className="pg-lede">
          Anyone can write &ldquo;expert&rdquo; on a portfolio. These you can clone, run and pick apart.
        </p>
      </section>

      <table className="pg-sym">
        <caption className="sr-only">Everything I&apos;ve released</caption>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">What it does</th>
            <th scope="col">Written in</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {tools.map((t) => (
            <tr key={t.id}>
              <th scope="row">
                <Link href={`#${t.id}`}>{t.name}</Link>
              </th>
              <td>{t.tagline}</td>
              <td className="is-extra">{t.language}</td>
              <td className="is-extra">{t.status}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {tools.map((t) => (
        <section key={t.id} id={t.id} className="pg-row">
          <header>
            <h2>{t.name}</h2>
            <p>{t.tagline}.</p>
          </header>
          <div>
            <p>{t.description}</p>
            <div className="pg-cmd">
              <code>{t.install ?? `git clone ${t.repo}`}</code>
              <CopyValue value={t.install ?? `git clone ${t.repo}`} label={`the ${t.name} install command`} />
            </div>
            {t.run ? (
              <>
                <div className="pg-cmd">
                  <code>{t.run.command}</code>
                  <CopyValue value={t.run.command} label={`the ${t.name} example command`} />
                </div>
                <pre className="pg-out">{t.run.output}</pre>
                <p className="pg-note">{t.run.note}</p>
              </>
            ) : null}
            {t.results ? (
              <table className="pg-table" style={{ marginTop: 28 }}>
                <caption className="sr-only">What each {t.name} rule did on recorded attacks</caption>
                <thead>
                  <tr>
                    <th scope="col">Rule</th>
                    <th scope="col">On recorded attacks</th>
                  </tr>
                </thead>
                <tbody>
                  {t.results.map(([rule, id, result]) => (
                    <tr key={rule}>
                      <th scope="row">
                        {rule}{' '}
                        <a className="pg-in" href={attackUrl(id)} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 400 }}>
                          {id}
                        </a>
                      </th>
                      <td>{result}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}
            <p className="pg-links">
              <a className="pg-in" href={t.repo ?? undefined} target="_blank" rel="noopener noreferrer external">
                Source on GitHub
              </a>
              <Link className="pg-in" href={`/arsenal/${t.id}/`}>
                {t.name} page
              </Link>
            </p>
          </div>
        </section>
      ))}

      <section className="pg-end">
        <h2>Found a bug in one of these?</h2>
        <p>Tell me. If it&apos;s a security problem, the disclosure policy says where to send it and what happens next.</p>
        <div className="pg-actions">
          <Link href="/security/" className="pg-btn">
            Disclosure policy
          </Link>
        </div>
      </section>
    </div>
  );
}
