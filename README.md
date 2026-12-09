# Nitin Pandey — Portfolio

A production Next.js (App Router) rebuild of a static portfolio prototype: a desk scene with a
draggable, clickable old computer that boots into a terminal and a sketchbook, a scroll-driven
"journey" through experience/projects/skills/education, and a letter-style contact form that
really sends email.

## Local setup

Requirements: Node 20+, npm.

```bash
npm install
cp .env.example .env.local   # fill in the values you have — see "Environment variables" below
npm run dev                  # http://localhost:3000
```

The app runs and looks right with **no env vars set**: the contact form falls back to a friendly
error with a `mailto:` link, and rate limiting falls back to an in-memory limiter.

## Scripts

| Script                  | What it does                                               |
| ------------------------ | ------------------------------------------------------------ |
| `npm run dev`            | Start the dev server                                        |
| `npm run build`          | Production build                                             |
| `npm run start`          | Run the production build                                     |
| `npm run lint` / `lint:fix` | ESLint                                                   |
| `npm run typecheck`      | `tsc --noEmit`                                                |
| `npm run format` / `format:check` | Prettier                                            |
| `npm run test` / `test:watch` | Vitest unit tests                                        |
| `npm run test:e2e`       | Playwright end-to-end tests (builds + starts the app itself) |
| `npm run extract-sketch` | Port of `extract-sketch.py` — pulls a sketch out of a saved ChatGPT HTML export into `public/sketch.jpg` |

## Project structure

