import CopyValue from '@/components/CopyValue';
import type { Tool } from '@/lib/arsenal';
import { attackUrl } from '@/lib/attack';

/** What a tool is, how to get it, and what it really printed or caught. */
export default function ToolProof({ tool: t }: { tool: Tool }) {
  const install = t.install ?? `git clone ${t.repo}`;
  return (
    <>
      <p>{t.description}</p>
      <div className="pg-cmd">
        <code>{install}</code>
        <CopyValue value={install} label={`the ${t.name} install command`} />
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
                  <a
                    className="pg-in"
                    href={attackUrl(id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontWeight: 400 }}
                  >
                    {id}
                  </a>
                </th>
                <td>{result}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </>
  );
}
