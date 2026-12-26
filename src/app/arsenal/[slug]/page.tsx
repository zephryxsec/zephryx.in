import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getPublicTools, getTool } from '@/lib/arsenal';
import { attackUrl, techniqueName } from '@/lib/attack';
import { SITE } from '@/lib/site';
import { buildMetadata } from '@/lib/metadata';
import PageSignal from '@/components/PageSignal';
import ToolProof from '@/components/ToolProof';
import '../../pages.css';

type Params = { slug: string };

/** Statically enumerate every released tool for the export build. */
export function generateStaticParams(): Params[] {
  return getPublicTools().map((t) => ({ slug: t.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return { title: 'Not found' };
  const description = `${tool.tagline}. ${tool.description}`;
  return {
    ...buildMetadata({ title: tool.name, description, path: `/arsenal/${tool.id}/` }),
    keywords: [tool.name, ...tool.tags],
  };
}

export default async function ToolPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  /**
   * SoftwareSourceCode structured data — ties the tool's name to its repo and
   * language so Google can resolve a search for the tool name to this page
   * rather than only the bare GitHub link.
   */
  const toolLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: tool.name,
    description: `${tool.tagline}. ${tool.description}`,
    codeRepository: tool.repo,
    programmingLanguage: tool.language,
    keywords: tool.tags.join(', '),
    author: { '@type': 'Person', name: SITE.name, url: SITE.url },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE.url}/arsenal/${tool.id}/` },
  };

  return (
    <article className="pg">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(toolLd).replace(/</g, '\\u003c') }}
      />

      <header className="pg-hero">
        <PageSignal kind="hop" />
        <h1>{tool.name}</h1>
        <p className="pg-lede">{tool.tagline}.</p>
        <div className="pg-actions">
          <a href={tool.repo ?? undefined} target="_blank" rel="noopener noreferrer external" className="pg-btn">
            Source on GitHub
          </a>
          <Link href="/arsenal/" className="pg-in">
            All tools
          </Link>
        </div>
      </header>

      <section className="pg-row">
        <header>
          <h2>What it does</h2>
          <p>
            {tool.language}, {tool.status}.
          </p>
        </header>
        <div>
          <ToolProof tool={tool} />
        </div>
      </section>

      {tool.techniques.length ? (
        <section className="pg-row">
          <header>
            <h2>ATT&amp;CK techniques</h2>
          </header>
          <table className="pg-table">
            <caption className="sr-only">ATT&amp;CK techniques {tool.name} covers</caption>
            <tbody>
              {tool.techniques.map((t) => (
                <tr key={t}>
                  <th scope="row">
                    <a href={attackUrl(t)} target="_blank" rel="noopener noreferrer" className="pg-in">
                      {t}
                    </a>
                  </th>
                  <td>{techniqueName(t)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}

      <section className="pg-end">
        <h2>Found a bug in {tool.name}?</h2>
        <p>
          Tell me. If it&apos;s a security problem, the disclosure policy says where to send it and what happens next.
        </p>
        <div className="pg-actions">
          <Link href="/security/" className="pg-btn">
            Disclosure policy
          </Link>
        </div>
      </section>
    </article>
  );
}
