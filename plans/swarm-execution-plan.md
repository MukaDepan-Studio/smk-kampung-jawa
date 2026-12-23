# SMKKJ — Swarm Execution Plan

**Operating model:** `/chief-of-staff`. I orchestrate, subagents build, I integrate and review.
**Model split:** orchestrator = DeepSeek V4.1 Flash 1017 · subagents = DeepSeek V4.1 Flash 3.
**Token rule:** subagents get **pointers**, not transcripts. They read the plan files, the contract file and their own spec. They never re-read the whole repo.

---

## 1. Non-negotiables for every agent

1. **Contract-first.** `src/lib/types.ts` is written before any feature. Changing it requires flagging the orchestrator.
2. **Own your files.** Never edit a file owned by another workstream. If you need a change there, write it in your report.
3. **No new dependency** without a one-line justification in the report. The dependency budget is: `gsap`, `lenis`, `react-router-dom`, `papaparse`, `xlsx`, `clsx`, `tailwind-merge`, `class-variance-authority`, `lucide-react`.
4. **No network calls** from `/datafilter`. CSP enforces it; do not work around it.
5. **No invented school facts.** Use `plans/smkkj-v2-master-plan.md` §2. Unknown = `Data demo` or `—`.
6. **No inline hex colours.** Use tokens from `design-system.md`.
7. **Reduced motion is not optional.** Every animation needs a `prefers-reduced-motion` path.
8. **Ship evidence.** Every report includes build output + screenshot paths. "It works" is not evidence.

---

## 2. Contracts (written by the orchestrator in M0)

```ts
// src/lib/types.ts — the shared contract

export type Tone = 1 | 2 | 3 | 4 | 5;

export interface PortalLink {
  id: string;
  title: string;
  description: string;
  url: string;
  imageKey: string;
  category: "kurikulum" | "hem" | "kokurikulum" | "sks" | "pibg" | "elearning";
  sort: number;
  visible: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  team?: string;
  image: string;
  bio?: string;
  tags?: string[];
  links?: { label: string; href: string }[];
  tone?: Tone;
  consentOnFile: boolean;
}

export interface Achievement {
  id: string;
  category: "akademik" | "kokurikulum" | "sekolah" | "anugerah";
  year: number;
  title: string;
  detail: string;
  level: "sekolah" | "daerah" | "negeri" | "kebangsaan" | "antarabangsa";
}

export interface TimelineEvent {
  id: string;
  year: number;
  title: string;
  detail: string;
}

export interface MetricSnapshot {
  id: string;
  period: string;          // "2026"
  scope: "school" | "form" | "gender" | "race" | "religion" | "teacher" | "attendance";
  key: string;             // "L", "P", "Islam", "Tingkatan 3", ...
  value: number;
  unit: "count" | "percent";
  source: string;
  approved: boolean;
  updatedAt: string;
}

export type SpdkCategory = "uniform" | "kelab" | "sukan";

export interface SpdkUnit {
  id: string;
  category: SpdkCategory;
  name: string;
  teacher: string;
  day: string;
  time: string;
  venue: string;
  quota: number;
  taken: number;
  gender: "L" | "P" | "any";
  forms: number[];
  ppkiOk: boolean;
  visible: boolean;
}

export interface SpdkRegistration {
  id: string;
  unitId: string;
  category: SpdkCategory;
  preference: 1 | 2 | 3;
  status: "pending" | "assigned" | "waitlist" | "rejected";
  receipt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "owner" | "admin" | "editor" | "teacher" | "viewer";
  active: boolean;
}
```

Mock data lives in `src/data/*.ts` and is the only thing agents import. Real API wiring happens at M5 behind the same types.

---

## 3. Workstreams

| ID | Workstream | Owns | Depends on | Output |
|---|---|---|---|---|
| **W0** | Foundation | `src/main.tsx`, `src/App.tsx`, `src/routes.tsx`, `src/lib/types.ts`, `src/lib/utils.ts`, `src/styles/tokens.css`, `src/data/*`, `components.json`, `package.json` | — | Buildable shell + contracts |
| **W1** | Loading + Hero + Marquee + Spider | `src/sections/hero/*`, `src/components/LoadingGate.tsx` | W0 | Section 1 |
| **W2** | Belt navbar + menu + theme | `src/components/nav/*` | W0 | Global nav |
| **W3** | Portal cards | `src/sections/portal/*` | W0 | Section 2 |
| **W4** | About + Achievements + Stats | `src/sections/about/*`, `src/sections/achievements/*` | W0 | Sections 3–5 |
| **W5** | Team lanyard | `src/sections/team/*`, `src/components/ui/team-lanyard-rail.tsx` | W0 | Section 6 |
| **W6** | Footer + sticky reveal | `src/components/footer/*` | W0 | Section 7 |
| **W7** | Dashboard + chart kit | `src/pages/dashboard/*`, `src/components/charts/*` | W0 | `/dashboard` |
| **W8** | DataFilter | `src/pages/datafilter/*`, `src/workers/engine.worker.ts`, `src/core/*` | W0 | `/datafilter` |
| **W9** | SPDK | `src/pages/spdk/*` | W0 | `/spdk` |
| **W10** | Admin shell + link manager | `src/pages/admin/*` | W0, W3 | `/admin` |
| **W11** | Cloudflare backend + auth | `worker/*`, `wrangler.toml`, `migrations/*` | W7–W10 | API |
| **W12** | QA + screenshots + a11y | `scripts/*`, `tests/*` | W1–W10 | Evidence |

