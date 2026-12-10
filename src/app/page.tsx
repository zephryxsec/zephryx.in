import Link from 'next/link';
import TypeCycle from '@/components/TypeCycle';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import HeroStage from '@/components/HeroStage';
import TiltCard from '@/components/TiltCard';
import GlowLink from '@/components/GlowLink';
import DecryptName from '@/components/DecryptName';
import { publicToolCount } from '@/lib/arsenal';
import { SERVICES_OPEN, SITE } from '@/lib/site';

const ROLES = [
  'penetration_tester',
  'ad_attack_paths',
  'adversary_emulation',
  'initial_access_dev',
  'threat_hunter',
] as const;

/**
 * `tools shipped` is derived from the content it links to rather than typed in,
 * so the front page can never claim a number the rest of the site cannot show.
 * That principle is what ruled out the stat this replaced — an engagement count
 * no reader could check and no page could back up.
 *
 * The writeup and detection counts that used to sit here are deliberately gone
 * rather than hardcoded: that content lives on writeups.zephryx.in now, and a
 * number this site cannot recount from its own files is exactly the kind of
 * claim the rule above exists to prevent. The research card below links to the
 * site that can count them.
 */
const STATS: ReadonlyArray<{ value: string; label: string; href?: string }> = [
  { value: '150+', label: 'boxes rooted' },
  { value: String(publicToolCount()), label: 'tools shipped', href: '/arsenal/' },
];

/**
 * The three sibling sites, linked straight under the hero now that the hero's
 * right column carries the portrait. Services is listed unconditionally, unlike
 * the nav and footer: this strip is a map of the network, not a sales prompt.
 */
const NETWORK_STRIP = [
  {
    tag: '01',
    label: 'Research',
    title: 'Writeups',
    body: 'Boxes and engagements written up, dead ends included — plus the Sigma rules and ATT&CK coverage board.',
    href: 'https://writeups.zephryx.in/',
    host: 'writeups.zephryx.in',
  },
  {
    tag: '02',
    label: 'Education',
    title: 'Academy',
    body: 'Hands-on offensive security tracks and free cheatsheets for the tools that show up in almost every engagement.',
    href: 'https://academy.zephryx.in/',
    host: 'academy.zephryx.in',
  },
  {
    tag: '03',
    label: 'Commercial',
    title: 'Services',
    body: 'Penetration testing for startups and growing businesses — web, network, cloud, Active Directory.',
    href: 'https://security.zephryx.in/services/',
    host: 'security.zephryx.in',
  },
] as const;

const CAPABILITIES = [
  {
    tag: 'AD',
    title: 'Active Directory',
    body: "Where most of my work goes, because it's where most real intrusions go. Kerberos abuse, bad ACLs, delegation nobody remembers configuring, and ADCS templates that were never locked down.",
    items: ['Kerberoasting & delegation', 'ADCS escalation (ESC1-8)', 'BloodHound path analysis'],
  },
  {
    tag: 'ATK',
    title: 'Adversary Emulation',
    body: "Replaying real threat-actor tradecraft in the lab — infrastructure, payload, access, objective — and mapping the whole run back to ATT&CK afterwards so it reads as something you can act on rather than a war story.",
    items: ['C2 infrastructure & OPSEC', 'Payload development', 'AV / EDR evasion'],
  },
  {
    tag: 'DEF',
    title: 'Closing the Loop',
    body: "Then I go back to the console and work out how much of it I'd actually have caught. Time on the defensive side is what makes this half possible, and it's the reason I know which of my own attacks were loud.",
    items: ['Detection engineering', 'Hypothesis-driven hunting', 'Rule tuning & validation'],
  },
];

