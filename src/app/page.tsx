import Link from 'next/link';
import PayloadBox from '@/components/PayloadBox';
import VisitorCount from '@/components/VisitorCount';
import VisitorLog from '@/components/VisitorLog';
import VisitorReport from '@/components/VisitorReport';
import { getPublicTools } from '@/lib/arsenal';
import { attackUrl } from '@/lib/attack';
import { MAILBOXES, SERVICES_OPEN, SITE } from '@/lib/site';
import './home.css';

/**
 * The home page watches its visitor the way a SOC watches a host, and shows
 * them the log. The page itself is static; VisitorLog, PayloadBox and
 * VisitorReport are the client parts and share src/lib/visitorLog.ts.
 *
 * `data-section` names a block for the log and the report.
 * `data-technique` is set only where the visitor's action really is that
 * ATT&CK technique.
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
    title: 'Writeups',
    body: 'Boxes and investigations written up, dead ends included, plus the Sigma rules and ATT&CK coverage board.',
    href: 'https://writeups.zephryx.in/',
    host: 'writeups.zephryx.in',
  },
  {
    title: 'Academy',
    body: 'Written guides and free cheatsheets for the tools and attack paths worth learning first.',
    href: 'https://academy.zephryx.in/',
    host: 'academy.zephryx.in',
  },
  {
    title: 'Services',
    body: 'Penetration testing for startups and growing businesses: web and API, external network, Active Directory, detection review.',
    href: 'https://security.zephryx.in/services/',
    host: 'security.zephryx.in',
  },
] as const;

const general = MAILBOXES.find((m) => m.purpose === 'General');
if (!general) throw new Error('MAILBOXES has no General entry');
const CONTACT_ADDRESS: string = general.address;

export default function HomePage() {
  return (
    <div className="lg">
      {/* Nothing here can see anybody without JavaScript, so don't claim to. */}
      <noscript>
        <style>{'.lg-js { display: none !important; } :root { --rail: 0px; }'}</style>
      </noscript>

      <section className="lg-in lg-hero" data-section="home">
        <h1>You opened my site. I logged it.</h1>
        <p className="lg-live">
          <VisitorCount />
          I&apos;m {SITE.name}, a SOC analyst by job and a pentester by passion.
        </p>
        <noscript>
          <p className="lg-live">
            JavaScript is off, so this page can&apos;t watch you. Good habit. Everything below still works.
          </p>
        </noscript>
        <PayloadBox />
      </section>

      <section data-section="about" data-technique="T1589">
        <div className="lg-in lg-who">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/whoami/operator-720.webp"
            alt={`Illustrated portrait of ${SITE.name} holding a mug`}
            width={720}
            height={720}
            loading="lazy"
            decoding="async"
          />
          <div>
            <h2>Both sides of the same attack</h2>
            <p>
              I&apos;m 23. I work as a SOC analyst, and penetration testing is my passion outside the job,
              Active Directory mostly. I break things in the lab, then write up exactly how, with the dead
              ends still in.
            </p>
            <p>
              Where I can, I publish the detection next to the attack, because I go back afterwards and ask
              what would have caught me.
            </p>
            <p>
              <Link href="/whoami/" className="lg-link">
                More about me
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="lg-sides" data-section="attack and evidence">
        <div className="lg-sides__row lg-sides__top">
          <h2>What I run</h2>
          <h2>What it leaves behind</h2>
        </div>
        {BOTH_SIDES.map((s) => (
          <div key={s.technique} className="lg-sides__row">
            <div>
              <h3>{s.attack}</h3>
              <a
                href={attackUrl(s.technique)}
                target="_blank"
                rel="noopener noreferrer external"
                data-log={`${s.technique} on attack.mitre.org`}
              >
                {s.technique}
                <span className="sr-only"> on attack.mitre.org, opens in a new tab</span>
              </a>
            </div>
            <p>
              <b>{s.source}</b>
              {s.evidence}
            </p>
          </div>
        ))}
      </section>

      <section data-section="what I do">
        <div className="lg-in">
          <h2>What I do</h2>
          <p className="lg-lead">Three things my week goes on, roughly in order of how much of it they eat.</p>
          {CAPABILITIES.map((c) => (
            <div key={c.title} className="lg-cap">
              <h3>{c.title}</h3>
              <div>
                <p>{c.body}</p>
                <ul>
                  {c.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section data-section="network">
        <div className="lg-in">
          <h2>Where the work lives</h2>
          <ul className="lg-net">
            {SITES.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noopener noreferrer external" data-log={s.title}>
                  <b>{s.title}</b>
                  <span>
                    {s.body}
                    <em>{s.host}</em>
                    <span className="sr-only">Opens in a new tab</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section data-section="tools">
        <div className="lg-in">
          <h2>Tools I&apos;ve shipped</h2>
          <p className="lg-lead">Small, single-purpose, open source.</p>
          <ul className="lg-tools">
            {getPublicTools().map((t) => (
              <li key={t.id}>
                <Link href={`/arsenal/${t.id}/`} data-log={t.name}>
                  <span className="lg-tools__head">
                    <b>{t.name}</b>
                    <small data-status={t.status}>{t.status}</small>
                  </span>
                  <span>{t.tagline}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="lg-report" data-section="contact">
        <div className="lg-in">
          <h2 className="lg-js">Here&apos;s the report on you</h2>
          <noscript>
            <h2>Get in touch</h2>
          </noscript>
          <p className="lg-lead lg-js">
            Written from what this page just watched you do. It stays in this tab unless you send it to me
            yourself.
          </p>
          {SERVICES_OPEN ? (
            <p className="lg-lead">
              I&apos;m taking penetration testing work. Tell me what you&apos;re trying to solve and we&apos;ll
              figure out if I&apos;m the right fit.
            </p>
          ) : null}
          <VisitorReport email={CONTACT_ADDRESS}>
            <Link href="/handshake/" className="lg-btn">
              Contact me
            </Link>
          </VisitorReport>
        </div>
      </section>

      <VisitorLog />
    </div>
  );
}
