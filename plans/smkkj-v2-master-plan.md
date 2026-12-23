# SMKKJ Digital Campus — Master Plan v2

**Status:** Draft for approval · **Date:** 2026-12-08 · **Owner:** Meerul
**Supersedes:** [`smk-kampung-jawa-product-plan.md`](./smk-kampung-jawa-product-plan.md)
**Companion docs:** [`design-system.md`](./design-system.md) · [`swarm-execution-plan.md`](./swarm-execution-plan.md) · [`prompts/gemini-draft-prompt.md`](./prompts/gemini-draft-prompt.md)

---

## 0. Executive summary

Build **one** school platform on **one** domain, not five separate apps.

| Surface | Route | Who | Job |
|---|---|---|---|
| Landing | `/` | Public | Identity, video hero, portal cards, school story, achievements, team |
| Dashboard | `/dashboard` | Public | Enrolment, demographics, teachers, attendance — aggregates only |
| DataFilter | `/datafilter` | Teachers (no login) | Drop a KPM CSV/XLSX, filter and count in the browser |
| SPDK | `/spdk` | Students + teachers | Co-curricular registration with live quota and eligibility |
| Organisasi | `/organisasi` | Public | Organisation chart |
| Admin | `/admin/*` | Staff only | Edit links, enter analytics, manage SPDK, manage accounts |

**Stack:** React 19 + TypeScript (strict) + Vite + Tailwind v4 + shadcn/ui primitives + GSAP ScrollTrigger + Lenis.
**Host:** Cloudflare Pages (static) + Workers (API) + D1 (relational) + R2 (media) + KV (cache).
**Draft first:** we build the working draft here, you review it, then Gemini iterates on top, then we ship.

### The scale answer, up front

You asked: *"120 teachers at the same time — is Cloudflare enough?"*

Yes, but the important part is that **DataFilter should never touch Cloudflare's compute at all.**

| Workload | Where it runs | 120 concurrent cost |
|---|---|---|
| DataFilter parse + filter | The teacher's own browser (Web Worker) | **0 server requests, RM 0** |
| Dashboard read | Edge cache | ~120 req/s is noise for Cloudflare |
| SPDK registration | Worker + D1 atomic update | ~120 writes drain in well under 1s |
| Admin edits | Worker + D1 | negligible |

A 3,000-row × 61-column student export is roughly 2–4 MB. That is *small*. Parsing it in a browser takes ~0.3–1 s and filtering takes ~10–50 ms. Sending it to a server would be slower, cost money, and create a PDPA liability. **Browser-only is the cheaper and safer architecture, not a compromise.**

---

## 1. What changed from v1

| Area | v1 | v2 |
|---|---|---|
| Identity | Cirebon / Indonesian vocational school, "EST. 1985" | SMK Kampung Jawa, Klang. Est. **1997**. Verified KPM data |
| School code | BEA0099 | **BEA0106** (BEA0099 = SMK Sri Istana) |
| Address | Jalan Kota Raja | **Jalan Raja Nong, 41000 Klang** |
| Motto | "Berilmu · Beramal · Berbakti" (unconfirmed) | **ILMU TONGGAK JAYA** (read from the logo) |
| Hero | Five horizontal typographic bands | Full-bleed **video slider** + conveyor marquee (Delta pattern) |
| Dashboard cards | 4 fixed Google Sites | **6 admin-editable** cards backed by D1 |
| School content | 3 horizontally pinned panels | Full page with many sections + dedicated `/organisasi` |
| Navbar | Reference navbar from `dashboard part.html` | New **"belt"** navbar: centre logo medallion, motion-trail tabs |
| Scope | Landing only | Landing + dashboard + datafilter + SPDK + admin |
| Backend | "delegated to agents" | Explicit Cloudflare topology, schema and API |
| Auth | none | Seeded owner, admin-created accounts, roles, audit log |

---

## 2. Verified school identity

Use this table as the single source of truth. Anything not marked **Verified** is a placeholder and must not be published as fact.

