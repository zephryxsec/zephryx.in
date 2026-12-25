import Link from 'next/link';
import CopyButton from '@/components/CopyButton';
import HexInspector from '@/components/HexInspector';
import HexName from '@/components/HexName';
import HexPortrait from '@/components/HexPortrait';
import HexStruct, { type StructField } from '@/components/HexStruct';
import { getPublicTools } from '@/lib/arsenal';
import { attackUrl } from '@/lib/attack';
import { bytesOf, hex } from '@/lib/hexdump';
import { MAILBOXES, SERVICES_OPEN, SITE } from '@/lib/site';
import './home.css';

/**
 * The home page as a hexdump of itself: a section table like the one in an ELF
 * file, and every line of text at its real byte offset. Offsets and sizes are
 * counted here at build time from the text the page prints. HexInspector shows
 * the bytes of whatever line the visitor points at.
 */

/**
 * The attack, and the evidence it leaves for a defender. These are claims about
 * real log sources: check any change against documentation or a capture first.
 */
const BOTH_SIDES = [
  {
    attack: 'Kerberoasting',
    technique: 'T1558.003',
    source: 'Security 4769',
    evidence:
      'Service tickets for user-account SPNs. Encryption type 0x17 (RC4) is the loud version. RC4 is being phased out, so also alert on one account asking for many services in a short window.',
  },
  {
    attack: 'ADCS ESC1',
    technique: 'T1649',
    source: 'CA 4886, 4887',
    evidence:
      'Needs CA auditing on. Compare the requester with the name in the certificate’s SAN. Older servers leave the SAN out of the event, so read it from the issued certificate.',
  },
  {
    attack: 'BloodHound collection',
    technique: 'T1087.002',
    source: 'LDAP, Security 5145',
    evidence:
      'A burst of LDAP queries from one host. With detailed file share auditing on, 5145 shows the same host opening the srvsvc pipe on machine after machine to look for sessions.',
  },
  {
    attack: 'LSASS access',
    technique: 'T1003.001',
    source: 'Sysmon 10',
    evidence:
      'A process opening lsass.exe. Baseline what normally does that, then alert on what doesn’t belong.',
  },
  {
    attack: 'C2 over HTTPS',
    technique: 'T1071.001',
    source: 'Zeek conn.log',
    evidence:
      'Connections to one destination at a steady interval. Jitter blurs the gaps, but the rhythm still shows.',
  },
] as const;

const CAPABILITIES = [
  {
    title: 'Active Directory',
    body: "Where most of my work goes, because it's where most real intrusions go. Kerberos abuse, bad ACLs, delegation nobody remembers configuring, and ADCS templates that were never locked down.",
    items: ['Kerberoasting & delegation', 'ADCS escalation (ESC1-8)', 'BloodHound path analysis'],
  },
  {
    title: 'Adversary emulation',
    body: 'Replaying real threat-actor tradecraft in the lab (infrastructure, payload, access, objective) and mapping the whole run back to ATT&CK so it reads as something you can act on.',
    items: ['C2 infrastructure & OPSEC', 'Payload development', 'AV / EDR evasion'],
  },
  {
    title: 'Closing the loop',
    body: "Then I go back to the console and work out how much of it I'd actually have caught. It's the reason I know which of my own attacks were loud.",
    items: ['Detection engineering', 'Hypothesis-driven hunting', 'Rule tuning & validation'],
  },
] as const;

/**
 * The three sibling sites. Services is listed whether or not SERVICES_OPEN is
 * set: this is a map of the network, not a sales prompt.
 */
const SITES = [
  {
    body: 'Boxes and investigations written up, dead ends included, plus the Sigma rules and ATT&CK coverage board.',
    href: 'https://writeups.zephryx.in/',
    host: 'writeups.zephryx.in',
  },
  {
    body: 'Written guides and free cheatsheets for the tools and attack paths worth learning first.',
    href: 'https://academy.zephryx.in/',
    host: 'academy.zephryx.in',
  },
  {
    body: 'Penetration testing for startups and growing businesses: web and API, external network, Active Directory, detection review.',
    href: 'https://security.zephryx.in/services/',
    host: 'security.zephryx.in',
  },
] as const;

