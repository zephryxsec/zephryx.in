'use client';

import { useState } from 'react';
import { bytesOf, hex } from '@/lib/hexdump';

const glyph = (b: number) => (b ? String.fromCharCode(b) : '\\0');

/** The name as the bytes that spell it, null terminator included. */
export default function HexName({ name }: { name: string }) {
  const bytes = [...bytesOf(name), 0];
  const [picked, setPicked] = useState(0);
  const b = bytes[picked];

  return (
    <>
      <h1>
        <span className="sr-only">{name}</span>
        <span className="hx-name" aria-hidden="true">
          {bytes.map((byte, i) => (
            <span key={i} className={byte ? '' : 'is-nul'} onPointerEnter={() => setPicked(i)}>
              <b>{hex(byte)}</b>
              <i>{glyph(byte)}</i>
            </span>
          ))}
        </span>
      </h1>
      <p className="hx-bits" aria-hidden="true">
        0x{hex(b)} = {b} = {b.toString(2).padStart(8, '0')} = {b ? glyph(b) : 'end of string'}
      </p>
    </>
  );
}