| Field | Value | Status / source |
|---|---|---|
| Official name | Sekolah Menengah Kebangsaan Kampung Jawa | Verified (KPM school list) |
| Short name | SMK Kampung Jawa / SMKKJ | Verified |
| School code | **BEA0106** | Verified (KPM Selangor list) |
| District | PPD Klang | Verified |
| State | Selangor Darul Ehsan | Verified |
| Address | Jalan Raja Nong, 41000 Klang, Selangor | Verified |
| Phone | 03-3373 4348 | Verified (public listing) |
| Email | smkkgjawa@hotmail.com (public FB) · BEA0106@moe.edu.my (likely official) | **Confirm** |
| Motto | **ILMU TONGGAK JAYA** | Verified (logo artwork) |
| Founded | **1997** | Verified (logo artwork) |
| Sekolah Amanah | 2016 | Verified (public record) |
| World's Best School Prize | Top-10 finalist, *Overcoming Adversity*, 2022 (T4 Education) | Verified (T4, The Star, Utusan) |
| Historical enrolment | 2,137 students / 132 teachers (2009) | Historical only — do **not** present as current |
| Staff names | Pengetua + PKs + GKMPs are publicly listed | **Do not publish without written consent** |

**Content rule:** every number shown publicly is either (a) school-approved and dated, or (b) visibly labelled `Data demo`. No third option.

---

## 3. Product principles

1. **Public by default, admin by exception.** A parent, student or teacher should reach 90% of the site without logging in. Only editing requires auth.
2. **One domain, four jobs.** Landing, dashboard, datafilter and SPDK share one design system and one navigation. They do not share one bundle.
3. **Real content only.** No invented achievements, no stock photos implying real students, no "AI school" copy.
4. **Privacy is a feature, not a policy page.** Student rows never leave the browser. Public pages show aggregates only.
5. **Motion serves reading.** Slow, heavy, editorial. Nothing bounces. Every animation has a reduced-motion equivalent.
6. **Every link is editable without a developer.** If a teacher needs a new Google Drive URL, that is a form field, not a ticket.
7. **Bahasa Melayu first.** English is available in admin and data surfaces. No rojak in shipped UI copy.

---

## 4. Site map

```text
/                          Landing (public)
├── #hero                  video slider + marquee
├── #portal                6 redirect cards
├── #sekolah               about the school (multi-section)
├── #pencapaian            achievements (multi-section)
├── #statistik             stats teaser → /dashboard
├── #pasukan               team lanyard
└── footer                 sticky reveal, contact, login

/dashboard                 Analytics (public, aggregates only)
/datafilter                CSV/XLSX filter tool (public, browser-only)
/datafilter/privasi        "Verify it yourself" + PDPA notice
/spdk                      Student registration
/spdk/status               Check my placement
/spdk/guru                 Teacher console (login)
/organisasi                Organisation chart
/hubungi                   Contact + map + PIBG
/dasar-privasi             Privacy notice
/404                       Not found

/admin/login               Minimal login (no sign-up)
/admin                     Overview
/admin/pautan              Portal link manager
/admin/analitik            Analytics data entry
/admin/spdk                Units, quotas, roster, waitlist
/admin/akaun               Accounts & roles
/admin/audit               Audit log
```

Navbar exposes only: `Tentang` · `Pencapaian` · `Organisasi` (left) and `Dashboard` · `DataFilter` · `SPDK` (right), plus theme, plus profile/login. Everything else lives in the footer or in-page anchors.

---

## 5. Page specifications

### 5.0 Global shell

**Loading gate (first visit only).**
The screen must load *real* things, not fake a delay:

1. Inline SVG logo mark draws on (600 ms).
2. Counter runs to 100% weighted by: `document.fonts.ready` (30%), hero poster/first video `loadeddata` (40%), critical images `decode()` (20%), router mount (10%).
3. Minimum visible time **900 ms**, hard timeout **6 s** (then show the page anyway).
4. Exit: two-panel curtain wipe, 900 ms, `--ease-inout`.
5. Replays only once per session (`sessionStorage`), never on internal navigation.

**Navbar — "the belt".**
A 1080 px pill, fixed, with a **72 px circular logo medallion at the exact centre**, overlapping the pill's top and bottom edges (Delta's overlapping-logo move, but symmetrical). Left half holds three links; right half holds three links, the theme switch and the profile button. Active link is shown by the motion-trail indicator (reuse `C - motion navbar slider`), not an underline. On scroll past 80 px the pill compresses from 64 px to 56 px and its blur increases. Mobile: medallion stays centred, menu button left, theme right, full-screen overlay menu with staggered links.

