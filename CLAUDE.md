# Working notes for this repo

Next.js 15 App Router, static export (`out/`) served by Cloudflare Workers.

This is the **portfolio hub** of a four-site network. It carries identity
(`/whoami/`), the tool and CVE arsenal (`/arsenal/`), the disclosure policy
(`/security/`) and contact (`/handshake/`) — and it introduces the three
sibling sites rather than duplicating them.

## What lives here, and what emphatically does not

| Site | Job |
|---|---|
| **zephryx.in** (this repo) | Portfolio, tooling & CVEs, contact |
| `zephryx-writeups` → writeups.zephryx.in | Writeups, Sigma detections, ATT&CK board, search |
| `zephryx-academy` → academy.zephryx.in | Training & cheatsheets |
| `Zephryx-Security` → security.zephryx.in | Penetration testing services |

Two migrations already happened, and both left the same rule behind: **don't
resurrect the route here.**

- **Cheatsheets** moved to `zephryx-academy`. Add new quick-reference material
  over there. `/cheatsheets/` and the old PDF links 301 to it.
- **The research corpus** — `/writeups/`, `/detections/`, `/matrix/` and
  `/search/` — moved to `zephryx-writeups`. They travelled as one unit because
  the coverage board reads both collections, search indexes both, and they
  cross-link each other. `MOVED_PREFIXES` in `worker/index.ts` 301s the old
  paths (and `/feed.xml`) to the new host, preserving the path verbatim, so
  every inbound link and search result still resolves. A new writeup goes in
  that repo; adding a `/writeups/` route back here would shadow the redirect.

`src/lib/arsenal.ts` deliberately stayed: it never fed the coverage
calculation or the search index, so it is portfolio proof-of-work rather than
research content. `src/lib/attack.ts` also stayed, but only its lookup half
(`attackUrl`, `techniqueName`) — the arsenal pages use it to name the
techniques a tool exercises. The coverage model went with the content it
reads.

The front page states figures only when it can recount them from this repo's
own files. It currently states none about the work: the only numbers on it are
the visitor's own events. The sibling sites are rows that link out, not stale
copies of indexes that live elsewhere.

## Anything a reader might copy gets a copy control

This is a standing rule, not a per-page decision. If a value on the page exists
so somebody can take it — a rule, a query, a command, an address, a
fingerprint, an identifier — it ships with a way to take it. Select-and-drag out
of a scrolling `<pre>` does not count.

The rule has two implementations, and only one of them still lives here:

- **Single values** — `<CopyValue value={…} label={…} />`, used next to the
  value rather than replacing it. This is what `/handshake/` and `/security/`
  use for mail addresses and the PGP fingerprint.
- **Fenced code blocks** — `codeBlockActions()` plus `<ProseBody />` moved to
  `zephryx-writeups` with the markdown pipeline they belong to. If this site
  ever renders markdown again, port them back rather than writing a third
  implementation; that repo's `CLAUDE.md` documents the `download: 'always'`
  vs `'named'` distinction.

Rules the implementation follows, worth keeping if you extend it:

- Controls are inert markup until the client component mounts (`CopyValue`
  returns `null` before mount). A reader without JavaScript sees the plain
  text, never a dead button.
- Every copy announces its result through a `role="status"` region, and the
  button label reverts after ~2s.
- Clipboard writes go through `copyText()` in `src/lib/browser.ts`, which falls
  back to a hidden textarea outside secure contexts. It is verified against the
  CSP in `public/_headers` — re-check if that policy tightens.
- Accent green and amber (`--color-signal`, `--color-warn`) are tuned for the
  dark backdrop. Outside a `.panel` they lose contrast on the light theme, so
  put result colour on the border and keep the text on an ink token.

## The home page logs its visitor

The home page shows visitors their own visit as a SOC would see it: an event
rail on the right (a bottom sheet below 1024px), a payload box with real
detection rules, and a report at the end. The owner picked this direction
("A, Logged") from eight mockups in December 2026.

- **Nothing is sent or stored, and the page says so.** `src/lib/visitorLog.ts`
  keeps events in memory only. No request, cookie, `localStorage` or analytics
  may be fed from it. If that ever changes, the sentence on the rail and the one
  above the report have to change in the same commit.
- **The rule shown is the rule that ran.** `src/lib/payloadRules.ts` is the only
  source for both. Input is rendered as text, never as HTML.
- **Don't stretch ATT&CK.** An event carries a technique only when the visitor's
  action really is that technique. Ids and names come from `src/lib/attack.ts`.
- **`BOTH_SIDES` in `src/app/page.tsx` makes claims about real log sources.**
  Check changes against vendor documentation or a capture. Two that are easy to
  get wrong: older CAs leave the SAN out of 4886/4887, and Kerberoasting is not
  only RC4 any more.
- The rail is dark in both themes. `home.css` moves the shared bar and footer
  aside with `body:has(.lg-soc)`, so `site-bar` and `site-foot` in `Nav.tsx` and
  `Footer.tsx` are load-bearing class names.
- Without JavaScript the page can't see anyone, so everything marked `lg-js` is
  hidden and a `<noscript>` line says why.

## Other things worth knowing

- The interactive terminal that used to sit in the homepage hero is gone.
  Don't resurrect it; see "The home page logs its visitor" for what replaced it.
- The build is the validator: `attackUrl()` throws on a technique id that is not
  in `src/lib/attack.ts`, so a typo in a tool or in `BOTH_SIDES` fails
  `npm run build`. The client-side log only calls `techniqueName()`, which falls
  back to the bare id, so check ids you pass to `record()` or `data-technique`
  by hand.
- `script-src` in `public/_headers` is a fallback. On HTML the Worker replaces
  that exact text with a per-response nonce (`withScriptNonce` in
  `worker/index.ts`), so edit the two together. Page revalidation is off for the
  same reason: a 304 would pair an old body with a new nonce.
- Accents are redefined for dark surfaces on the light theme in two places,
  `.panel` in `globals.css` and `.lg-soc` in `home.css`. A new dark surface needs
  the same, and axe can't see it: it skips text on a gradient.
- `npm run lint` is not usable — there's no ESLint config, so `next lint` drops
  into an interactive setup prompt. Use `npx tsc --noEmit` plus `npm run build`.
