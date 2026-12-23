# Wave 2 — Workstream Briefs

Four parallel workstreams, one route each. All depend on M0 contracts and the G1 landing gate.

Shared preamble for every agent:

```md
Repo: C:\document\UIement\P - SMKKJ. Use `corepack pnpm`.

READ FIRST
1. plans/design-system.md
2. plans/smkkj-v2-master-plan.md §5.<n>
3. src/lib/types.ts
4. src/data/<your file>.ts
5. src/lib/scroll.ts (import gsap/ScrollTrigger from here)

HARD RULES
- TypeScript strict, no `any`. Tokens only, no hex in JSX.
- Do not edit package.json, src/index.css, src/lib/*, src/data/*, src/App.tsx, or another workstream's files.
- No new dependency without a one-line justification. No pnpm install.
- Reduced-motion path for every animation. Keyboard reachable. No horizontal overflow at 390px.
- Bahasa Melayu UI copy. No invented school facts.

VERIFY
corepack pnpm exec tsc --noEmit
corepack pnpm build
node scripts/shot-one.mjs <route> <prefix> 1440 900
node scripts/shot-one.mjs <route> <prefix> 390 844
```

---

## W7 — Dashboard (`/dashboard`)

**Owns:** `src/pages/Dashboard.tsx`, `src/components/charts/*`, `src/sections/dashboard/*`.

**Build**

1. Page header: eyebrow `Dashboard`, display-serif title `Data sekolah, dalam satu pandangan.`, a one-line intro, a year selector (`2022–2026`), a `Data demo` badge, and `Kemas kini terakhir: 12 Nov 2026`.
2. KPI row (4): Jumlah murid `1,876`, Jumlah guru `118`, Bilangan kelas `60`, Kehadiran bulanan `92.9%`. Each with a small delta vs the previous year and a source line.
3. Enrolment: an area/line chart across 2022–2026 from `METRICS`. Toggle `Mengikut tahun` / `Mengikut tingkatan` (the latter uses the `form` scope). Gold line for the current year, green for history, dashed for any projection.
4. Demographics: gender donut, race horizontal bars, religion horizontal bars. Each with counts, percentages, and a legend.
5. Teachers: total, gender split, and a small table of counts.
6. Attendance: monthly bars for 2026 with a 95% target line.
7. Every chart gets a `<table class="sr-only">` fallback and a `Muat turun CSV` action that builds a Blob client-side.
8. States: loading skeleton, empty (`Tiada data untuk tahun ini`), stale (`Data mungkin lapuk`), error.

**Chart kit** — hand-built SVG only. `LineChart`, `BarChart`, `Donut`, `Sparkline`. Tokens only. Draw-on with `stroke-dashoffset` once, 1.2s, reduced-motion safe. No chart library.

**Acceptance:** renders at 1440/1280/390; no horizontal overflow; dark mode; all numbers carry a period and source; no individual student data.

---

## W8 — DataFilter (`/datafilter`)

**Owns:** `src/pages/DataFilter.tsx`, `src/core/*`, `src/workers/engine.worker.ts`, `src/components/datafilter/*`.

**Non-negotiables:** browser-only, no upload, no telemetry, `connect-src 'none'`, masked sensitive columns, summary export by default.

**Build**

1. Empty state: a large centred drop zone, a privacy badge `Diproses dalam pelayar anda. Tiada fail dimuat naik.`, and two synthetic sample buttons (CSV and XLSX) generated in code — never real data.
2. Ingest: `ArrayBuffer` → worker via `postMessage` with transfer. CSV via Papa Parse, XLSX via SheetJS. Detect the header row by scanning the first 20 rows and scoring known synonyms. Detect file type from fingerprints (`ID MURID`, `KP UTAMA`, `JAWATAN`).
3. Column discovery: the worker returns the column list; the filter rail is generated from it, never hard-coded.
4. Layout: drop zone centre + filter rail right (320px). After load: results centre + filter rail right. Mobile: rail becomes a bottom sheet.
5. Filters: up to 5 AND/OR rules, each `column / operator / value`, with a plain-BM sentence at the top ("Murid Tingkatan 3 **dan** beragama Islam").
6. Results: KPI cards (row count, % of total, distinct count), a summary table with horizontal bars, and a masked row preview. Mask IC, phone, address, bank, OKU registration by default.
7. Export: summary CSV by default; row-level behind a warning `<dialog>`.
8. Derived fields: B40/M40/T20 from guardian income with visible editable thresholds; unique guardians across both IC columns; age as-of; IC gender cross-check warning.
9. Performance: 3,000 rows parse < 1s, filter < 50ms. Columnar arrays + interned strings in the worker.