const contact = MAILBOXES.find((m) => m.purpose === 'General');
if (!contact) throw new Error('MAILBOXES has no General entry');
const CONTACT_ADDRESS: string = contact.address;

/** A small puzzle: one-byte XOR. The answer is deliberately not written down here. */
const LEFTOVER =
  '6D 67 6F 4C 45 52 56 53 68 43 5F 52 68 55 4E 43 52 44 68 59 58 43 68 43 5F 52 68 47 56 50 52 4A';

/* ------------------------------------------------------------- the struct */

const FIELDS: ReadonlyArray<[name: string, value: string | number]> = [
  ['handle', SITE.name],
  ['age', 23],
  ['day_job', 'SOC analyst'],
  ['passion', 'penetration testing'],
  ['since', '8th standard'],
  ['based', 'India, remote'],
];

/** Lay the fields out back to back: strings with their null terminator, the number in one byte. */
function pack(): StructField[] {
  let offset = 0;
  return FIELDS.map(([name, value]) => {
    const bytes = typeof value === 'number' ? [value] : [...bytesOf(value), 0];
    const field = {
      offset,
      type: typeof value === 'number' ? `uint8_t ${name}` : `char ${name}[${bytes.length}]`,
      value: typeof value === 'number' ? String(value) : `"${value}"`,
      bytes,
    };
    offset += bytes.length;
    return field;
  });
}

const STRUCT = pack();
const STRUCT_SIZE = STRUCT.reduce((n, f) => n + f.bytes.length, 0);

/* ----------------------------------------------------------- the sections */

type Kind = 'text' | 'head' | 'item' | 'host' | 'tool' | 'ref';
type Line = { kind: Kind; text: string; href?: string };
type Section = { id: string; title: string; about: string; lines: Line[] };

const SECTIONS: readonly Section[] = [
  {
    id: 'data',
    title: 'struct operator',
    about: `Who I am, packed into ${STRUCT_SIZE} bytes, then in words`,
    lines: [
      {
        kind: 'text',
        text: "I'm 23. I work as a SOC analyst, and penetration testing is my passion outside the job, Active Directory mostly. I break things in the lab, then write up exactly how, with the dead ends still in.",
      },
      {
        kind: 'text',
        text: 'Where I can, I publish the detection next to the attack, because I go back afterwards and ask what would have caught me.',
      },
      { kind: 'ref', text: 'More about me', href: '/whoami/' },
    ],
  },
  {
    id: 'text',
    title: 'What I do',
    about: 'What I spend my own time on',
    lines: CAPABILITIES.flatMap((c): Line[] => [
      { kind: 'head', text: c.title },
      { kind: 'text', text: c.body },
      ...c.items.map((text): Line => ({ kind: 'item', text })),
    ]),
  },
  {
    id: 'rodata',
    title: 'What it leaves behind',
    about: 'Attacks I practise, and the log each one shows up in',
    lines: BOTH_SIDES.flatMap((s): Line[] => [
      { kind: 'head', text: s.attack },
      { kind: 'ref', text: s.technique, href: attackUrl(s.technique) },
      { kind: 'item', text: s.source },
      { kind: 'text', text: s.evidence },
    ]),
  },
  {
    id: 'dynamic',
    title: 'Linked against',
    about: 'The three sites this one links to',
    lines: SITES.flatMap((s): Line[] => [
      { kind: 'host', text: s.host, href: s.href },
      { kind: 'text', text: s.body },
    ]),
  },
  {
    id: 'symtab',
    title: "Tools I've shipped",
    about: 'Small, single-purpose, open source',
    lines: getPublicTools().flatMap((t): Line[] => [
      { kind: 'tool', text: t.name, href: `/arsenal/${t.id}/` },
      { kind: 'text', text: `${t.tagline}. ${t.language}, ${t.status}.` },
    ]),
  },
];