### Wave schedule

```text
Wave 0  ── W0 (me, blocking)
Wave 1  ── W1  W2  W3  W4  W5  W6      (parallel, 6 agents, all landing)
Wave 2  ── W7  W8  W9  W10             (parallel, 4 agents, separate routes)
Wave 3  ── W11                         (backend, after contracts proven)
Wave 4  ── W12                         (QA + screenshots + fixes)
```

Why this order: the landing sections share only tokens and types, so they parallelise cleanly. Routes are separate bundles, so they can be built against mock data before the API exists. Backend last means the API is shaped by real UI needs, not guessed.

---

## 4. Agent brief template

Every subagent receives exactly this shape. Nothing more.

```md
# Task: <workstream id + name>

## Read first (in this order)
1. P - SMKKJ/plans/design-system.md
2. P - SMKKJ/plans/smkkj-v2-master-plan.md §5.<n>
3. P - SMKKJ/src/lib/types.ts
4. P - SMKKJ/src/data/<your file>.ts

## You own
<exact file list>

## You must not touch
<everything else>

## Build
<numbered, specific>

## Motion
<exact values from design-system.md §7>

## Done when
- pnpm build passes with zero TS errors
- section renders at 1440×900, 1280×800, 390×844
- reduced-motion path exists
- keyboard reachable
- screenshot saved to P - SMKKJ/.shots/<workstream>/

## Report back
- files created/changed
- any contract change needed (do not make it)
- screenshot paths
- known gaps
```

---

## 5. Integration gates

| Gate | After | Check | Fail action |
|---|---|---|---|
| **G0** | W0 | `pnpm build`, tokens present, routes render, 404 works | Fix before spawning wave 1 |
| **G1** | Wave 1 | Landing builds, all 7 sections render, no console errors, screenshots at 3 widths | Send failing section back with the screenshot |
| **G2** | Wave 2 | All routes load lazily, no bundle regression > 120 kB/route | Split or defer |
| **G3** | W11 | Auth works, link edit reflects on `/`, zero PII in D1 | Block ship |
| **G4** | W12 | Lighthouse ≥ 90 perf / 100 a11y, zero network on `/datafilter`, all budgets met | Fix, do not waive |

A gate is a **hard stop**. No wave starts on a red gate.

---

## 6. Review protocol (I run this, not the agents)

For each workstream:

1. `pnpm build` — must be clean.
2. Open the route in the browser at 1440×900, 1280×800, 390×844.
3. Screenshot full page + the section.
4. Check against `design-system.md` §11.
5. Check copy against master plan §2 (no unverified claim).
6. Check motion: scroll slowly, then with reduced motion on.
7. Only then merge.

**I review images, not descriptions.** An agent saying "the hero looks great" is worthless; a screenshot is not.

---

## 7. Environment improvements (strategic track)

Set these up in W0 so every later agent is faster:

- `pnpm dev` on a fixed port with HMR.
- `scripts/shots.mjs` — Playwright, three viewports, full-page + per-section, writes to `.shots/`.
- `scripts/check.mjs` — console errors, failed requests, horizontal overflow, missing alt text.
- `.editorconfig` + Prettier + `tsc --noEmit` in a `check` script.
- `src/data/` mock fixtures that mirror the real D1 shape exactly.
- `AGENTS.md` updated with the route map and the ownership table.
- A `wiki/` folder (pending your approval) for decisions that outlive a session.

---

## 8. Token discipline

- Each agent gets **≤ 4 files** of reading. No repo crawling.
- No agent reads another agent's output to "understand the style". The design system is the style.
- Reports are ≤ 200 words + screenshot paths. No code dumps.
- If an agent is stuck for more than one attempt, it reports the blocker instead of exploring.
- I keep the plan files as the single source of truth; agents cite them by section number.

---

## 9. Risks

| Risk | Mitigation |
|---|---|
| Agents drift visually | Tokens + screenshots + a hard "no hex" rule |
| Lanyard component needs shadcn | W0 installs shadcn structure before W5 starts |
| GSAP + Lenis conflict | One integration file (`src/lib/scroll.ts`), owned by W0, imported everywhere |
| Hero video weight | Poster-first, lazy slides, 1080p cap, R2 later |
| SPDK fairness | Ballot model, decided before W9 starts |
| Scope creep | The plan's §5 is the scope. New ideas go to §13, not into the sprint |
| Context loss | Plan files + wiki, not chat history |

---

## 10. What I need from you to start Wave 0

1. Confirm we build in `P - SMKKJ`.
2. Confirm ballot vs instant for SPDK.
3. Confirm the 6 portal card destinations (or say "use placeholders").
4. Confirm hero video: placeholder now, real footage later.
5. Say go.