export default function HomePage() {

  return (
    <>
      {/* ============================= HERO ============================= */}
      <HeroStage className="relative flex min-h-screen items-center overflow-hidden px-5 pt-24 pb-16 sm:px-8">
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          {/* left: the hook */}
          <div className="anim-rise">
            <div className="mb-6 inline-flex items-center gap-2 border border-line bg-abyss/60 px-3 py-1.5 font-mono text-[11px] tracking-wider text-ink-dim backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
              </span>
              {SERVICES_OPEN ? 'AVAILABLE FOR PENETRATION TESTING WORK' : 'RESEARCH & LAB WORK'}
            </div>

            <p className="mb-4 font-mono text-sm text-ink-dim">
              <span className="text-red-blood">$</span> ./initialize --pentester
            </p>

            <h1 className="font-mono text-5xl font-bold leading-[0.95] tracking-tight text-ink sm:text-7xl">
              <DecryptName text={SITE.name} />
            </h1>

            <div className="mt-5 flex min-h-[1.75rem] items-center font-mono text-lg text-ink-dim sm:text-xl">
              <span className="text-ink-faint">role://</span>
              <span className="ml-1">
                <TypeCycle phrases={ROLES} />
              </span>
            </div>

            <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-dim">
              I'm 23, and I break into things — <span className="text-ink">Active
              Directory</span> mostly — then write up exactly how, with the dead ends
              still in. Penetration testing started as the thing I did instead of
              sleeping and turned into the work. Every way in I publish has a detection
              next to it, because I go back afterwards and ask what would have caught me.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/whoami/"
                className="clip-tab group relative overflow-hidden border border-red-deep bg-red-core px-6 py-3 font-mono text-sm font-medium text-void transition-all duration-300 hover:shadow-[0_0_30px_-4px_rgba(255,45,75,0.8)]"
              >
                <span className="relative z-10">./whoami</span>
              </Link>
              <a
                href="https://writeups.zephryx.in/"
                target="_blank"
                rel="noopener noreferrer external"
                className="group flex items-center gap-2 px-2 py-3 font-mono text-sm text-ink-dim transition-colors hover:text-red-blood"
              >
                read the research
                <span className="text-[11px] text-ink-faint transition-transform duration-300 group-hover:translate-x-0.5">
                  ↗ writeups.zephryx.in
                </span>
                <span className="sr-only"> — leaves zephryx.in, opens in a new tab</span>
              </a>
            </div>

            {/* stats */}
            <dl className="mt-12 grid max-w-xs grid-cols-2 gap-px border border-line bg-line">
              {STATS.map((s) => {
                const body = (
                  <>
                    <dt className="font-mono text-2xl font-bold text-red-blood text-glow">
                      {s.value}
                    </dt>
                    <dd className="mt-1 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                      {s.label}
                    </dd>
                  </>
                );
                return s.href ? (
                  <Link
                    key={s.label}
                    href={s.href}
                    className="bg-abyss/80 px-3 py-4 text-center transition-colors hover:bg-red-ash/20"
                  >
                    {body}
                  </Link>
                ) : (
                  <div key={s.label} className="bg-abyss/80 px-3 py-4 text-center">
                    {body}
                  </div>
                );
              })}
            </dl>
          </div>

          {/* right: portrait, framed like a terminal card. Desktop only: below lg
              the column is display:none and the <picture> below never fetches
              the file. The portrait lives on /whoami/ for phones. */}
          <div className="anim-rise hidden justify-center lg:flex lg:justify-end lg:pr-6" style={{ animationDelay: '0.15s' }}>
            <TiltCard className="w-[26rem]">
              <figure className="relative m-0 w-full p-3">
                {/* red bloom behind the card */}
                <div
                  className="tilt-bloom pointer-events-none absolute -inset-8 -z-10 opacity-60"
                  style={{ background: 'radial-gradient(closest-side, rgba(255,45,75,0.22), transparent 75%)' }}
                  aria-hidden
                />
                {/* HUD corner brackets */}
                {[
                  { pos: 'left-0 top-0 border-l-2 border-t-2', bx: 1, by: 1 },
                  { pos: 'right-0 top-0 border-r-2 border-t-2', bx: -1, by: 1 },
                  { pos: 'bottom-0 left-0 border-b-2 border-l-2', bx: 1, by: -1 },
                  { pos: 'bottom-0 right-0 border-b-2 border-r-2', bx: -1, by: -1 },
                ].map(({ pos, bx, by }) => (
                  <span
                    key={pos}
                    className={`tilt-bracket pointer-events-none absolute h-5 w-5 border-red-blood/80 ${pos}`}
                    style={{ '--bx': bx, '--by': by } as React.CSSProperties}
                    aria-hidden
                  />
                ))}

                <div className="panel clip-corner scanlines relative overflow-hidden">
                  <div className="flex items-center justify-between border-b border-line bg-void/60 px-3 py-2 font-mono text-[10px] tracking-wider text-ink-faint">
                    <span>// OPERATOR</span>
                    <span className="flex items-center gap-1.5 text-signal">
                      <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden />
                      ONLINE
                    </span>
                  </div>

                  <div className="duotone relative">
                    <picture>
                      <source media="(min-width: 1024px)" srcSet="/whoami/operator.webp" />
                      {/* 1x1 transparent GIF: what a phone "loads" instead of the portrait. */}
                      <img
                        src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                        alt={`Portrait of ${SITE.name}`}
                        width={1000}
                        height={1000}
                        fetchPriority="high"
                        className="block h-auto w-full"
                      />
                    </picture>
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-1/3 bg-gradient-to-t from-void/90 to-transparent"
                      aria-hidden
                    />
                    <div className="tilt-glare z-10" aria-hidden />
                  </div>

                  <figcaption className="flex items-center justify-between border-t border-line-hot bg-void/80 px-3 py-2.5 font-mono text-[11px]">
                    <span className="text-ink">
                      <span className="text-red-blood">$</span> whoami <span className="text-ink-faint">→</span>{' '}
                      {SITE.name.toLowerCase()}
                    </span>
                    <span className="text-[10px] tracking-wider text-signal">verified</span>
                  </figcaption>
                </div>
              </figure>
            </TiltCard>
          </div>
        </div>

        {/* scroll cue */}
        <div className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex">
          <span className="font-mono text-[10px] tracking-[0.3em] text-ink-faint">SCROLL</span>
          <span className="h-8 w-px bg-gradient-to-b from-red-blood/60 to-transparent" />
        </div>
      </HeroStage>

      {/* ========================= NETWORK STRIP ========================= */}
      <section className="relative mx-auto max-w-7xl px-5 pb-8 sm:px-8" aria-label="The zephryx network">
        <Reveal>
          <p className="mb-3 font-mono text-[11px] tracking-wider text-ink-faint">// THE ZEPHRYX NETWORK</p>
          <div className="grid gap-3 md:grid-cols-3">
            {NETWORK_STRIP.map((item) => (
              <GlowLink
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer external"
                className="panel clip-corner group flex items-start gap-4 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-red-deep/70 hover:box-glow"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-red-deep/50 bg-red-ash/20 font-mono text-xs font-bold tracking-wider text-red-blood">
                  {item.tag}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-sm font-semibold text-ink">{item.title}</span>
                    <span className="font-mono text-[10px] tracking-[0.2em] text-red-blood/70">
                      {item.label.toUpperCase()}
                    </span>
                  </span>
                  <span className="mt-1 block text-[12.5px] leading-snug text-ink-dim">{item.body}</span>
                  <span className="mt-2 block font-mono text-[11px] text-ink-faint transition-colors group-hover:text-red-blood">
                    ↗ {item.host}
                  </span>
                </span>
                <span className="sr-only">— opens {item.host} in a new tab</span>
              </GlowLink>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ========================= CAPABILITIES ========================= */}
      <section className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <Reveal>
          <SectionHeading
            index="01 / CAPABILITIES"
            title="what I do"
            sub="Three things my week goes on, roughly in order of how much of it they eat."
          />
        </Reveal>

        <div className="grid gap-5 md:grid-cols-3">
          {CAPABILITIES.map((cap, i) => (
            <Reveal key={cap.title} delay={i * 90}>
              <article className="panel clip-corner group h-full p-6 transition-all duration-400 hover:-translate-y-1.5 hover:border-red-deep/70 hover:box-glow">
                <div className="mb-5 flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center border border-red-deep/50 bg-red-ash/20 font-mono text-xs font-bold tracking-wider text-red-blood">
                    {cap.tag}
                  </span>
                  <span className="font-mono text-[11px] text-ink-faint">0{i + 1}</span>
                </div>
                <h3 className="font-mono text-lg font-semibold text-ink">{cap.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-dim">{cap.body}</p>
                <ul className="mt-5 space-y-2 border-t border-line pt-4">
                  {cap.items.map((item) => (
                    <li key={item} className="flex items-center gap-2 font-mono text-[12px] text-ink-dim">
                      <span className="text-red-blood">▸</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============================ RESEARCH ============================ */}
      {/* The writeups, the detection library and the ATT&CK board used to be
          rendered here from local content. They are a site of their own now, so
          this section introduces them and hands the reader over — the same job
          the Academy and Services cards do, rather than a second copy of an
          index that lives elsewhere. No counts: this site cannot recount them
          from its own files, and a number it cannot back up is exactly what the
          STATS rule above rules out. */}
      <section className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <Reveal>
          <SectionHeading
            index="02 / RESEARCH"
            title="the published work"
            sub="Boxes and engagements written up with the dead ends still in, the Sigma rules that came out of them, and a board showing which attacks I've actually gone back and written the detection for."
          />
        </Reveal>

        <Reveal>
          <a
            href="https://writeups.zephryx.in/"
            target="_blank"
            rel="noopener noreferrer external"
            className="panel clip-corner group flex flex-col gap-8 p-8 transition-all duration-400 hover:-translate-y-1.5 hover:border-red-deep/70 hover:box-glow sm:p-10 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="max-w-2xl">
              <span className="font-mono text-[11px] tracking-[0.2em] text-red-blood/80">
                SIBLING SITE — RESEARCH
              </span>
              <p className="mt-4 font-mono text-2xl font-semibold text-ink sm:text-3xl">
                writeups<span className="text-red-blood">.zephryx.in</span>
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink-dim">
                Everything I've published about breaking in and catching it, on its own
                domain so it has room to grow. Each attack is paired with the rule that
                would have caught it — and where no rule exists yet, the board says so
                rather than quietly leaving the cell blank.
              </p>

              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                {['writeups', 'detection rules', 'att&ck coverage board', 'search'].map((item) => (
                  <li key={item} className="flex items-center gap-2 font-mono text-[12px] text-ink-dim">
                    <span className="text-red-blood">▸</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <span className="inline-flex shrink-0 items-center gap-2 font-mono text-sm text-red-blood">
              open the research
              <span className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden>
                ↗
              </span>
            </span>
            <span className="sr-only">— leaves zephryx.in, opens in a new tab</span>
          </a>
        </Reveal>
      </section>
      {/* ============================= CTA ============================= */}
      <section className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <Reveal>
          <div className="panel clip-corner scanlines relative overflow-hidden p-10 text-center sm:p-16">
            <div
              className="pointer-events-none absolute inset-0 opacity-40"
              style={{
                background:
                  'radial-gradient(circle at 50% 0%, rgba(255,45,75,0.18), transparent 60%)',
              }}
            />
            <p className="relative font-mono text-sm text-red-blood/80">
              <span className="animate-blink">▌</span> connection_request --from you
            </p>
            <h2 className="relative mt-4 font-mono text-3xl font-bold tracking-tight text-ink sm:text-5xl">
              {SERVICES_OPEN ? (
                <>
                  Got something for me to <span className="text-red-blood text-glow">break</span>?
                </>
              ) : (
                <>
                  Talks, <span className="text-red-blood text-glow">collaboration</span>, research.
                </>
              )}
            </h2>
            {SERVICES_OPEN ? (
              <p className="relative mx-auto mt-5 max-w-xl text-ink-dim">
                A penetration test, someone to sanity-check your detection coverage,
                or just a talk for your team — tell me what you're actually
                trying to solve and we'll figure out if I'm the right fit.
              </p>
            ) : null}
            {/* One destination, one button. A second CTA pointing at
                /handshake/#channels used to be a real shortcut — the socials
                sat below the form and the mailbox rail. They now lead that
                page, so the anchor lands within a screen of the top and both
                buttons went to the same view. The anchor itself stays valid
                for anyone deep-linking it. */}
            <div className="relative mt-9 flex justify-center">
              <Link
                href="/handshake/"
                className="clip-tab border border-red-deep bg-red-core px-7 py-3.5 font-mono text-sm font-medium text-void transition-all hover:shadow-[0_0_30px_-4px_rgba(255,45,75,0.8)]"
              >
                Contact me
                <span className="ml-2 text-[11px] text-void/70" aria-hidden>
                  ./handshake --init
                </span>
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