**Acceptance:** zero outbound requests after load (Playwright asserts), 3k-row sample passes the perf target, keyboard usable, mobile drawer works, no real data committed.

---

## W9 — SPDK (`/spdk`)

**Owns:** `src/pages/Spdk.tsx`, `src/sections/spdk/*`.

**Model: ballot, not race.** Students rank up to 3 choices per category; eligibility and quota are applied before display and again at matching.

**Build**

1. Step 1 — identity: IC + name + class, or a one-time code. Validate against a mock roster in `src/data/spdk.ts` (add a small roster). Show a clear error for a mismatch.
2. Step 2 — three category columns: Badan Beruniform, Kelab & Persatuan, Sukan & Permainan. Each unit card shows name, teacher, day/time, venue, quota `42/60`, a live quota bar, eligibility chips, and a `Pilihan 1/2/3` control.
3. Eligibility: hide units the student cannot join (gender, form, PPKI) by default; a `Tunjuk semua` toggle explains why each is unavailable. This is the fix for the "boys stranded with female-only units" problem — make it visible.
4. Step 3 — review: a summary of the 3 choices, a warning if a choice is full, and a `Hantar pendaftaran` button that returns a receipt code.
5. Confirmation: a receipt card with the code, a print stylesheet, and a link to `/spdk/status`.
6. Status lookup: enter a receipt code, show assigned/waitlist/pending.
7. Teacher console (`/spdk/guru`): per-unit fill, waitlist, eligibility conflicts, attendance, issue inbox. Mock data; no auth in this pass.

**Acceptance:** a male Tingkatan 3 student sees Kadet Polis as full and female-only units hidden with an explanation; double submit is blocked; mobile-first layout at 390px; print receipt works.

---

## W10 — Admin (`/admin`)

**Owns:** `src/pages/admin/*`, `src/sections/admin/*`.

**Build**

1. Login (replace the placeholder): minimal, no marketing copy. Email, password, one button, one line of help. Mock auth: accept a seeded demo account (`admin@smkkj.demo` / `demo1234`), store a session flag in `sessionStorage`, redirect to `/admin`. Show a clear inline error on failure. No sign-up.
2. Admin shell: sidebar or top bar with Overview, Pautan, Analitik, SPDK, Akaun, Audit. A `Lihat laman` link back to `/`. Logout.
3. Overview: recent changes, pending SPDK windows, stale analytics warning.
4. **Link manager** (the feature that matters): a table of the 6 portal cards with title, description, URL, image, category, visible, sort. Inline edit, drag to reorder, a live card preview, and a `Simpan` that writes to local state (and later D1). This is what removes "call a developer to change a link".
5. Analytics entry: a drop zone for the KPM export, a preview of the computed aggregates, and a `Terbitkan` button. Aggregates only.
6. SPDK admin: units, quotas, eligibility, windows, waitlist, overrides, export roster.
7. Accounts: list, role select, deactivate, invite (mock).
8. Audit: a table of mock mutations with actor, action, entity, time.
9. Route guard: `/admin/*` redirects to `/admin/login` when no session.

**Acceptance:** seeded login works; editing a link updates the local table and the preview; no real auth claimed (label it `Demo`); keyboard usable; responsive at 390px.

---

## W11 — Cloudflare (after W7–W10)

**Owns:** `worker/*`, `wrangler.toml`, `migrations/*`, `src/lib/api.ts`.

- Hono router, D1 schema from master plan §6, R2 for media, KV for public read cache.
- Auth: PBKDF2-SHA256 600k via WebCrypto, hashed session tokens in D1, HttpOnly cookie, rate limit, CSRF double-submit.
- Seed owner from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` on first boot only.
- Public API: links, metrics, team, spdk units.
- Admin API: links CRUD, metrics import/publish, spdk windows/assign, accounts, audit.
- SPDK atomic update: `UPDATE spdk_units SET taken = taken + 1 WHERE id = ? AND taken < quota RETURNING taken, quota`.
- Local: `.dev.vars` (gitignored), `wrangler dev`, local D1 migrations.

**Acceptance:** seeded owner can log in; editing a link in admin changes `/`; zero PII rows in D1; a Playwright test proves `/datafilter` makes no outbound requests.
