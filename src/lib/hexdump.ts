/**
 * Byte helpers for the home page. Everything it states as an offset or a size
 * comes through here, from the text it prints, so the numbers can't go stale.
 */
const encoder = new TextEncoder();

export const bytesOf = (text: string): number[] => Array.from(encoder.encode(text));

export const hex = (n: number, width = 2): string => n.toString(16).toUpperCase().padStart(width, '0');

/** The character column of a dump: printable ASCII, a dot for the rest. */
export const printable = (byte: number): string =>
  byte > 31 && byte < 127 ? String.fromCharCode(byte) : '.';
