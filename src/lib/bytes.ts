const encoder = new TextEncoder();

/** The UTF-8 bytes of some text, so a stated size is counted and can't go stale. */
export const bytesOf = (text: string): number[] => Array.from(encoder.encode(text));