```
src/
  app/                  routes, metadata, opengraph-image, sitemap, robots, api/contact
  components/           one folder per component, each with its CSS Module
  hooks/                useTheme, useDraggable, useSound, useDoodle, useJourneyProgress
  contexts/             ThemeContext, JourneyStatusContext, SketchContext
  lib/                  terminal command registry, sketch engine, validation, env, rate limiting
  data/                 content.ts (CFG/J from the prototype, now typed) — edit this to change content
  types/                ambient type declarations (View Transitions API)
src/proxy.ts            per-request CSP nonce (see "Security headers" below)
scripts/                extract-sketch.mjs, screenshot.mjs (manual visual QA helper)
e2e/                    Playwright tests
portfolio/               the original static prototype, kept as a reference — not part of the build
```

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `RESEND_API_KEY` | For real email | [Resend](https://resend.com) API key |
| `CONTACT_TO_EMAIL` | For real email | Where letters land |
| `CONTACT_FROM_EMAIL` | For real email | Must be on a domain verified with Resend |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Optional | Distributed rate limiting across serverless instances. Without these, rate limiting is in-memory (fine for one instance / low traffic) |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Absolute site URL, used by metadata/sitemap/robots |

All of these are validated at startup with zod in `src/lib/env.ts` — a missing/malformed value fails
fast with a readable error instead of a confusing runtime bug.

### Setting up Resend (so the contact form actually sends mail)

1. Create an account at [resend.com](https://resend.com) and an API key under **API Keys**.
2. Under **Domains**, add and verify the domain you want to send *from* (add the DNS records it
   gives you). You cannot send from an unverified domain.
3. Set `CONTACT_FROM_EMAIL` to an address on that verified domain (e.g. `hello@yourdomain.com`).
4. Set `CONTACT_TO_EMAIL` to the inbox that should receive letters (can be any address, e.g. your
   Gmail).
5. Add `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL` to your `.env.local` (and to
   Vercel's project env vars for production/preview).

Without a verified domain you can still test using Resend's sandbox sender, but real visitors'
mail will only deliver reliably from a verified domain.

### Setting up Upstash Redis (optional)

Create a free Redis database at [console.upstash.com](https://console.upstash.com), copy the REST
URL and token from its dashboard into `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`.

## Deploying to Vercel

**Recommended — Git integration:**

1. Push this repo to GitHub.
2. In the [Vercel dashboard](https://vercel.com/new), import the repo. Framework preset
   "Next.js" is auto-detected.
3. Add the environment variables above under **Project Settings → Environment Variables** (set
   them for Production, Preview, and Development as appropriate).
4. Every pull request gets its own preview deployment; pushes to `main` deploy to production.

**Custom domain:** Project Settings → Domains → add your domain, then add the DNS records Vercel
shows you at your registrar. Set `NEXT_PUBLIC_SITE_URL` to the final `https://` URL.

**Alternative — GitHub Actions + Vercel CLI:** `.github/workflows/deploy-vercel.yml` does the same
thing from CI instead of Vercel's own Git integration. It needs three repo secrets —
`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (get the last two by running `vercel link`
locally once) — and only makes sense if you've turned the Git integration *off*, otherwise you'd
deploy twice. Most projects should just use the Git integration and ignore this file.

## Editing content

Everything personal — name, role, email, social links, experience, projects, skills, education —
lives in `src/data/content.ts`, typed by `src/data/types.ts`. Nothing else needs to change when you
edit it: the terminal commands, the journey cards/modals, the footer and the dynamic island all
read from this one file.

The GitHub/LinkedIn/X links in `site.links` are **placeholders** — replace them with your real
profile URLs:

- [ ] GitHub: currently `https://github.com/`
- [ ] LinkedIn: currently `https://www.linkedin.com/`
- [ ] X / Twitter: currently `https://x.com/`

## Adding your portrait (`public/sketch.jpg`)

The Sketchbook reveals, in order of preference: `public/sketch.jpg` (a finished pen drawing) → a
photo turned into a graphite sketch via a colour-dodge pipeline (uploaded through the terminal's
`photo` command, or `public/me.jpg`) → a generic sketched figure if neither exists.

If you have a ChatGPT-generated sketch saved as an HTML export, run:

```bash
npm run extract-sketch -- chatgpt.html
```

This writes `public/sketch.jpg` (ported from the prototype's `extract-sketch.py`). Otherwise, just
drop any square-ish JPEG at `public/sketch.jpg` directly.

## Security headers / CSP

`src/proxy.ts` (Next's renamed `middleware`) generates a fresh nonce per request and sets a strict
`Content-Security-Policy`. Next.js auto-applies that nonce to its own framework/data scripts, and
`app/layout.tsx` passes it to the one inline script we ship (the no-flash theme setter). This is
why the home route is dynamically rendered (`ƒ` in the build output) rather than static — nonces
require a fresh value per request. `style-src` allows `'unsafe-inline'` plainly (not nonced)
because inline `style=""` attributes — used throughout for drag positions, progress bars, and
per-card accent hues — can't carry a nonce; this is a standard, low-risk trade-off (style
injection is far lower-impact than script injection, which stays strictly nonced).
`X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy` are set statically in
`next.config.ts`.

## Testing

- **Unit (Vitest):** terminal command parser/registry, contact validation, the sketch scribble-path
  generator + box blur, and the theme helper. `npm run test`.
- **E2E (Playwright):** home loads; the theme switch toggles and persists; dragging the keyboard
  moves it without booting the terminal; clicking the monitor boots the terminal and `help` prints
  the command list; the desk pencil layer draws on drag; the contact form succeeds and fails
  gracefully (API mocked). Runs against Chromium desktop and a Pixel 7 mobile profile.
  `npm run test:e2e`.

## Troubleshooting

- **"Email sending isn't configured" error from the letter form.** `RESEND_API_KEY`,
  `CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL` aren't all set. The form still works end-to-end with
  the `mailto:` fallback link.
- **Contact form 429s immediately.** You're hitting the rate limiter (5 requests/minute per IP).
  Wait a minute, or raise `MAX_REQUESTS` in `src/lib/rate-limit.ts` for local testing.
- **No portrait in the terminal/sketchbook.** That's expected until you add `public/sketch.jpg` (or
  `me.jpg`, or upload a photo via the terminal's `photo` command) — the generic fallback figure is
  intentional, not a bug.
- **CSP violation in the console for a third-party script.** Add its origin to the relevant
  directive in `src/proxy.ts`.
- **Playwright can't find a browser.** Run `npx playwright install --with-deps chromium`.

## What's deliberately different from the static prototype

- Every "NP" brand mark (logo, mug monogram, OS name) is gone — replaced with "Graphite" wordmark,
  a plain mug, and "Graphite OS" throughout.
- The desk background is now a doodle canvas too (not just the footer), with a pencil cursor and a
  touch-friendly draw toggle so it doesn't fight page scrolling on phones.
- Boot sequence intentionally skips the prototype's camera-zoom-into-the-monitor transform; the
  terminal overlay fades/slides in instead. The zoom was cut for complexity vs. benefit — it's a
  good candidate for a follow-up polish pass (see the checklist below).
- The theme-switch "circular reveal" uses the View Transitions API with a plain instant swap as the
  fallback on browsers without it or with `prefers-reduced-motion` set.
