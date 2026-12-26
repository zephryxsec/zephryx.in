import Link from 'next/link';
import CopyButton from '@/components/CopyButton';
import PageSignal from '@/components/PageSignal';
import SignalBand, { type Signal } from '@/components/SignalBand';
import Threshold from '@/components/Threshold';
import { getPublicTools } from '@/lib/arsenal';
import { attackUrl } from '@/lib/attack';
import { MAILBOXES, SERVICES_OPEN, SITE } from '@/lib/site';
import { hash } from '@/lib/waterfall';
import './home.css';

/**
 * The home page as a radio waterfall. Most of the band is noise, and each
 * signal on it is a part of the site. Below it, the same parts in plain text.
 */

/**
 * The attack, and the evidence it leaves for a defender. These are claims about
 * real log sources: check any change against documentation or a capture first.
 * `marks` is where its events sit in a drawing 100 wide. The page says it is drawn.
 */
const BOTH_SIDES = [
  {
    attack: 'Kerberoasting',
    marks: [22, 22.6, 23.1, 23.5, 24.2, 24.6, 25.3, 25.9, 26.4, 27, 27.8, 28.3, 29, 29.7],
    technique: 'T1558.003',
    source: 'Security 4769',
    evidence:
      'Service tickets for user-account SPNs. Encryption type 0x17 (RC4) is the loud version. RC4 is being phased out, so also alert on one account asking for many services in a short window.',
  },
  {
    attack: 'ADCS ESC1',
    marks: [41, 43.5],
    technique: 'T1649',
    source: 'CA 4886, 4887',
    evidence:
      'Needs CA auditing on. Compare the requester with the name in the certificate’s SAN. Older servers leave the SAN out of the event, so read it from the issued certificate.',
  },
  {
    attack: 'BloodHound collection',
    marks: Array.from({ length: 70 }, (_, i) => 30 + i * 0.32 + hash(i) * 0.3),
    technique: 'T1087.002',
    source: 'LDAP, Security 5145',
    evidence:
      'A burst of LDAP queries from one host. With detailed file share auditing on, 5145 shows the same host opening the srvsvc pipe on machine after machine to look for sessions.',
  },
  {
    attack: 'LSASS access',
    marks: [57],
    technique: 'T1003.001',
    source: 'Sysmon 10',
    evidence:
      'A process opening lsass.exe. Baseline what normally does that, then alert on what doesn’t belong.',
  },
  {
    attack: 'C2 over HTTPS',
    marks: Array.from({ length: 19 }, (_, i) => 4 + i * 5 + (hash(i + 9) - 0.5) * 1.7),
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
    id: 'writeups',
    title: 'Writeups',
  },
  {
    body: 'Written guides and free cheatsheets for the tools and attack paths worth learning first.',
    href: 'https://academy.zephryx.in/',
    id: 'academy',
    title: 'Academy',
  },
  {
    body: 'Penetration testing for startups and growing businesses: web and API, external network, Active Directory, detection review.',
    href: 'https://security.zephryx.in/services/',
    id: 'services',
    title: 'Services',
  },
] as const;

const contact = MAILBOXES.find((m) => m.purpose === 'General');
if (!contact) throw new Error('MAILBOXES has no General entry');
const CONTACT_ADDRESS: string = contact.address;

const TOOLS = getPublicTools();
const count = (n: number) => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][n] ?? String(n);

const SIGNALS: readonly Signal[] = [
  {
    kind: 'carrier', at: 0.075, name: 'About me', short: 'About', section: 'about',
    message: '23. SOC analyst by job. Pentester by passion.', href: '/whoami/', open: 'More about me',
  },
  {
    kind: 'fsk', at: 0.215, name: 'Writeups', short: 'Writeups', section: 'writeups',
    message: 'Boxes and investigations, dead ends included.', href: SITES[0].href, open: 'Open writeups',
  },
  {
    kind: 'chirp', at: 0.355, name: 'Academy', short: 'Academy', section: 'academy',
    message: 'Free guides and cheatsheets.', href: SITES[1].href, open: 'Open academy',
  },
  {
    kind: 'wide', at: 0.5, name: 'Services', short: 'Services', section: 'services',
    message: 'Penetration testing for startups and growing businesses.', href: SITES[2].href, open: 'Open services',
  },
  {
    kind: 'hop', at: 0.645, name: 'Tools', short: 'Tools', section: 'tools',
    message: `${count(TOOLS.length)} of them, open source.`, href: '/arsenal/', open: 'Open tools',
  },
  {
    kind: 'morse', at: 0.785, name: 'Contact', short: 'Contact', section: 'contact',
    message: `CQ CQ DE ZEPHRYX. ${CONTACT_ADDRESS}`, href: '/handshake/', open: 'Contact me',
  },
  {
    kind: 'quiet', at: 0.935, name: 'The quiet one', short: 'Noise', section: 'squelch',
    message: 'Most people stop at the loud signals. You checked the edge of the band.', href: '#squelch', open: 'What it means',
  },
];

/* ---- a made-up day of events for the threshold: two bell curves, the attacks a little odder ---- */
const QUIET = 3000;
const ATTACKS = 24;

