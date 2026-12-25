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
byte offsets and sizes counted from its own text. The sibling sites are rows that link out, not stale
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
  dark backdrop and get darker values on the light theme. Put result colour on
  the border and keep the text on an ink token.

## The home page is a hexdump of itself

The home page is laid out like an ELF file: a section table, then every line of
text at its byte offset, with an inspector that shows the UTF-8 bytes of the line
under the pointer (a strip at the bottom below 1080px). The owner picked this
direction ("D, Hexdump") in December 2026, replacing "A, Logged", which is in
git history (#79).

- **Every number is counted, never typed.** `layOut()` and `pack()` in
  `src/app/page.tsx` work out offsets and sizes at build time from the text the
  page prints. To change the page, edit the text. Never hardcode an offset.
- **`data-offset` and `data-text` are load-bearing.** `HexInspector` reads the
  bytes from the text node inside `data-text`, so keep it a single text node and
  put nothing else in it.
- **The portrait is made of the image's own bytes.** `HexPortrait` fetches
  `operator-720.webp` and writes its first bytes over the brightness map in
  `src/lib/portraitCells.ts`. After changing the picture, run
  `python3 scripts/portrait-cells.py` and check `CROP`.
- **`BOTH_SIDES` in `src/app/page.tsx` makes claims about real log sources.**
  Check changes against vendor documentation or a capture. Two that are easy to
  get wrong: older CAs leave the SAN out of 4886/4887, and Kerberoasting is not
  only RC4 any more.
- `LEFTOVER` is a small XOR puzzle. Don't write its answer in the repo, which is
  public. If you change it, solve it once before shipping.
- Everything is server-rendered. Without JavaScript the inspector and copy
  buttons (`hx-js`) are hidden and the plain portrait is shown.
- In-page `#hash` links must be `next/link`, not a plain `<a>`. The router ignores
  history entries it didn't create, so Back from another page would do nothing.

## The other pages

About, Tools, each tool, Contact, the disclosure policy and the error pages share
`src/app/pages.css` (prefix `pg-`): a section's name on the left, its content on
the right, and one red block at the end. The hexdump stays on the home page.

- **Show real things, never staged ones.** `ToolProof` prints `run` and `results`
  from `src/lib/arsenal.ts`. Paste real output from a real run, and say when a
  result is not tested. When a tool's output changes, run it again.
- `ServerAnswer` on the error pages asks for the same address again and prints the
  status and headers it really got. Don't replace it with written log lines.
- The panel beside the contact form prints the same object the form sends
  (`payload()` in `ContactForm.tsx`). A new field must go through `payload()`, and
  if the Worker starts adding something to the mail, the text there must say so.
- `--hx-g` in `globals.css` is the page gutter. The bar and the footer use it too.
- No `$` prompts, window dots, blinking cursors, glitch text or skill percentages.

## Other things worth knowing

- The interactive terminal that used to sit in the homepage hero is gone.
  Don't resurrect it; see "The home page is a hexdump of itself" for what replaced it.
- The build is the validator: `attackUrl()` throws on a technique id that is not
  in `src/lib/attack.ts`, so a typo in a tool or in `BOTH_SIDES` fails
  `npm run build`.
- `script-src` in `public/_headers` is a fallback. On HTML the Worker replaces
  that exact text with a per-response nonce (`withScriptNonce` in
  `worker/index.ts`), so edit the two together. Page revalidation is off for the
  same reason: a 304 would pair an old body with a new nonce.
- No surface stays dark on the light theme any more. If you add one, set the
  accent tokens back to their dark values inside it.
- `npm run lint` is not usable — there's no ESLint config, so `next lint` drops
  into an interactive setup prompt. Use `npx tsc --noEmit` plus `npm run build`.
