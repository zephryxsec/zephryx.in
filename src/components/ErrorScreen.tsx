import Link from 'next/link';
import PageSignal from '@/components/PageSignal';
import ServerAnswer from '@/components/ServerAnswer';
import '@/app/pages.css';

type Action = { href: string; label: string };

/** Shared by the 404, 403 and 503 pages. The first action is the main one. */
export default function ErrorScreen({
  code,
  title,
  message,
  actions,
}: {
  code: number;
  title: string;
  message: string;
  actions: [Action, ...Action[]];
}) {
  const [main, ...rest] = actions;
  return (
    <div className="pg">
      <section className="pg-hero pg-hero--error">
        <PageSignal kind="noise" caption="Only noise on this one" />
        <p className="pg-code" aria-hidden="true">
          {code}
        </p>
        <h1>
          <span className="sr-only">Error {code}: </span>
          {title}
        </h1>
        <p className="pg-lede">{message}</p>
        <div className="pg-actions">
          <Link href={main.href} className="pg-btn">
            {main.label}
          </Link>
          {rest.map((a) => (
            <Link key={a.href} href={a.href} className="pg-in">
              {a.label}
            </Link>
          ))}
        </div>
      </section>
      <ServerAnswer code={code} />
    </div>
  );
}