**Theme.** Light is the default: warm cream canvas, deep green-black ink, gold accent. Dark is a deep green-black canvas. Red appears **only** in the logo and in destructive actions — same discipline Delta uses for its red triangle.

**Footer.** Delta-style: a sticky pre-footer band that reveals as the page ends, a 120 px wordmark, a 3-column link grid, contact block, and the admin login button.

---

### 5.1 Landing `/`

| # | Section | Content | Motion | Done when |
|---|---|---|---|---|
| 1 | Hero | 5 video slides, 78 svh, full width | 8 s hold, 1.1 s crossfade, 1.03→1 Ken Burns, per-slide progress bar | Full-bleed at 1440×900, no layout shift, poster fallback |
| 1b | Marquee belt | "SMKKJ 2027 · SELAMAT DATANG · ILMU TONGGAK JAYA · KLANG ·" | Two rows, opposite directions, 70 s linear, seamless 2× duplication | No visible seam, pauses on hover |
| 2 | Portal cards | 6 cards from D1 | Staggered 28 px rise, hover lift 2 px, image scale 1.04, gold rule draws | All 6 visible in one screen at 1440×900 |
| 3 | About | Profile, timeline, visi/misi, kurikulum, kokurikulum, facilities | Sticky section label, image parallax ±40 px, reveals | Every claim verified or labelled |
| 4 | Achievements | Akademik / Kokurikulum / Sekolah / Anugerah | Pinned horizontal run on desktop, vertical on mobile | Keyboard and touch can reach all four |
| 5 | Stats teaser | 4 headline numbers + "Lihat dashboard" | Count-up on enter, once | Numbers labelled with year and source |
| 6 | Team | Lanyard rail (provided component) | Autoplay flip, drag, pull | Works at 390 px as carousel |
| 7 | CTA | PIBG / contact / "Hubungi sekolah" | Gold button, 2 px lift | Focus visible, 44 px target |

**Hero slide copy (BM):**

| # | Display | Support |
|---|---|---|
| 01 | **ILMU TONGGAK JAYA** | Sekolah Menengah Kebangsaan Kampung Jawa · Klang, Selangor |
| 02 | **SEKOLAH AMANAH** | Dipercayai sejak 2016 untuk memimpin perubahan |
| 03 | **TERBAIK DUNIA** | Finalis World's Best School Prize 2022 · Overcoming Adversity |
| 04 | **GENERASI MADANI** | Akademik · Kokurikulum · Sahsiah |
| 05 | **SATU PUSAT** | Pautan, data dan pendaftaran dalam satu tempat |

**The spider easter egg.**
Trigger: scrolling out of the hero (ScrollTrigger progress 0→1), plus a click on the live clock widget at the hero's top-right to replay. An SVG spider (8 legs, two body segments) descends on a 1 px silk thread from above the viewport, hangs at ~40% height, its abdomen is a working analog clock, legs do a small crawl cycle, then it climbs back as you continue scrolling. Pure SVG + JS, no raster asset. `prefers-reduced-motion`: the spider never drops; a static spider illustration appears in the footer instead.

**Portal cards (default seed data):**

| Card | URL | Line |
|---|---|---|
| Kurikulum | sites.google.com/moe-dl.edu.my/site-kurikulum-smk-kg-jawa/home | Perancangan, pentaksiran dan hal ehwal akademik. |
| Hal Ehwal Murid | sites.google.com/moe-dl.edu.my/sitehemsmkkampungjawa/home | Kebajikan, disiplin dan pembangunan murid. |
| Kokurikulum | sites.google.com/moe-dl.edu.my/site-kokurikulum-smk-kampung-j/home | Badan beruniform, kelab, persatuan dan sukan. |
| SK@S | sites.google.com/moe-dl.edu.my/skpm-smkkj | Standard Kualiti Sekolah dan penilaian kendiri. |
| PIBG | *(confirm)* | Suara ibu bapa, guru dan komuniti. |
| e-Pembelajaran | *(confirm)* | Kelas maya, bahan dan tugasan. |

Every card is one `<a>` with `target="_blank"` and `rel="noopener noreferrer"`, plus a visible external-link glyph and an accessible label that includes "(buka di tab baharu)".

---

