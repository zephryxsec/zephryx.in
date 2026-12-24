/**
 * Detection rules for the payload box on the home page.
 *
 * The pattern shown to the visitor is the pattern that ran: `PayloadBox`
 * prints `pattern` straight from here, so the two cannot drift. Order matters,
 * the first match wins (a JNDI string would also match template injection).
 *
 * These are teaching rules, not a WAF. Input is matched in the visitor's own
 * tab and never leaves it.
 */
export type PayloadRule = { name: string; pattern: RegExp; fix: string };

export const PAYLOAD_RULES: readonly PayloadRule[] = [
  {
    name: 'SQL injection',
    pattern: /('|%27)\s*(or|and)\b.+=|union\s+(all\s+)?select|('|\d)\s*;?\s*--\s*$/i,
    fix: 'Parameterised queries. The regex only tells you someone knocked.',
  },
  {
    name: 'Path traversal',
    pattern: /(\.\.|%2e%2e)(\/|\\|%2f|%5c)|\/etc\/(passwd|shadow)/i,
    fix: 'Resolve the path, then check it is still inside the folder you meant to serve.',
  },
  {
    name: 'JNDI lookup',
    pattern: /\$\{\s*(jndi|lower|upper|env|::-)/i,
    fix: 'Patch Log4j. This string only matters where a vulnerable version logs it.',
  },
  {
    name: 'Cross-site scripting',
    pattern: /<\s*(script|img|svg|iframe)\b|\bon\w+\s*=|javascript:/i,
    fix: 'Encode output for the place it lands in, with a CSP as the second layer. This page prints your input as plain text, never as HTML.',
  },
  {
    name: 'Template injection',
    pattern: /\{\{.+\}\}|<%=|\$\{.+\}/,
    fix: 'Never build a template out of user input. Pass it in as data.',
  },
  {
    name: 'Command injection',
    pattern: /[;|&`]\s*(id|whoami|cat|curl|wget|nc|bash|sh|ping)\b|\$\(.+\)/i,
    fix: 'Call the program with an argument list. Keep the shell out of it.',
  },
];

export const SAMPLE_PAYLOADS = [
  "' OR 1=1--",
  '../../etc/passwd',
  '<script>alert(1)</script>',
  '${jndi:ldap://x/a}',
  '{{7*7}}',
] as const;

export function matchPayload(input: string): PayloadRule | undefined {
  return PAYLOAD_RULES.find((rule) => rule.pattern.test(input));
}

/**
 * The request part of the access-log line a web server would write if this had
 * been submitted as a GET form. URLSearchParams uses the same encoding as a
 * browser form, checked against real nginx log lines. 203.0.113.7 is from the
 * documentation range (RFC 5737), not the visitor's address.
 */
export function accessLogLine(input: string): string {
  return `203.0.113.7 "GET /?${new URLSearchParams({ q: input })} HTTP/1.1"`;
}
