# SMKKJ — agent guide

Public school platform for **Sekolah Menengah Kebangsaan Kampung Jawa**, Klang.
One domain, four jobs: landing, analytics dashboard, browser-only data filter, co-curricular registration.

**Stack:** React 19 · TypeScript (strict) · Vite 8 · Tailwind CSS v4 · GSAP ScrollTrigger · Lenis · shadcn/ui primitives.
**Host (planned):** Cloudflare Pages + Workers + D1 + R2.

---

## Commands

```sh
corepack pnpm dev            # Vite on http://localhost:8443
corepack pnpm typecheck      # tsc --noEmit
corepack pnpm build          # typecheck + production build
corepack pnpm shots / /dashboard /spdk        # screenshots at 3 widths → .shots/
node scripts/shot-one.mjs / prefix 1440 900   # one route, one viewport
```

`pnpm` is not on PATH. Always use `corepack pnpm`. Never run `pnpm install` unless the orchestrator says so.

---

## Read first

0. [`plans/SMKKJ-FULL-PLAN.md`](plans/SMKKJ-FULL-PLAN.md) — **the consolidated plan.** Everything below, in one file.
1. [`plans/smkkj-v2-master-plan.md`](plans/smkkj-v2-master-plan.md) — scope, routes, page specs, data model, infrastructure.
2. [`plans/design-system.md`](plans/design-system.md) — tokens, type, motion, components, anti-patterns. **This is the visual contract.**
3. [`plans/swarm-execution-plan.md`](plans/swarm-execution-plan.md) — workstreams, file ownership, gates.
4. [`plans/critique-report.md`](plans/critique-report.md) — the five-lens audit and the ranked backlog. Read before changing anything visual.

Do not invent school facts. The verified identity table is master plan §2. Unknown values are `Data demo` or `—`.

---

## Structure

```text
src/
├─ App.tsx                 router + public layout
├─ index.css               tokens, base, component classes, fonts
├─ lib/
│  ├─ types.ts             shared contract — do not change without flagging
│  ├─ scroll.ts            one Lenis + GSAP/ScrollTrigger instance
│  └─ utils.ts             cn()
├─ data/                   mock data mirroring the future D1 shape
├─ components/
│  ├─ nav/                 belt navbar (W2)
│  ├─ footer/              sticky footer (W7)
│  ├─ ui/                  shadcn primitives, lanyard rail
│  ├─ LoadingGate.tsx      first-visit preload gate (W1)
│  └─ PageShell.tsx        inner-page header
├─ sections/
│  ├─ hero/                hero + marquee + spider (W1)
│  ├─ portal/              6 redirect cards (W3)
│  ├─ about/               profile, timeline, facilities, org chart (W4/W5)
│  ├─ achievements/        ledger (W5)
│  ├─ stats/               green stats band (W4)
│  └─ team/                lanyard section (W6)
└─ pages/                  Landing, Dashboard, DataFilter, Spdk, Organisasi, Hubungi, admin/
```

---

## Rules

- **Tokens only.** `bg-canvas`, `text-ink`, `border-line`, `font-display`, `font-condensed`, `rounded-media`. No hex in JSX.
- **One scroll library.** Import `{ gsap, ScrollTrigger }` from `@/lib/scroll`, never from `gsap` directly.
- **Reduced motion is mandatory.** Every animation needs a `prefers-reduced-motion` path.
- **No new dependency** without a one-line justification. The budget is in the swarm plan §1.
- **No network calls from `/datafilter`.** CSP enforces it.
- **Bahasa Melayu first.** No rojak in shipped UI copy.
- **Screenshots are evidence.** "It works" is not a review artefact.
- **Stay in your lane.** Each workstream owns a folder. Cross-folder changes are reported, not made.

---

## Design in one paragraph

A heritage institution that behaves like a design magazine. Warm cream paper, deep school green ink, one gold accent, red reserved for the logo. Barlow Condensed shout lines colliding with Fraunces serif. Pills for nav, 4px for media, hairlines instead of shadows. Lenis at `lerp 0.1` for the slow weighted scroll; GSAP drives reveals and one pinned timeline. Nothing bounces.

---

## Current status

| Milestone | State |
|---|---|
| M0 Foundation | done — tokens, router, contracts, mock data, shot harness |
| M1 Landing draft | done — see `plans/draft-handoff.md` |
| M2 Dashboard | done — hand-built SVG chart kit |
| M3 DataFilter | done — browser worker, 3,000 rows in 70 ms, zero post-load requests |
| M4 SPDK | done — ballot, eligibility, receipt, teacher console |
| M5 Admin + Cloudflare | code done; D1/R2/KV not provisioned, not deployed |
| M6 Ship | not started — `plans/deploy-runbook.md` ready |

Open decisions live in master plan §12.