### 5.2 `/dashboard` — Analytics

Public. Aggregates only. No names, no IC numbers, no individual attendance.

**Layout**

1. Header strip: school name, academic year selector, `Kemas kini terakhir: 12 Nov 2026`, source badge.
2. KPI row (4): Jumlah murid · Jumlah guru · Bilangan kelas · Kehadiran bulanan.
3. Enrolment: area/line chart, 5 historical years + current, with a dashed projection. Toggle `Mengikut tahun` / `Mengikut tingkatan`.
4. Demographics: gender donut, race horizontal bars, religion horizontal bars.
5. Teachers: total, gender split, option/subject distribution.
6. Attendance: monthly bars with a target line.
7. Empty / stale / error states with a retry and a plain-language reason.

**Rules**

- Charts are hand-built SVG components (`LineChart`, `BarChart`, `Donut`, `Sparkline`) using design tokens — no chart library. This keeps the look on-brand and the bundle small.
- Every chart has a `<table>` fallback for screen readers and a "Muat turun CSV" action.
- If a metric has no approved data, render `—` with `Data belum disahkan`, never a zero.

**Data contract** (`MetricSnapshot`): `{ period: '2026', scope: 'school'|'form'|'gender'|'race'|'religion'|'teacher', key: string, value: number, unit: 'count'|'percent', source: string, updatedAt: string, approved: boolean }`.

---

### 5.3 `/datafilter` — the teacher tool

The full engine is specified in [`../../datafilter_plan_prompt.md`](../../datafilter_plan_prompt.md). This section defines how it plugs into SMKKJ.

**Non-negotiables carried over:** browser-only, no upload, no accounts, no telemetry, strict CSP `connect-src 'none'`, masked sensitive columns, summary export by default.

**Layout** (as requested):

```text
┌──────────────────────────────────────────────────────────────┐
│ school header strip: name · file type · rows · last loaded   │
├───────────────┬──────────────────────────────────────────────┤
│               │                                              │
│  FILTER RAIL  │        DROP ZONE  (empty state)              │
│  (right side  │        ────────────────────────              │
│   on desktop, │        or KPI + results table                │
│   drawer on   │                                              │
│   mobile)     │                                              │
│               │                                              │
└───────────────┴──────────────────────────────────────────────┘
```

You asked for "a box in the middle and a box beside it". Desktop: **drop zone centre, filter rail right, 320 px**. After load: filter rail right, results centre. On mobile the rail becomes a bottom sheet.

**Flow**

1. Drop a file (or pick a sample). `ArrayBuffer` only, never `fetch`.
2. Transfer to `engine.worker.ts`.
3. Detect header row (scan first 20 rows), detect file type from fingerprints, normalise headers (uppercase, strip spaces/punctuation).
4. Build columnar table; intern low-cardinality strings.
5. UI receives the **column list only** — the filter rail is generated from the real columns, no hard-coded fields.
6. Teacher clicks filters; worker returns counts + a masked preview.
7. Export: summary CSV/XLSX by default; row-level export behind a warning `<dialog>`.

**Why this scales:** the 3,000-row file lives in one teacher's RAM. 120 teachers = 120 independent 4 MB heaps. The server sees zero. The only shared resource is the static JS bundle, which is cached at the edge.

**Additions I recommend**

- Saved filter presets as a downloadable `.json` (no server).
- "Kombinasi" builder: up to 5 AND/OR rules with a plain-language sentence at the top ("Murid Tingkatan 3 **dan** beragama Islam").
- Derived fields: B40/M40/T20 from guardian income, unique guardians, age as-of date, IC gender cross-check.
- A one-click "salin ringkasan" that copies a BM sentence suitable for a WhatsApp report.

---

### 5.4 `/spdk` — co-curricular registration

This is the riskiest surface, so the plan changes the model, not just the UI.

**The real problem.** First-come-first-served + gender-locked units means boys can be left with only female-only units. Quota is a race, and the race is unfair. Fixing the screen does not fix the problem.

**Recommended model: ballot, not race.**

