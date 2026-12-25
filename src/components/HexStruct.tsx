'use client';

import { Fragment, useState } from 'react';
import { hex, printable } from '@/lib/hexdump';

export type StructField = { offset: number; type: string; value: string; bytes: number[] };

const WIDTH = 16;

/** A packed C struct and its raw bytes. Pointing at a field lights up its bytes, and the other way round. */
export default function HexStruct({ fields }: { fields: StructField[] }) {
  const [on, setOn] = useState<number | null>(null);
  const raw = fields.flatMap((f, field) => f.bytes.map((byte) => ({ byte, field })));
  const rows = Array.from({ length: Math.ceil(raw.length / WIDTH) }, (_, i) => raw.slice(i * WIDTH, (i + 1) * WIDTH));

  return (
    <div className="hx-struct" onPointerLeave={() => setOn(null)}>
      <table>
        <caption className="sr-only">Who I am, as the fields of a packed C struct</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Offset</th>
            <th scope="col">Field</th>
            <th scope="col">Value</th>
          </tr>
        </thead>
        <tbody>
          {fields.map((f, i) => (
            <tr key={f.type} className={on === i ? 'is-on' : ''} onPointerEnter={() => setOn(i)}>
              <td>0x{hex(f.offset)}</td>
              <td>{f.type}</td>
              <td>{f.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <pre aria-hidden="true">
        {rows.map((row, r) => (
          <Fragment key={r}>
            {`${hex(r * WIDTH, 4)}  `}
            {Array.from({ length: WIDTH }, (_, c) => (
              <Fragment key={c}>
                {row[c] ? (
                  <span className={row[c].field === on ? 'is-on' : ''} onPointerEnter={() => setOn(row[c].field)}>
                    {hex(row[c].byte)}
                  </span>
                ) : (
                  '  '
                )}
                {c === WIDTH / 2 - 1 ? '  ' : ' '}
              </Fragment>
            ))}
            {` ${row.map((x) => printable(x.byte)).join('')}\n`}
          </Fragment>
        ))}
      </pre>
    </div>
  );
}
