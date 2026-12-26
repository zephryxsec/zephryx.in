import type { Metadata } from 'next';
import Link from 'next/link';
import PageSignal from '@/components/PageSignal';
import { SITE } from '@/lib/site';
import { buildMetadata } from '@/lib/metadata';
import '../pages.css';

export const metadata: Metadata = buildMetadata({
  title: 'About',
  description:
    "A bit about me — how I got into this, what I actually work on day to day, the tools I reach for, and the rules I don't break for anyone.",
  path: '/whoami/',
});

const TIMELINE = [
  {
    year: '8th std',
    title: 'The first foothold',
    body: "One of the lab computers at school had a shared login everyone knew, and I got curious about what else I could get into with it. Nothing clever — I just kept poking around and staying up too late reading about what I'd stumbled into.",
  },
  {
    year: 'Teens',
    title: 'CTFs & a home lab',
    body: "Spent most of my free time after that on wargames and boot2root VMs, running a small pile of second-hand hardware I'd cobbled together. Lost count of how many boxes I rooted somewhere in the low hundreds.",
  },
  {
    year: 'Now',
    title: 'SOC by job, pentesting by passion',
    body: "I work as a SOC analyst. Outside the job it's penetration testing: labs, CTF boxes, AD attack paths and bug bounty. Nobody has to pay me for that part, which is more or less how it started.",
  },
  {
    year: 'Always',
    title: 'Writing the other half',
    body: "Watching what real intrusions look like — as opposed to what I assumed they'd look like — changed how I think about my own. So every way in I find, I go back and work out what would have caught it.",
  },
];

const FOCUS = [
  {
    title: 'Adversary Emulation',
    body: "Replaying a real intrusion chain end to end in the lab — initial access through to the objective — and mapping it to ATT&CK afterward so it's usable, not just a war story.",
  },
  {
    title: 'Active Directory',
    body: "Kerberos abuse, ACLs nobody's looked at in years, delegation someone set up for a project that ended in 2021, ADCS setups with ESC1 through ESC8 sitting wide open. I spend a lot of time here.",
  },
  {
    title: 'Initial Access',
    body: "Pretext design for phishing, payload dev, getting past AV/EDR. Honestly the quiet, boring path in usually beats whatever clever exploit I had planned.",
  },
  {
    title: 'Detection Engineering',
    body: "Sigma, KQL hunts, mapping coverage back to ATT&CK. I got tired of reading attacks that nobody ever built a detection for, so now I try to write the rule myself.",
  },
];

const SKILLS: ReadonlyArray<[string, string]> = [
  ['Penetration Testing', 'Methodology · exploitation · reporting'],
  ['Threat Hunting', 'Hypothesis-driven · Sigma · KQL'],
  ['Active Directory', 'Kerberos · ACLs · delegation · ADCS'],
  ['Initial Access', 'Phishing · payload dev · C2 · EDR evasion'],
  ['Web / API Exploitation', 'Authz flaws · SSRF · deserialisation'],
  ['Detection Engineering', 'ATT&CK mapping · rule tuning'],
  ['Cloud Attack Paths', 'Identity pivots · metadata · misconfig'],
  ['Malware Analysis', 'Static triage · sandboxing · unpacking'],
];

const STACK: ReadonlyArray<[string, string]> = [
  ['C2 / Post-Ex', 'Cobalt Strike · Sliver · Mythic · Havoc'],
  ['Recon', 'Amass · nuclei · httpx · BloodHound · Kerbrute'],
  ['Exploitation', 'Burp Suite Pro · Metasploit · impacket · ffuf'],
  ['Defence', 'Splunk · Elastic · Sentinel · Velociraptor · Zeek'],
  ['Rules & Intel', 'Sigma · YARA · Suricata · MISP · ATT&CK Navigator'],
  ['Code', 'Python · Go · PowerShell · C# · Rust · Bash'],
];