1. Teacher opens a window per form level (Tingkatan 5 first, then 4, 3…).
2. Student verifies identity (IC + name + class) against an imported roster, or enters a one-time code issued by the class teacher.
3. Student sees **only eligible units** — `gender`, `form`, `stream` and `PPKI` rules are applied before display.
4. Student ranks up to 3 choices in each category: **1 badan beruniform + 1 kelab/persatuan + 1 sukan**.
5. When the window closes, a deterministic matching pass assigns by preference, then quota, then a stable tiebreak (hashed student ID). No server race, no "fastest finger".
6. Results publish at a stated time. Waitlist is automatic.
7. Admin can override, swap and close a unit.

**Fallback mode: instant.** If the school insists on live first-come, the same UI runs with an atomic D1 update:

```sql
UPDATE spdk_units
SET taken = taken + 1
WHERE id = ?1 AND taken < quota
RETURNING taken, quota;
```

Zero rows returned = full. This is race-free without a lock. Add `UNIQUE(student_id, category)` and an idempotency key so a double-tap cannot double-book.

**Student UI**

- Step 1: identity. Step 2: three category columns with live quota bars. Step 3: review + receipt code.
- Each unit card: name, teacher, day/time, venue, quota `42/60`, eligibility chips, "Pilihan 1/2/3" control.
- Ineligible units are hidden by default, with a "Tunjuk semua" toggle that explains why each is unavailable.
- Mobile-first: this is used on phones in a school hall.

**Teacher console** (`/spdk/guru`)

- Live per-unit fill, waitlist, eligibility conflicts.
- Attendance per session.
- Issue/complaint inbox (the "kotak linta" you mentioned) with status.
- Export roster per unit (CSV) — this is the thing KPM export cannot do.

---

### 5.5 `/organisasi` — Organisation chart

A real page, not a section. Reached from the navbar dropdown.

- Top: Pengetua. Second row: PK Pentadbiran, PK HEM, PK Kokurikulum, PK Petang, PK Pendidikan Khas. Third row: GKMP Bahasa, Kemanusiaan, Sains & Matematik, Teknik & Vokasional. Fourth: unit heads (Bimbingan, Disiplin, Koordinasi, SPBT, etc.).
- Desktop: SVG connector lines, nodes as cream cards with a hairline border; hover lifts the node and dims the rest.
- Mobile: indented list with expandable branches, not a shrunken chart.
- Names and photos only with written consent; otherwise role + placeholder silhouette.
- Print stylesheet: A4 landscape, black on white, no motion.

---

### 5.6 `/admin` — Staff only

**Login.** One screen, no sign-up, no marketing copy, no "why choose us" panels. Email, password, one button, one line of help text. Seeded owner account from environment variables on first boot; thereafter accounts are created by an admin.

**Roles**

| Role | Can |
|---|---|
| `owner` | Everything, including creating admins and rotating the seed |
| `admin` | Links, analytics, SPDK, accounts (except owner) |
| `editor` | Links + analytics data entry |
| `teacher` | SPDK console for assigned units |
| `viewer` | Read-only admin overview + audit |

**Screens**

1. **Overview** — what changed recently, pending SPDK windows, stale analytics warning.
2. **Pautan** — table of portal cards: title, description, URL, image, category, visible, sort order, last edited by. Inline edit, drag to reorder, live preview of the card. This is the feature that removes "call a developer to change a link".
3. **Analitik** — upload the KPM export or enter numbers manually; preview the computed aggregates; publish. Only aggregates are written to D1.
4. **SPDK** — units, quotas, eligibility, windows, waitlist, overrides, exports.
5. **Akaun** — invite by email, assign role, deactivate, force password reset.
6. **Audit** — every mutation with actor, before/after, IP hash, timestamp.

**Auth implementation**

- `POST /api/auth/login` → verify PBKDF2-SHA256 (600k iterations, 32-byte salt) via WebCrypto.
- Session: random 32-byte token, stored **hashed** in D1, sent as `HttpOnly; Secure; SameSite=Lax` cookie, 8-hour sliding expiry.
- Rate limit: 5 attempts per 15 min per email + IP, exponential backoff.
- CSRF: double-submit token on all mutations.
- No password reset by email in v1 — admin resets. Fewer moving parts, fewer attack surfaces.

---

## 6. Content model (D1)