function scores() {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const normal = () => Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random());
  const bins = 60;
  const fill = (n: number, middle: number) => {
    const out: number[] = Array(bins).fill(0);
    for (let i = 0; i < n; i++) {
      const at = Math.floor(((middle + normal() + 3.2) / 9.4) * bins);
      out[Math.max(0, Math.min(bins - 1, at))]++;
    }
    return out;
  };
  return { quiet: fill(QUIET, 0), attacks: fill(ATTACKS, 2.7) };
}

/** An attack's events over time, above some background activity. */
function Trace({ marks, seed }: { marks: readonly number[]; seed: number }) {
  return (
    <svg viewBox="0 0 1000 92" preserveAspectRatio="none" aria-hidden="true">
      <path
        className="sg-bg"
        d={Array.from({ length: 90 }, (_, i) => `M${Math.floor(hash(i + seed * 97) * 1000)} 92v-${(6 + hash(i * 3) * 14).toFixed(1)}`).join('')}
      />
      <path className="sg-hit" d={marks.map((x) => `M${(x * 10).toFixed(1)} 92v-78`).join('')} />
    </svg>
  );
}

export default function HomePage() {
  return (
    <div className="sg">
      <noscript>
        <style>{'.sg-js, .sg-strip { display: none !important; } .sg-hero { height: auto !important; min-height: 60svh; }'}</style>
      </noscript>

      <SignalBand signals={SIGNALS} start={0.365}>
        <h1>Most of it is noise. Tune in.</h1>
        <p>
          I&apos;m {SITE.name}, a SOC analyst by job and a pentester by passion. Both come down to finding the few
          signals that matter. {count(SIGNALS.length)} are on this band.
        </p>
      </SignalBand>

      <section className="sg-me" id="about" data-spy="">
        <div className="sg-pic">
          <PageSignal kind="carrier" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/whoami/portrait.webp"
            alt={`Illustrated portrait of ${SITE.name} holding a mug`}
            width={1000}
            height={1000}
            loading="lazy"
          />
        </div>
        <div>
          <h2>I listen for a living.</h2>
          <p>
            I&apos;m 23. I work as a SOC analyst, and penetration testing is my passion outside the job, Active
            Directory mostly. I break things in the lab, then write up exactly how, with the dead ends still in.
          </p>
          <p>
            Where I can, I publish the detection next to the attack, because I go back afterwards and ask what would
            have caught me.
          </p>
          <Link href="/whoami/" className="sg-in">
            More about me
          </Link>
        </div>
      </section>

      <div className="sg-net">
        {SITES.map((s) => (
          // The id is not on the link: Next focuses the target of a jump, and focusing a link stops the scroll short.
          <div key={s.id} id={s.id} data-spy="">
            <a href={s.href} target="_blank" rel="noopener noreferrer external">
              <h2>{s.title}</h2>
              <p>{s.body}</p>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        ))}
      </div>

      <section className="sg-sq" id="squelch" data-spy="">
        <h2>Every detection rule is a slider</h2>
        <p>
          Here are {QUIET.toLocaleString('en')} harmless events in black and {ATTACKS} attacks in red, scored by how odd
          they look. Set the bar low and you drown in false alarms. Set it high and the quiet attack walks past.
          <span className="sg-js"> Move it and see.</span>
        </p>
        <Threshold {...scores()} />
        <p>The scores are simulated. The trade-off is the real one.</p>
      </section>

      <section className="sg-sides" id="work" data-spy="">
        <h2>What each attack sounds like</h2>
        <ol>
          {BOTH_SIDES.map((s, i) => (
            <li key={s.attack}>
              <div>
                <h3>{s.attack}</h3>
                <p className="sg-src">
                  <a href={attackUrl(s.technique)} target="_blank" rel="noopener noreferrer external">
                    {s.technique}
                    <span className="sr-only"> on MITRE ATT&amp;CK (opens in a new tab)</span>
                  </a>
                  <span>{s.source}</span>
                </p>
                <p>{s.evidence}</p>
              </div>
              <Trace marks={s.marks} seed={i + 1} />
            </li>
          ))}
        </ol>
        <p>Red marks are the attack&apos;s events over time, drawn to show the shape. They are not captured data.</p>
      </section>

      <section className="sg-caps" id="caps" data-spy="">
        <h2>What I work on</h2>
        <ol>
          {CAPABILITIES.map((c) => (
            <li key={c.title}>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
              <ul>
                {c.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section className="sg-tools" id="tools" data-spy="">
        <h2>Tools</h2>
        <ul>
          {TOOLS.map((t) => (
            <li key={t.id}>
              <Link href={`/arsenal/${t.id}/`}>
                <h3>{t.name}</h3>
                <span>
                  {t.language}, {t.status}
                </span>
                <p>{t.tagline}.</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="sg-send" id="contact" data-spy="">
        <h2>Transmit</h2>
        <p>
          {SERVICES_OPEN
            ? "I'm taking penetration testing work. Tell me what you're trying to solve."
            : 'Talks, collaboration, research.'}
        </p>
        <p className="sg-mail">{CONTACT_ADDRESS}</p>
        <div className="sg-actions">
          <Link href="/handshake/" className="sg-btn">
            Contact me
          </Link>
          <CopyButton value={CONTACT_ADDRESS}>Copy the address</CopyButton>
        </div>
      </section>
    </div>
  );
}