/** Number every line. The struct sits at the very start of `.data`. */
function layOut() {
  let at = 0;
  return SECTIONS.map((section) => {
    const start = at;
    if (section.id === 'data') at += STRUCT_SIZE;
    const lines = section.lines.map((line) => {
      const offset = at;
      at += bytesOf(line.text).length;
      return { ...line, offset };
    });
    return { ...section, lines, start, size: at - start };
  });
}

const LAYOUT = layOut();

function DumpLine({ kind, text, href, offset }: Line & { offset: number }) {
  const line = {
    className: `hx-b hx-b--${kind}`,
    'data-offset': offset,
    'data-label': hex(offset, 8),
  };
  const body = <span data-text="">{text}</span>;
  if (kind === 'head') return <h3 {...line}>{body}</h3>;
  if (!href) return <p {...line}>{body}</p>;
  const external = href.startsWith('https://');
  return (
    <p {...line}>
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer external">
          {body}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ) : (
        <Link href={href}>{body}</Link>
      )}
    </p>
  );
}

export default function HomePage() {
  return (
    <div className="hx">
      <noscript>
        <style>{'.hx-js { display: none !important; }'}</style>
      </noscript>

      <section className="hx-hero">
        <div className="hx-hero__text">
          <HexName name={SITE.name} />
          <p className="hx-intro">
            SOC analyst by job, pentester by passion. That&apos;s my name in {bytesOf(SITE.name).length + 1}{' '}
            bytes, null terminator included. The rest of me is below, at its real offsets.
          </p>
          <div className="hx-actions">
            <Link href="#data" className="hx-btn">
              Read the struct
            </Link>
            <Link href="/handshake/" className="hx-link">
              Contact me
            </Link>
          </div>
        </div>
        <HexPortrait alt={`Illustrated portrait of ${SITE.name} holding a mug`} />
      </section>

      <div className="hx-toc">
        <table>
          <caption className="sr-only">Sections of this page</caption>
          <thead>
            <tr>
              <th scope="col">Section</th>
              <th scope="col">Offset</th>
              <th scope="col">Bytes</th>
              <th scope="col">What&apos;s in it</th>
            </tr>
          </thead>
          <tbody>
            {LAYOUT.map((s) => (
              <tr key={s.id}>
                <td>
                  <Link href={`#${s.id}`}>.{s.id}</Link>
                </td>
                <td>{hex(s.start, 8)}</td>
                <td>{s.size.toLocaleString('en')}</td>
                <td>{s.about}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="hx-wrap">
        <div id="hx-lines">
          {LAYOUT.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`}>
              <p className="hx-sect" aria-hidden="true">
                .{s.id}
              </p>
              <h2 id={`${s.id}-title`}>{s.title}</h2>
              {s.id === 'data' ? <HexStruct fields={STRUCT} /> : null}
              {s.lines.map((line) => (
                <DumpLine key={line.offset} {...line} />
              ))}
            </section>
          ))}
        </div>
        <HexInspector />
      </div>

      <div className="hx-end">
        <section>
          <h2>{LEFTOVER.split(' ').length} bytes left over</h2>
          <p>
            Single-byte XOR. The plaintext starts with <code>{'ZPX{'}</code> and closes with a brace. Mail me what it
            says.
          </p>
          <pre>{LEFTOVER}</pre>
          <div className="hx-actions">
            <CopyButton value={LEFTOVER}>Copy the bytes</CopyButton>
          </div>
        </section>
        <section>
          <h2>{CONTACT_ADDRESS}</h2>
          <p>
            {SERVICES_OPEN
              ? "I'm taking penetration testing work. Tell me what you're trying to solve."
              : 'Talks, collaboration, research. Or the flag.'}
          </p>
          <div className="hx-actions">
            <Link href="/handshake/" className="hx-btn">
              Contact me
            </Link>
            <CopyButton value={CONTACT_ADDRESS}>Copy the address</CopyButton>
          </div>
        </section>
      </div>
    </div>
  );
}