```ts
// portal_links
{ id, title, description, url, image_key, category, sort, visible, updated_by, updated_at }

// team_members
{ id, name, role, team, image_key, bio, tags_json, links_json, tone, consent_on_file, sort, visible }

// achievements
{ id, category: 'akademik'|'kokurikulum'|'sekolah'|'anugerah', year, title, detail, level, sort }

// timeline_events
{ id, year, title, detail, sort }

// metric_snapshots
{ id, period, scope, key, value, unit, source, approved, updated_at }

// spdk_units
{ id, category: 'uniform'|'kelab'|'sukan', name, teacher, day, time, venue, quota, taken,
  gender: 'L'|'P'|'any', forms_json, stream, ppki_ok, visible }

// spdk_registrations
{ id, student_ic_hash, student_name, form, class, unit_id, category, preference,
  status: 'pending'|'assigned'|'waitlist'|'rejected', receipt, created_at }

// admin_users
{ id, email, name, role, password_hash, salt, active, created_by, created_at, last_login }

// audit_log
{ id, actor_id, action, entity, entity_id, before_json, after_json, ip_hash, created_at }
```

Rules: `student_ic_hash` is a salted hash, never the raw IC. `metric_snapshots` holds aggregates only. No table ever stores a full student row.

---

## 7. Infrastructure

```text
Browser
  ├── Cloudflare Pages  → static SPA (immutable hashed assets, 1y cache)
  ├── Worker /api/*     → Hono router
  │     ├── D1          → links, analytics, SPDK, accounts, audit
  │     ├── R2          → hero videos, images, logos
  │     └── KV          → edge cache for public reads (60s TTL)
  └── Web Worker        → DataFilter engine (never leaves the device)
```

**API surface**

```text
GET    /api/public/links
GET    /api/public/metrics?period=2026
GET    /api/public/team
GET    /api/public/spdk/units?form=3

POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me

POST   /api/admin/links          PUT /api/admin/links/:id     DELETE /api/admin/links/:id
POST   /api/admin/metrics/import POST /api/admin/metrics/publish
POST   /api/admin/spdk/windows   POST /api/admin/spdk/assign
POST   /api/admin/accounts       PATCH /api/admin/accounts/:id
GET    /api/admin/audit

POST   /api/spdk/verify
POST   /api/spdk/register        GET /api/spdk/status/:receipt
```

**Environments:** `local` (wrangler dev + local D1), `preview` (Pages preview + preview D1), `production`.
**Secrets:** `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SESSION_SECRET`, `IC_HASH_PEPPER` — set with `wrangler secret put`, never in the repo. Local values live in `.dev.vars` and `.env.local`, both gitignored.

---

## 8. Security & privacy