const ROE = [
  "I stay inside scope, full stop. If something interesting turns up outside it, it goes in the report as a recommendation, not something I actually touch.",
  "No written authorisation, no testing. I don't care how much of a hurry anyone's in.",
  "I'll prove a finding is real, but I stop short of actually causing the damage it's capable of. Screenshots and a clear explanation do the job.",
  "Anything I access during a test gets reported, kept to the minimum I actually needed, and deleted afterward.",
  "The report is the point. Getting a shell is just how I back up what it says.",
];

function Pairs({ rows, caption }: { rows: ReadonlyArray<[string, string]>; caption: string }) {
  return (
    <table className="pg-table">
      <caption className="sr-only">{caption}</caption>
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k}>
            <th scope="row">{k}</th>
            <td>{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function WhoamiPage() {
  return (
    <div className="pg">
      <section className="pg-me">
        <div className="pg-hero">
          <h1>Decoded</h1>
          <p className="pg-lede">
            The home page has me as a noisy signal. Here&apos;s the same person, cleaned up and in plain words: {SITE.name}, Zeph to most
            people, 23, working as a SOC analyst in India.
          </p>
        </div>
        <div className="pg-face">
          <PageSignal kind="carrier" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/whoami/portrait.webp"
            alt={`Illustrated portrait of ${SITE.name} holding a mug`}
            width={1000}
            height={1000}
            fetchPriority="high"
          />
        </div>
      </section>

      <section className="pg-row">
        <header>
          <h2>Who I am</h2>
        </header>
        <div>
          <p>
            It started in 8th standard with a shared school-lab login and a lot of free time. Somewhere along the way
            it turned from a thing I did after homework into an actual career, which still feels a little unreal to
            say out loud.
          </p>
          <p>
            My passion is penetration testing. It isn&apos;t my job, it&apos;s what I like to do outside it: in labs,
            on CTF boxes and in bug bounty programs. It started as the thing I did instead of sleeping, and it never
            stopped being that.
          </p>
          <p>
            The SOC is where I learned what actually gets noticed. So I try not to stop at the shell. If I find a way
            in, I also want to leave behind something that catches the next person who tries it.
          </p>
        </div>
      </section>

      <section className="pg-row">
        <header>
          <h2>How it happened</h2>
          <p>No bootcamp, no single big break. Just years of failing at things until they worked.</p>
        </header>
        <ol className="pg-list">
          {TIMELINE.map((t) => (
            <li key={t.year}>
              <b>{t.year}</b>
              <div>
                <h3>{t.title}</h3>
                <p>{t.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="pg-row">
        <header>
          <h2>Where my time goes</h2>
          <p>Give me a completely free week and this is probably still what I&apos;d be doing.</p>
        </header>
        <ul className="pg-list">
          {FOCUS.map((f) => (
            <li key={f.title} style={{ display: 'block' }}>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="pg-row">
        <header>
          <h2>What I work on</h2>
        </header>
        <Pairs rows={SKILLS} caption="Skills and what each one covers" />
      </section>

      <section className="pg-row">
        <header>
          <h2>What I work with</h2>
        </header>
        <Pairs rows={STACK} caption="Tools I use, by type of work" />
      </section>

      <section className="pg-row">
        <header>
          <h2>Rules I stick to</h2>
          <p>Without these, the offensive half of this is just a different word for the same crime.</p>
        </header>
        <ol className="pg-list pg-list--num">
          {ROE.map((rule, i) => (
            <li key={rule}>
              <b>{i + 1}</b>
              <p>{rule}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="pg-end">
        <h2>That&apos;s me. Your turn.</h2>
        <p>Read how I work in the writeups, or tell me what you&apos;re working on.</p>
        <div className="pg-actions">
          <Link href="/handshake/" className="pg-btn">
            Contact me
          </Link>
          <a href="https://writeups.zephryx.in/" className="pg-btn">
            Read the writeups
          </a>
        </div>
      </section>
    </div>
  );
}
