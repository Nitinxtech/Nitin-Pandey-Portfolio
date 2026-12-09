You are a senior full-stack engineer. Model: Claude Sonnet 5.5, high effort. Take your time, reason carefully, and verify your work.

# Goal
Rebuild my portfolio as a production-grade Next.js app, deployable on Vercel, with working email sending, a CI/CD pipeline and clean, maintainable code.

# Source of truth
The folder `./portfolio` holds a working static prototype: `index.html`, `style.css`, `app.js`, `extract-sketch.py`. Read all of it first. Reproduce its look, copy and behaviour (desk scene, XP-Bliss monitor, terminal, sketchbook page, journey with pencil, letter, footer doodle wall, dark and light theme, dynamic island, sounds) unless this prompt says otherwise. Do not invent facts about me. All content lives in the `J` and `CFG` data blocks in `app.js`; move it to typed data files.

# Stack and structure
- Latest stable Next.js (App Router), React, TypeScript `strict`, Node 20+, npm. No `any`.
- CSS Modules plus CSS variables for theming (keep the prototype's design tokens). No Tailwind.
- `src/app` (routes, metadata, `opengraph-image`, `sitemap`, `robots`, `api/contact/route.ts`), `src/components` (Desk, Computer, Terminal, Sketchbook, Journey, Cards, Modal, Letter, Footer, ThemeSwitch, Island), `src/hooks` (useTheme, useDraggable, useSound, useDoodle, useJourneyProgress), `src/lib` (terminal command registry, sketch engine, validation, env), `src/data` (typed content).
- Server components by default. Client components only where interaction needs them. Canvas, audio and `window` code must be SSR-safe with no hydration warnings.
- Theme: set it before first paint with no flash, honour `prefers-color-scheme`, persist the choice, keep the circular reveal switch.
- Accessibility: keyboard operable, visible focus, ARIA on the switch, terminal and modals, `prefers-reduced-motion` respected, focus trapped in the modals.
- Use `next/font`, `next/image` and the Metadata API. Keep the page fast (aim for Lighthouse 90+ on every category).

# Fixes and changes (important)
1. **Stop writing "NP" everywhere.** Remove every "NP" or "np" brand string from the UI and code: "NP-OS", "NP INSTRUMENTS", "NP / MODEL 001", the "NP" logo on the monitor, the "NP" on the mug, "NP / 001" and similar. Use my full name or neutral wording instead (for example "Graphite OS", "Model 17", a plain mug with no initials). The pencil engraving may say "NITIN PANDEY · 2B".
2. **Pencil annotation on the first screen.** In the prototype the pencil only draws (doodles) in the footer. Make the opening desk screen draw too: a canvas layer behind the interactive items, so dragging on empty background draws graphite lines, with the same sound, theme-aware stroke colour, pencil cursor and an "erase" control. It must not block clicking buttons, the monitor or dragging the desk items. Mouse and touch both work. On touch, drawing must not break vertical page scroll (draw only after a deliberate press, or use a small "draw" toggle).
3. **Draggable desk items need an affordance.** On hover or keyboard focus of the monitor, keyboard, mouse and mug: lift 2px with a stronger shadow, show a dashed highlight ring, switch to a grab cursor and show a small "drag me" label with a four-arrow icon; the first hover does a short wiggle. While dragging show a grabbing cursor. Clicking still works (keyboard clack, mouse tap, mug clink; the monitor boots the terminal) and is never triggered by a drag. Arrow keys nudge a focused item. Add a small "reset desk" control. Touch: a one-time pulse hint on the keyboard, mouse and mug. The monitor must not hijack vertical scrolling on touch.
4. **Make the computer UI genuinely good.** Polish proportions, bezel, glass reflection, stand, ports, keyboard keycaps, mouse cable and the coffee mug so it looks like one coherent object under one light source in both themes. Keep the XP-style "Bliss" wallpaper (drawn in SVG) with desktop icons, taskbar and the "ready" balloon. No overlapping or clipped elements at any viewport. Verify with screenshots.
5. Keep the secondary colour system (teal family plus vermilion pencil accents). No yellow.

# Email (must work on Vercel)
- `POST /api/contact` as a Node.js route handler. Validate with zod (name, email, message length limits), reject honeypot hits, and apply rate limiting (Upstash Redis if env is set, in-memory fallback otherwise).
- Send with Resend (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`). Escape all user input, set `reply_to` to the visitor, return typed JSON errors.
- The letter animation plays on success. On failure show a friendly error and a `mailto:` fallback.
- Validate env vars at startup with zod (`src/lib/env.ts`). Commit `.env.example`. Never commit secrets.

# Assets
- `public/sketch.jpg` is optional. If missing, the app falls back gracefully (photo to pencil sketch via the colour-dodge pipeline, then the generic figure). Port `extract-sketch.py` to `scripts/extract-sketch.mjs` and document it.
- GitHub, LinkedIn and X links are placeholders: read them from one data file and list them in the README as TODOs.

# Quality
- ESLint (next config + typescript-eslint), Prettier, `tsc --noEmit`, Husky + lint-staged.
- Vitest unit tests: terminal command parser and registry, contact validation, the sketch path generator, the theme helper.
- Playwright e2e: home loads, theme switch works, a drag moves the keyboard without booting the terminal, clicking the monitor opens the terminal and `help` prints, the desk doodle draws, the contact form succeeds (API mocked) and fails gracefully.
- Security headers in `next.config` (CSP that still allows the inline theme script via nonce or hash, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).

# CI/CD and deployment
- GitHub Actions on pull requests and `main`: install with cache, lint, typecheck, unit tests, build, Playwright e2e. Fail on any error.
- Vercel: preview deployment per pull request, production deployment on `main`. Prefer the Vercel Git integration; also add an optional workflow using the Vercel CLI with `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` secrets. Add Dependabot.
- `README.md`: local setup, scripts, project structure, env vars table, Resend setup (domain verification), Vercel setup step by step, custom domain, how to edit content, how to add `sketch.jpg`, troubleshooting.

# How to work
1. Read `./portfolio` fully. Write a short plan and list your assumptions. Do not stop to ask unless blocked.
2. Scaffold, then build feature by feature. Run lint, typecheck, tests and `next build` after each major step and fix everything.
3. Take Playwright screenshots at 390px, 820px and 1440px in both themes, review them and fix visual bugs yourself.
4. Make small logical commits with clear messages.
5. Finish with a checklist mapping every item above to the file that implements it, plus anything I must do manually (env vars, Resend domain, Vercel import).