- **Public pages** show aggregates only. No names, ICs, addresses, phone numbers or guardian income.
- **DataFilter** never transmits. Enforced by CSP `connect-src 'none'` and a Playwright test that asserts zero outbound requests.
- **SPDK** stores a salted hash of the IC, not the IC.
- **Admin** is the only authenticated surface. Every mutation is audited.
- **CSP:** `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self';`
- **Headers:** HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` denying camera/mic/geolocation.
- **PDPA:** a plain-BM privacy notice at `/dasar-privasi` naming the school as data controller, what is collected, why, retention, and how to request correction.

---

## 9. Performance budgets

| Metric | Budget |
|---|---|
| LCP (mobile, 4G) | < 2.5 s |
| CLS | < 0.05 |
| INP | < 200 ms |
| Initial JS (landing, gzip) | < 180 kB |
| Route JS (dashboard/datafilter/spdk) | lazy, each < 120 kB |
| Fonts | 3 families, subset, woff2, `font-display: swap`, preload only the two used above the fold |
| Hero video | poster first, `preload="none"`, 1080p max, < 6 MB per slide, lazy slides 2–5 |
| Images | AVIF/WebP, `srcset`, explicit dimensions |
| Third-party scripts | **zero** |

Lazy strategy: hero video loads first; lanyard, charts, parser and SPDK bundles are `React.lazy` + `IntersectionObserver`. The loading gate waits only for above-the-fold assets, never for the whole app.

---

## 10. Accessibility (WCAG 2.2 AA)

- Every interactive element is reachable and operable by keyboard, with a visible `:focus-visible` ring (gold on cream, cream on green).
- Colour contrast ≥ 4.5:1 for body, ≥ 3:1 for large text. Gold is never used for small text on cream.
- `prefers-reduced-motion: reduce` disables Lenis smoothing, pins, marquees, the spider and autoplay; content stays identical.
- Charts have table fallbacks. Video has captions or a text transcript, and never autoplays with sound.
- The lanyard keeps the component's existing keyboard model (`←/→`, `Home/End`, `Enter` to flip, `Esc` to close).
- Touch targets ≥ 44×44 px. The nav collapses rather than shrinking links.

---

## 11. Milestones

| # | Milestone | Deliverable | Acceptance |
|---|---|---|---|
| **M0** | Foundation | Vite + TS strict, Tailwind v4 tokens, fonts, router, shadcn init, `types.ts`, mock data, base layout | `pnpm build` clean, tokens visible, 404 route works |
| **M1** | Landing draft | Loading, hero, marquee, belt nav, 6 cards, about, achievements, lanyard, footer | Screenshots at 1440/1280/390, no console errors, all sections reachable |
| **M2** | Dashboard | Chart kit, KPI row, 4 chart blocks, states, CSV fallback | Mock data renders, keyboard + SR usable |
| **M3** | DataFilter | Worker engine, drop zone, generated filter rail, masking, export | 3k rows parse < 1 s, filter < 50 ms, zero network |
| **M4** | SPDK | Student ballot flow, teacher console, quota, eligibility | Gender-locked unit case resolved, double-submit blocked |
| **M5** | Admin + backend | Auth, link manager, analytics import, SPDK admin, audit | Seeded owner can log in; link edit reflects on `/` |
| **M6** | Ship | Cloudflare deploy, domain, CSP, Lighthouse, Playwright suite | Budgets met, PDPA page live, rollback tested |

Estimate: M0–M1 is the draft you review. M2–M4 can run in parallel after M1. M5 depends on the D1 schema. M6 is a day.

---

## 12. Open decisions

Blocking = cannot start the affected workstream until answered.

| # | Decision | My default | Blocking? |
|---|---|---|---|
| 1 | Build in `P - SMKKJ` or a fresh repo? | Stay in `P - SMKKJ`, delete the Cirebon hero | **Yes** |
| 2 | SPDK: ballot or instant first-come? | **Ballot** (solves the gender/quota problem) | **Yes** |
| 3 | Hero video source | Placeholder school footage now, real footage at M6 | No |
| 4 | Official email + PIBG + e-learning URLs | Placeholders, editable in admin | No |
| 5 | Publish staff names/photos? | Roles only until consent forms are collected | No |
| 6 | Current enrolment/teacher counts | `Data demo` label until school provides figures | No |
| 7 | Domain | `smkkj.edu.my` if available, else `smkkj.my` | No |
| 8 | Cloudflare account + API token | Needed at M5 only | No |
| 9 | Video hosting: R2 or Cloudflare Stream | R2 + `<video>` (cheaper), Stream if seeking matters | No |
| 10 | Language toggle in public UI? | No — BM only in public, EN in admin | No |

---

## 13. Additions I recommend (you did not ask, but they matter)

1. **A real 404 page.** You already have a reference; a school site with a broken link should not show a white screen.
2. **`/hubungi` with a map, phone, email and PIBG contact.** Parents look for this first.
3. **Print styles for the org chart and the SPDK receipt.** Schools still print.
4. **A "last updated" badge on every data surface.** Trust is a feature.
5. **A `/spdk/status` lookup by receipt code.** Stops the "did I get in?" WhatsApp flood.
6. **An admin audit log.** When a link breaks, you can see who changed it and when.
7. **A `Data demo` watermark component.** Makes it impossible to accidentally ship mock numbers.
8. **A `scripts/shots.mjs` screenshot harness.** Every agent run produces evidence at three widths; you review images, not descriptions.
9. **A `wiki/` folder for this project.** Decisions, gotchas and links survive context resets. Say the word and I will create it.

---

## 14. Definition of done for the draft

- `pnpm build` and `pnpm dev` both clean, zero TypeScript errors.
- Landing renders every section at 1440×900, 1280×800 and 390×844.
- No console errors or failed requests.
- Lenis smooth scroll + GSAP reveals work; reduced motion disables them.
- The belt navbar, loading gate, marquee and spider are all present.
- Every card and nav item points somewhere real or is visibly disabled.
- The lanyard works with the seeded leadership data.
- Screenshots are attached for review.
