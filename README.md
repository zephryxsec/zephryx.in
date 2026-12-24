# zephryx.in

This is my personal site: portfolio, tools, and the way in to everything else I run. I'm
Zephryx. I work as a SOC analyst, and penetration testing is my passion outside the job.

The writeups, detection rules and ATT&CK board live on
[writeups.zephryx.in](https://writeups.zephryx.in/), and the guides and cheatsheets on
[academy.zephryx.in](https://academy.zephryx.in/). The writeups, rules and cheatsheets
started here, and their old addresses still redirect.

I wanted it to actually feel like it belongs to someone who loves breaking into things
and also has to catch it, so the homepage logs you while you read it. Every section you
open, link you hover and payload you try shows up as an event, and you get the report at
the end. It all stays in your tab.

## Why it's built the way it is

I didn't want a CMS or a hosted platform. It's a static-exported Next.js app that lives
on Cloudflare Workers. No server to babysit, no database, and the only "backend" is a
single Worker script that handles the contact form, the redirects and the per-page script
nonce, and can flip the whole site into maintenance mode if I need it to.

- **Next.js 15**, App Router, `output: 'export'` — everything compiles down to plain
  HTML in `./out`
- **Tailwind v4** for styling, tokens defined in `src/app/globals.css`
- **TypeScript** throughout, fonts self-hosted via `next/font` (JetBrains Mono + Inter)
- **Cloudflare Workers + Static Assets** for hosting — `wrangler.jsonc` +
  `worker/index.ts` serve the build and handle `/api/contact` (via Resend)

## What's actually on it

- **`/`** — the page that logs its visitor: live event rail, payload box, report.
- **`/whoami`** — the origin story / skills page.
- **`/arsenal`** — tools I've released, each with its own page.
- **`/security`** — my vulnerability disclosure policy, with a proper RFC 9116
  `security.txt`.
- **`/handshake`** — the contact page: a working contact form, the mailboxes, and
  the social links. (`/connect` merged into it and 301s there from the Worker.)
- Themed 404 / 403 / 503 pages, because generic error pages are a wasted opportunity.

## Things I was deliberate about, security-wise

Since the whole point of the site is security, it felt wrong to ship it sloppy:

- The home page logs you and keeps it to itself. Events live in memory in your tab: no
  request, no cookie, no storage. What you type in the payload box is matched there and
  rendered as plain text, never as HTML.
- `worker/index.ts` (the contact API) checks same-origin, caps body size and field
  lengths, has a honeypot field plus a time-trap for bots, supports optional
  Turnstile, supports an optional KV-backed rate limit, and HTML-escapes anything
  before it touches an email. No secret ever gets echoed back to the client.
- `public/_headers` sets a real CSP, HSTS preload, `X-Frame-Options: DENY`, `nosniff`,
  a locked-down `Permissions-Policy`, and COOP/CORP. The Worker swaps the CSP's
  `'unsafe-inline'` for a fresh script nonce on every page it serves.
- ATT&CK ids are checked at build time. If a tool, or the attack table on the home page,
  names one that isn't in `src/lib/attack.ts`, **the build fails**.

## Running it locally

```bash
npm run dev       # local dev, http://localhost:3000
npm run build     # static export -> ./out
npm run preview   # build + wrangler dev, closest thing to prod locally
npm run deploy    # build + wrangler deploy
```

## Deploying

Full deploy steps, DNS, Resend setup, and the Turnstile/KV hardening options are all in
**[DEPLOY.md](DEPLOY.md)**.

One maintenance chore worth remembering: `public/.well-known/security.txt` has an
`Expires:` field (currently 2027-08-09) that consumers treat as invalid once it's
passed, so I need to roll that forward at least once a year.
