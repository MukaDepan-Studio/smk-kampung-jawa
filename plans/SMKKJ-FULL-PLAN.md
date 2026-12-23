# SMKKJ Digital Campus — Full Plan

**School:** Sekolah Menengah Kebangsaan Kampung Jawa, Klang
**Code:** BEA0106 · **Founded:** 1997 · **Motto:** ILMU TONGGAK JAYA
**Document date:** 2026-12-08
**Status:** front end complete · backend implemented · audit clean · critique complete · **not deployed**
**Owner:** Meerul

This is the single consolidated plan. It replaces navigating between the master plan, design system, execution plan, critique and runbook. Those files still exist as the detailed source records; everything needed to understand, review, hand over or continue the work is here.

---

## Contents

1. [How to read this](#1-how-to-read-this)
2. [Executive summary](#2-executive-summary)
3. [School identity](#3-school-identity)
4. [Product principles](#4-product-principles)
5. [Routes and jobs](#5-routes-and-jobs)
6. [Architecture and stack](#6-architecture-and-stack)
7. [Design system](#7-design-system)
8. [Page specifications](#8-page-specifications)
9. [Data model](#9-data-model)
10. [Backend and API](#10-backend-and-api)
11. [Security and privacy](#11-security-and-privacy)
12. [Performance](#12-performance)
13. [Accessibility](#13-accessibility)
14. [Execution plan](#14-execution-plan)
15. [Build state](#15-build-state)
16. [Critique report](#16-critique-report)
17. [Two-week improvement plan](#17-two-week-improvement-plan)
18. [Deploy runbook](#18-deploy-runbook)
19. [Open decisions and blockers](#19-open-decisions-and-blockers)
20. [Definition of done](#20-definition-of-done)
21. [File index](#21-file-index)

---

## 1. How to read this

| If you are… | Read |
|---|---|
| The Pengetua or a teacher | §2, §3, §15, §16.1, §17 |
| Reviewing the design | §7, §8, §16.4 |
| A developer continuing the work | §6, §7, §8, §9, §10, §14, §21 |
| Deploying it | §18, §19 |
| Gemini iterating on the draft | §7, §8, §16, §17 |

**The rule that governs everything below:** every public number is either (a) school-approved and dated, or (b) visibly labelled `Data demo`. There is no third option. Every unverified field is `Data demo` or `—`, never an invented fact.

---

## 2. Executive summary

Build **one** school platform on **one** domain, not five separate apps.

| Surface | Route | Who | Job |
|---|---|---|---|
| Landing | `/` | Public | Identity, hero, portal cards, school story, achievements, team |
| Dashboard | `/dashboard` | Public | Enrolment, demographics, teachers, attendance — aggregates only |
| DataFilter | `/datafilter` | Teachers, no login | Drop a KPM CSV/XLSX, filter and count in the browser |
| SPDK | `/spdk` | Students and teachers | Co-curricular registration by ballot, with eligibility and quota |
| Organisasi | `/organisasi` | Public | Organisation chart |
| Hubungi | `/hubungi` | Public | Contact, map, PIBG |
| Admin | `/admin/*` | Staff only | Links, analytics, SPDK, accounts, audit |

**Stack:** React 19 · TypeScript (strict) · Vite 8 · Tailwind CSS v4 · GSAP ScrollTrigger · Lenis · shadcn/ui primitives.
**Host (planned):** Cloudflare Pages (static) · Workers (API) · D1 (relational) · R2 (media) · KV (cache).

### The scale answer, up front

The question was: *"120 teachers at the same time — is Cloudflare enough?"*

Yes, but the important part is that **DataFilter never touches Cloudflare's compute at all.**

| Workload | Where it runs | 120 concurrent cost |
|---|---|---|
| DataFilter parse + filter | The teacher's own browser (Web Worker) | **0 server requests, RM 0** |
| Dashboard read | Edge cache | ~120 req/s is noise for Cloudflare |
| SPDK registration | Worker + D1 atomic update | ~120 writes drain in well under 1 s |
| Admin edits | Worker + D1 | negligible |

A 3,000-row × 61-column student export is roughly 2–4 MB. That is small. Parsing it in a browser takes well under a second and filtering takes milliseconds. Sending it to a server would be slower, cost money and create a PDPA liability. **Browser-only is the cheaper and safer architecture, not a compromise.**

### What was actually built

- Eight public routes plus a full admin demo, all with real interactions and mock data behind the production contract.
- A five-lens independent critique at 7/10 on every lens, merged into one ranked backlog.
- A working Hono Worker with D1 migrations, PBKDF2 auth, sessions, CSRF, rate limiting, idempotent registration and a deterministic ballot.
- Verified numbers: build green, 160.7 kB gzip initial JS, 0 contrast failures across five routes light and two routes dark, 3,000 rows parsed in 70 ms, zero network requests after DataFilter loads.

### What is not done

- **Not deployed.** Needs a Cloudflare account, D1 and KV ids, a domain and secrets.
- **Not school-approved content.** Analytics, three achievement rows, the PIBG and e-learning URLs, and staff names remain demo or pending consent.
- **Critique fixes not implemented.** They were deliberately left as a plan.

---

## 3. School identity

Use this as the single source of truth. Anything not marked **Verified** is a placeholder and must not be published as fact.

| Field | Value | Status |
|---|---|---|
| Official name | Sekolah Menengah Kebangsaan Kampung Jawa | **Verified** (KPM school list) |
| Short name | SMK Kampung Jawa / SMKKJ | **Verified** |
| School code | **BEA0106** | **Verified** (KPM Selangor list) |
| District | PPD Klang | **Verified** |
| State | Selangor Darul Ehsan | **Verified** |
| Address | Jalan Raja Nong, 41000 Klang, Selangor | **Verified** |
| Phone | 03-3373 4348 | **Verified** (public listing) |
| Email | smkkgjawa@hotmail.com (public Facebook) · BEA0106@moe.edu.my (likely official) | **Confirm before publish** |
| Motto | **ILMU TONGGAK JAYA** | **Verified** (logo artwork) |
| Founded | **1997** | **Verified** (logo artwork) |
| Sekolah Amanah | 2016 | **Verified** (public record) |
| World's Best School Prize | Top-10 finalist, *Overcoming Adversity*, 2022 (T4 Education) | **Verified** (T4, The Star, Utusan) |
| Historical enrolment | 2,137 students / 132 teachers (2009) | Historical only — **never present as current** |
| Staff names | Pengetua, PKs and GKMPs are publicly listed | **Do not publish without written consent** |

### Identity corrections carried into v2

| Area | v1 (wrong) | v2 (current) |
|---|---|---|
| Identity | Cirebon / Indonesian vocational school, "EST. 1985" | SMK Kampung Jawa, Klang, est. 1997 |
| School code | BEA0099 | **BEA0106** (BEA0099 is SMK Sri Istana) |
| Address | Jalan Kota Raja | **Jalan Raja Nong, 41000 Klang** |
| Motto | "Berilmu · Beramal · Berbakti" | **ILMU TONGGAK JAYA** |
| Hero | Five typographic bands | Full-bleed photographic hero + conveyor marquee |
| Dashboard cards | 4 fixed Google Sites links | **6 admin-editable** cards backed by D1 |
| Scope | Landing only | Landing + dashboard + data filter + SPDK + admin |
| Backend | Delegated, undefined | Explicit Cloudflare topology, schema and API |
| Auth | None | Seeded owner, admin-created accounts, roles, audit log |

---

## 4. Product principles

1. **Public by default, admin by exception.** A parent, student or teacher reaches 90% of the site without logging in. Only editing requires auth.
2. **One domain, four jobs.** Landing, dashboard, DataFilter and SPDK share one design system and one navigation. They do not share one bundle.
3. **Real content only.** No invented achievements, no stock photos implying real students, no "AI school" copy.
4. **Privacy is a feature, not a policy page.** Student rows never leave the browser. Public pages show aggregates only.
5. **Motion serves reading.** Slow, heavy, editorial. Nothing bounces. Every animation has a reduced-motion equivalent.
6. **Every link is editable without a developer.** If a teacher needs a new Google Drive URL, that is a form field, not a ticket.
7. **Bahasa Melayu first.** English is available in admin and data surfaces. No rojak in shipped UI copy.
8. **Evidence over assertion.** A screenshot, a computed contrast ratio, a build output. "It works" is not a review artefact.
9. **Honesty is visible.** `Data demo`, "Akan dikemas kini", masked ICs and roles-only staff cards are design features, not disclaimers.

---

## 5. Routes and jobs

```text
/                          Landing (public)
├── #hero                  hero slider + marquee
├── #portal                6 redirect cards
├── #sekolah               about the school
├── #pencapaian            achievements
├── #statistik             stats teaser → /dashboard
├── #pasukan               team lanyard
└── footer                 sticky reveal, contact, admin login

/dashboard                 Analytics (public, aggregates only)
/datafilter                CSV/XLSX filter tool (public, browser-only)
/datafilter/privasi        "Verify it yourself" + PDPA notice
/spdk                      Student registration
/spdk/status               Check placement by receipt
/spdk/guru                 Teacher console (login in production, open in demo)
/organisasi                Organisation chart
/hubungi                   Contact + map + PIBG
/dasar-privasi             Privacy notice
/404                       Not found

/admin/login               Minimal login (no sign-up)
/admin                     Overview
/admin/pautan              Portal link manager
/admin/analitik            Analytics data entry
/admin/spdk                Units, quotas, roster, waitlist
/admin/akaun               Accounts and roles
/admin/audit               Audit log
```

**Navbar exposes only:** `Tentang` · `Pencapaian` · `Organisasi` on the left, `Dashboard` · `DataFilter` · `SPDK` on the right, plus theme and login. Everything else lives in the footer or in-page anchors.

**Known gaps at this layer:** `/dasar-privasi` and `/datafilter/privasi` are linked but not built (404). Contact is reachable only through the `Organisasi` dropdown, and `/hubungi` marks `Organisasi` active. Both are P0/P1 fixes in §16.

---

## 6. Architecture and stack

```text
Browser
  ├── Cloudflare Pages  → static SPA, immutable hashed assets, 1y cache
  ├── Worker /api/*     → Hono router
  │     ├── D1          → links, analytics, SPDK, accounts, audit
  │     ├── R2          → hero videos, images, logos
  │     └── KV          → edge cache for public reads (60 s TTL)
  └── Web Worker        → DataFilter engine, never leaves the device
```

### Front end

| Layer | Choice | Why |
|---|---|---|
| Framework | React 19 | Required; concurrent rendering; no framework migration |
| Build | Vite 8 | Fast HMR, route-level chunks |
| Language | TypeScript strict | Contract-first; `types.ts` is shared with the Worker |
| Styling | Tailwind v4 + tokens in `index.css` | Tokens are the visual contract; no hex in JSX |
| Routing | React Router 7 | Lazy route chunks |
| Motion | GSAP ScrollTrigger + Lenis | Lenis does the scroll (`lerp 0.1`); GSAP drives reveals |
| Charts | Hand-built SVG | No chart library; on-brand, small, accessible |
| Parsing | PapaParse + SheetJS | CSV and XLSX in the Worker |
| Icons | lucide-react | No emoji |

**Dependency budget:** `gsap`, `lenis`, `react-router-dom`, `papaparse`, `xlsx`, `clsx`, `tailwind-merge`, `class-variance-authority`, `lucide-react`. No new dependency without a one-line justification.

### Backend

| Layer | Choice |
|---|---|
| Runtime | Cloudflare Workers |
| Router | Hono |
| Database | D1 (SQLite), two migrations |
| Media | R2 |
| Cache | KV |
| Auth | PBKDF2-SHA256 via WebCrypto, 600k iterations, hashed session tokens |
| Worker bundle | **35.70 kB gzip** (dry-run) |

---

## 7. Design system

> This section is the visual contract. If a value is not here, it does not go in the UI.

### 7.1 The idea in one line

**A heritage institution that behaves like a design magazine.** Warm paper, deep green ink, one gold accent, oversized condensed type colliding with a high-contrast serif. Slow, heavy motion. Nothing bounces.

**Not:** techy, glassy, gradient-heavy, purple, "AI startup", three centred feature cards.

### 7.2 Colour

| Colour | Hex | Role |
|---|---|---|
| School green | `#366927` | Primary brand, key surfaces |
| Deep green | `#24471A` | Hover, borders on green, stats band, dark depth |
| School gold | `#F8B90A` | **One accent.** Rules, active states, CTA, highlights |
| School red | `#BD1B19` | **Logo only** + destructive actions. Never decorative |
| Ink | `#1A1510` | Body text on cream |
| Cream | `#FBF4EC` | Default canvas |

**The Delta discipline:** saturated colour is reserved for the logo and one CTA. Everything else is paper, ink, green and gold. This single rule is what stops the site looking like a template.

#### Shipped tokens (light)

| Token | Value | Note |
|---|---|---|
| `--canvas` | `#FBF4EC` | Cream paper |
| `--canvas-warm` | `#F6E9DA` | Secondary band |
| `--surface` | `#FFFDFA` | Cards |
| `--ink` | `#1A1510` | Near-black, 15.9:1 on cream |
| `--ink-soft` | `#4A4038` | Secondary text |
| `--muted` | `#6F6153` | **Corrected from `#8A7B6C`** (3.75:1 → 5.5:1) |
| `--line` | `#E4D6C6` | Hairline |
| `--line-strong` | `#CDB9A4` | Strong hairline |
| `--gold` | `#F8B90A` | Surfaces only, never small text on cream |
| `--gold-soft` | `#FDF0C9` | Decorative wash |
| `--gold-ink` | `#8A6500` | **New.** Gold-family text on cream, 4.88:1 |
| `--on-gold` | `#1A1510` | **New.** Text on every gold surface, fixed in both themes |
| `--ring` | `var(--gold-ink)` | Focus ring, light |

#### Shipped tokens (dark)

| Token | Value | Note |
|---|---|---|
| `--canvas` | `#12180F` | Deep green-black |
| `--surface` | `#222D1C` | **Corrected from `#1B2416`** (0.7% ΔL → real separation) |
| `--ink` | `#F7EEE2` | Cream |
| `--muted` | `#A79B8A` | Muted cream |
| `--line` | `#33402B` | Hairline |
| `--gold-ink` | `#F8B90A` | In dark, gold text is the bright gold |
| `--ring` | `var(--gold)` | Focus ring, dark |

**Rules:**
- Dark mode flips surface and text tokens only. Brand, gold and red never change.
- `bg-gold` and `bg-gold-soft` must always pair with `text-on-gold`. This was the dark-mode blocker: cream on gold measured 1.53:1 and cream on gold-soft 1.01:1.
- Gold is never used for small text on cream. Use `--gold-ink`.
- Red appears once, in the logo, plus destructive confirms.

### 7.3 Type

Three families, three jobs. Self-hosted woff2 via `@fontsource`, subset to Latin, `font-display: swap`.

| Role | Family | Spec |
|---|---|---|
| Shout | Barlow Condensed 700 | `clamp(56px, 9vw, 132px) / .92 / -0.045em`, uppercase |
| Display serif | Fraunces 300 | `clamp(40px, 5.5vw, 80px) / .98 / -0.02em` |
| Section title | Fraunces 300 | `clamp(32px, 4vw, 56px) / 1.05 / -0.02em` |
| Card title | Fraunces 400 | `24px / 1.15` |
| Body large | Inter 400 | `19px / 1.55` |
| Body | Inter 400 | `16px / 1.6` |
| Label | Barlow Condensed 600 | `11px / 1 / .18em`, uppercase |
| Micro | Inter 500 | `12px / 1.3` |
| Data | Inter 500 | `tabular-nums` |

**The mixed-size headline trick:**

```html
<h1 class="display-condensed">
  ILMU <em class="display-serif">tonggak</em> JAYA
</h1>
```

`em` = Fraunces 300 at `0.46em`, italic optional, no underline.

**Data typography preference, as shipped:** analytics numbers are **Barlow Condensed 700**, near-black `var(--ink)`, tabular numerals. Units are 0.36em and muted. This is deliberate: numbers shout, labels explain.

**Known type drift:** the bottom of the scale was never enforced. Form labels are 11px condensed caps, chips are 10px, KPI provenance 10.5px, lanyard roles 8.9px. On phones the hero is 44px while the next section heading is 56px, so the hierarchy inverts. See §16.3.

### 7.4 Layout and shape

- Max content width `1440px`; gutters `clamp(20px, 2.7vw, 40px)`.
- 12-column grid desktop, 6 tablet, 4 mobile.
- Section padding `--section-y` (`clamp(96px, 12vh, 160px)`). No section touches another without 96px of air or a hairline.
- Hairline rules are `1px solid var(--line)`. They do the structural work shadows would do in a lesser design.
- Media and cards `4px`. Pills `999px`. Inputs `6px`. Nothing else.
- Elevation is reserved for lifted paper: `--shadow-1`, `--shadow-2`.

### 7.5 Components

#### Belt navbar

```text
┌───────────────────────────────────────────────────────────┐
│  Tentang   Pencapaian   Organisasi  ( LOGO )  Dashboard … │
└───────────────────────────────────────────────────────────┘
```

- Pill: `1080px` max, `64px` tall, cream at 82% opacity, `backdrop-filter: blur(18px) saturate(1.1)`, 1px border.
- Medallion: `72px` circle, centred, overlaps both pill edges. The only element allowed to break the pill.
- Links: Barlow Condensed 600, 12px, `.14em`, uppercase.
- Active indicator: motion-trail pill, not an underline.
- Scroll: pill compresses to 56px, blur and shadow increase.
- Mobile: medallion stays centred, menu left, theme right, full-screen cream overlay with staggered links.
- Focus: `2px solid var(--gold-ink)` light, `var(--gold)` dark.

#### Buttons

| Variant | Use | Style |
|---|---|---|
| `btn-gold` | Primary CTA | Gold fill, `--on-gold` text, pill, arrow circle |
| `btn-outline` | Secondary | 1px ink border, transparent, pill |
| `btn-ghost` | Tertiary | Text + arrow |
| `btn-dark` | On cream | Deep green fill, cream text |

Hover `translateY(-2px)`, arrow `scale(1.08)`, `--t-fast`. Active returns to 0. Focus ring always visible.

#### Portal card

4px radius, surface, hairline, no rest shadow. 4:3 media, `saturate(.92)`. Index `01` top-left, Fraunces title, one-line description, 32px arrow circle. Hover: card lifts 2px, image scales 1.04, gold rule draws, arrow fills gold (text flips to `--on-gold`). The whole card is the anchor; no nested links.

#### Marquee

Two rows, opposite directions, 70s and 78s linear, seamless 2× duplication. Barlow Condensed 700, `clamp(28px, 4vw, 56px)`, gold `·` separators. Pauses on hover and reduced motion. `aria-hidden`, with one visually hidden copy of the sentence in the DOM.

#### Chart kit

`LineChart`, `BarChart`, `Donut`, `Sparkline`, hand-built SVG, no library.

- Stroke 2px, round caps. Grid 1px dashed `--line`, no chart border.
- Gold for the current period, green for history, dashed muted for projection.
- Draw-on `stroke-dashoffset` 1.2s, once, on enter.
- Every chart pairs with `<table class="sr-only">` and a visible "Muat turun CSV".

#### Lanyard rail

The provided `team-lanyard-rail.tsx`, mapped to chart tones. **Do not publish names without consent**; role-only cards until forms return. Currently the component is the least on-system element (five tones, bevels, red straps, dot grid) and is the main P2 design fix.

#### Footer

Sticky pre-footer band revealing as the page ends, oversized wordmark, three link columns (`Sekolah`, `Akses`, `Hubungi`), contact block, privacy and admin login. The admin login lives here and in the navbar profile icon, nowhere else.

**Drift:** contract says 120px wordmark, shipped is 316.8px, critique recommends 180px.

### 7.6 Motion

Everything sits on **Lenis** at `lerp: 0.1`, `smoothWheel: true`. GSAP drives what happens on scroll.

```ts
const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false });
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
lenis.on("scroll", ScrollTrigger.update);
```

| Element | Motion | Value |
|---|---|---|
| Hero slide | Crossfade | 1.1s, 8s hold |
| Hero media | Ken Burns | `scale 1.03 → 1`, 8s linear |
| Marquee | Linear loop | 70s / 78s |
| Section reveal | Rise + fade | 28px, .9s, `--ease` |
| Image parallax | `yPercent` | ±6, scrub |
| Sticky label | Pin | 1 viewport |
| Card hover | Lift | -2px, .25s |
| Arrow | Scale | 1.08, .25s |
| Theme change | Colour only | .5s, no layout animation |
| Loading exit | Curtain | .9s, `--ease-inout` |
| Spider | Scroll-scrubbed | thread 0→360px, crawl 8fps |

**Forbidden:** spring or bounce easing, `ease-in-out` on layout, anything over 1.2s except marquees, parallax on text, scroll-jacking that traps input.

**Reduced motion:** Lenis off (`lerp: 1`), pins become static stacks, marquee static, spider hidden, hero crossfade becomes a 200ms fade. Content is identical.

### 7.7 Copy rules

- BM first. Sentence case for serif copy, UPPERCASE for condensed shout lines.
- No exclamation marks. Never "Selamat Datang ke laman web rasmi" as a headline.
- Numbers always carry a unit and a period: `2,137 murid · 2009`.
- Never write "kami komited untuk…" — say what the school does.
- Buttons are verbs: `Buka portal`, `Lihat dashboard`, `Daftar sekarang`, `Muat turun`.
- Error copy explains the fix, not the failure.
- Honesty copy is not fine print: `Data demo`, `Draf`, `Akan dikemas kini`, `Data setakat`.

### 7.8 Anti-patterns

- Purple or blue gradients, glass cards, neon, glow.
- Uniform rounded cards with heavy shadows.
- A centred marketing hero with three feature cards.
- Inter as the only voice.
- Emoji as icons.
- More than one accent colour per screen.
- Animating `width`, `height`, `top`, `left`.
- A loading screen that fakes progress.
- A login page with marketing copy.
- Autoplaying video with sound.
- Charts with 3D, gradients or more than six colours.
- The same figure presented as both 2009 and current.

### 7.9 Quality gate per section

- [ ] Screenshot at 1440×900, 1280×800, 390×844.
- [ ] No horizontal scroll at any width.
- [ ] Contrast passes AA.
- [ ] Keyboard reaches every control; focus is visible.
- [ ] Reduced motion leaves content intact.
- [ ] No layout shift when images load.
- [ ] No console errors.
- [ ] No unverified claim.

---

## 8. Page specifications

### 8.0 Global shell

**Loading gate (first visit only).** It must load real things, not fake a delay.

1. Inline SVG logo mark draws on (600ms).
2. Counter runs to 100% weighted by `document.fonts.ready` (30%), hero poster/first video `loadeddata` (40%), critical image `decode()` (20%), router mount (10%).
3. Minimum visible 900ms, hard timeout 6s.
4. Exit: two-panel curtain wipe, 900ms, `--ease-inout`.
5. Replays once per session, never on internal navigation.

**Navbar** as §7.5. **Theme** light default, dark deep green-black. **Footer** sticky reveal as §7.5.

### 8.1 Landing `/`

| # | Section | Content | Motion | Done when |
|---|---|---|---|---|
| 1 | Hero | Photographic slides, 78svh, full width | 8s hold, 1.1s crossfade, Ken Burns, per-slide progress | Full-bleed at 1440×900, no layout shift, poster fallback |
| 1b | Marquee | "SMKKJ · SELAMAT DATANG · ILMU TONGGAK JAYA · KLANG" | Two rows, opposite, 70s/78s, seamless | No seam, pauses on hover |
| 2 | Portal cards | 6 cards from D1 | 28px stagger, hover lift, gold rule | All six in one screen at 1440×900 |
| 3 | About | Profile, timeline, visi/misi, curriculum, facilities | Sticky label, parallax ±40px | Every claim verified or labelled |
| 4 | Achievements | Akademik / Kokurikulum / Sekolah / Anugerah | Pinned horizontal desktop, vertical mobile | Keyboard and touch reach all four |
| 5 | Stats teaser | 4 headline numbers + "Lihat dashboard" | Count-up once | Year and source on every number |
| 6 | Team | Lanyard rail | Autoplay flip, drag, pull | Works at 390px as a carousel |
| 7 | CTA | PIBG, contact, "Hubungi sekolah" | Gold button, 2px lift | Focus visible, 44px target |

**Hero slide copy (BM):**

| # | Display | Support |
|---|---|---|
| 01 | **ILMU TONGGAK JAYA** | Sekolah Menengah Kebangsaan Kampung Jawa · Klang, Selangor |
| 02 | **SEKOLAH AMANAH** | Dipercayai sejak 2016 untuk memimpin perubahan |
| 03 | **TERBAIK DUNIA** | Finalis World's Best School Prize 2022 · Overcoming Adversity |
| 04 | **GENERASI MADANI** | Akademik · Kokurikulum · Sahsiah |
| 05 | **SATU PUSAT** | Pautan, data dan pendaftaran dalam satu tempat |

**The spider easter egg.** Triggered by scrolling out of the hero, replayable by clicking the clock widget. An SVG spider descends on a 1px silk thread, hangs at ~40% height, its abdomen is a working analog clock, legs crawl, then it climbs back. Pure SVG and JS. Under reduced motion the spider never drops; a static illustration sits in the footer instead.

**Portal card seed data:**

| Card | URL | Line |
|---|---|---|
| Kurikulum | sites.google.com/moe-dl.edu.my/site-kurikulum-smk-kg-jawa/home | Perancangan, pentaksiran dan hal ehwal akademik. |
| Hal Ehwal Murid | sites.google.com/moe-dl.edu.my/sitehemsmkkampungjawa/home | Kebajikan, disiplin dan pembangunan murid. |
| Kokurikulum | sites.google.com/moe-dl.edu.my/site-kokurikulum-smk-kampung-j/home | Badan beruniform, kelab, persatuan dan sukan. |
| SK@S | sites.google.com/moe-dl.edu.my/skpm-smkkj | Standard Kualiti Sekolah dan penilaian kendiri. |
| PIBG | *confirm* | Suara ibu bapa, guru dan komuniti. |
| e-Pembelajaran | *confirm* | Kelas maya, bahan dan tugasan. |

Every card is one `<a>` with `target="_blank"`, `rel="noopener noreferrer"`, a visible external-link glyph and an accessible label including "(buka di tab baharu)".

### 8.2 Dashboard `/dashboard`

Public. Aggregates only. No names, IC numbers or individual attendance.

**Layout**

1. Header strip: school name, year selector, `Kemas kini terakhir`, source badge.
2. KPI row: Jumlah murid · Jumlah guru · Bilangan kelas · Kehadiran bulanan.
3. Enrolment: line/area chart, five historical years plus current, dashed projection. Toggle by year or form.
4. Demographics: gender donut, race bars, religion bars.
5. Teachers: total, gender split, option distribution.
6. Attendance: monthly bars with a target line.
7. Empty, stale and error states with a retry and a plain-language reason.

**Rules**

- Charts are hand-built SVG on tokens, no library.
- Every chart has a `<table>` fallback and CSV download.
- A metric with no approved data renders `—` with `Data belum disahkan`, never a zero.

**Data contract:**

```ts
{ period: '2026', scope: 'school'|'form'|'gender'|'race'|'religion'|'teacher'|'attendance',
  key: string, value: number, unit: 'count'|'percent', source: string,
  updatedAt: string, approved: boolean }
```

### 8.3 DataFilter `/datafilter`

The non-negotiables: **browser-only, no upload, no accounts, no telemetry, strict CSP `connect-src 'none'`, masked sensitive columns, summary export by default.**

**Layout**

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

Desktop: drop zone centre, filter rail right at 320px. After load: rail right, results centre. Mobile: rail becomes a bottom sheet.

**Flow**

1. Drop a file or pick a sample. `ArrayBuffer` only, never `fetch`.
2. Transfer to `engine.worker.ts`.
3. Detect header row (scan first 20 rows), detect type from fingerprints, normalise headers.
4. Build a columnar table; intern low-cardinality strings.
5. UI receives the **column list only**; the rail is generated from real columns, no hard-coded fields.
6. Teacher combines up to five AND/OR rules; worker returns counts and a masked preview.
7. Export summary CSV/XLSX by default; row-level export behind a warning `<dialog>`.

**Why it scales:** the 3,000-row file lives in one teacher's RAM. 120 teachers = 120 independent 4 MB heaps. The server sees zero.

**Shipped additions:** saved filter presets as downloadable JSON (no server), a plain-language combination sentence ("Murid Tingkatan 3 **dan** beragama Islam"), B40/M40/T20 derivation from guardian income, unique guardian count, age as-of date, IC gender cross-check, one-click "salin ringkasan" for WhatsApp.

**Measured:** 3,000 rows parsed in **70ms**, filtered in **2–5ms**, **zero requests after load**.

### 8.4 SPDK `/spdk`

The riskiest surface, so the plan changes the model, not just the UI.

**The real problem.** First-come-first-served plus gender-locked units leaves boys with only female-only units. Quota becomes a race, and the race is unfair. Fixing the screen does not fix the problem.

**The model: ballot, not race.**

1. A teacher opens a window per form level (Tingkatan 5 first, then 4, 3…).
2. The student verifies identity (IC + name + class) against a roster, or uses a one-time code from the class teacher.
3. The student sees **only eligible units**; gender, form, stream and PPKI rules apply before display.
4. The student ranks up to 3 choices in each category: one badan beruniform, one kelab/persatuan, one sukan.
5. When the window closes, a deterministic pass assigns by preference, then quota, then a stable tiebreak (hashed student ID). No server race, no fastest finger.
6. Results publish at a stated time. Waitlist is automatic.
7. Admin can override, swap and close a unit.

**Instant fallback.** If the school insists on live first-come, the same UI runs with a race-free atomic update:

```sql
UPDATE spdk_units
SET taken = taken + 1
WHERE id = ?1 AND taken < quota
RETURNING taken, quota;
```

Zero rows means full. Add `UNIQUE(student_id, category)` and an idempotency key so a double-tap cannot double-book.

**Student UI.** Step 1 identity, step 2 three category columns with live quota bars, step 3 review, step 4 receipt. Each unit shows name, teacher, day/time, venue, `42/60`, eligibility chips and a rank control. Ineligible units are hidden, with "Tunjuk semua" explaining why. Mobile-first: used on phones in a school hall.

**Teacher console `/spdk/guru`.** Live fill, waitlist, eligibility conflicts, attendance per session, issue inbox, roster export per unit.

**Known gaps:** no window or result dates anywhere in the flow. In the public demo the console is not gated and shows student-shaped names. Both are in the backlog.

### 8.5 Organisasi `/organisasi`

- Pengetua; then PK Pentadbiran, PK HEM, PK Kokurikulum, PK Petang, PK Pendidikan Khas; then GKMP Bahasa, Kemanusiaan, Sains & Matematik, Teknik & Vokasional; then unit heads.
- Desktop: SVG connectors, cream cards, hover lift and dim.
- Mobile: indented expandable list, not a shrunken chart.
- Names and photos only with written consent; otherwise role + silhouette.
- Print stylesheet: A4 landscape, black on white, no motion.

### 8.6 Hubungi `/hubungi`

Address, phone, email, office hours, map or a static location card, PIBG contact. **Current state:** the email, office hours and map are unverified or invented. This page cannot ship until the school confirms them.

### 8.7 Admin `/admin`

**Login.** One screen, no sign-up, no marketing copy. Email, password, one button, one line of help. Seeded owner from environment variables on first boot; thereafter admins create accounts.

**Roles**

| Role | Can |
|---|---|
| `owner` | Everything, including creating admins and rotating the seed |
| `admin` | Links, analytics, SPDK, accounts (except owner) |
| `editor` | Links and analytics entry |
| `teacher` | SPDK console for assigned units |
| `viewer` | Read-only overview and audit |

**Screens**

1. **Overview** — recent changes, pending SPDK windows, stale analytics warning.
2. **Pautan** — title, description, URL, image, category, visible, sort, last edited by. Inline edit, drag reorder, live card preview. This is the feature that removes "call a developer to change a link".
3. **Analitik** — upload a KPM export or enter numbers, preview aggregates, publish. Only aggregates reach D1.
4. **SPDK** — units, quotas, eligibility, windows, waitlist, overrides, exports.
5. **Akaun** — invite, role, deactivate, force reset.
6. **Audit** — every mutation with actor, before/after, IP hash, timestamp.

**Auth implementation**

- `POST /api/auth/login` verifies PBKDF2-SHA256 (600k iterations, 32-byte salt) via WebCrypto.
- Session: random 32-byte token, stored **hashed** in D1, sent as `HttpOnly; Secure; SameSite=Lax`, 8-hour sliding expiry.
- Rate limit: 5 attempts per 15 minutes per email + IP, exponential backoff.
- CSRF: double-submit token on all mutations.
- No email reset in v1; an admin resets. Fewer moving parts, fewer surfaces.

### 8.8 404 and privacy

Branded 404 exists and is tested. Privacy notices do not exist yet. `/dasar-privasi` must name the school as data controller, list what SPDK stores (hashed IC, receipt), state retention, and explain correction requests. It is the top P0 item.

---

## 9. Data model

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

**Rules:** `student_ic_hash` is a salted hash, never the raw IC. `metric_snapshots` holds aggregates only. No table ever stores a full student row.

**Seed state after migrations:** 6 links, 8 team members (consent 0), 7 achievements, 5 timeline events, 35 metrics (approved 0), 12 units. The zeros are honest: `/api/public/team` returns `[]` until consent, metrics stay empty until publish.

---

## 10. Backend and API

### Endpoints

```text
GET    /api/public/links
GET    /api/public/metrics?period=2026
GET    /api/public/team
GET    /api/public/spdk/units?form=3
GET    /api/public/spdk/window

POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me

POST   /api/admin/links          PUT /api/admin/links/:id     DELETE /api/admin/links/:id
GET    /api/admin/links
POST   /api/admin/metrics/import POST /api/admin/metrics/publish
POST   /api/admin/spdk/windows   POST /api/admin/spdk/assign
GET    /api/admin/spdk/units
POST   /api/admin/accounts       PATCH /api/admin/accounts/:id
GET    /api/admin/accounts
GET    /api/admin/audit

POST   /api/spdk/verify
POST   /api/spdk/register        GET /api/spdk/status/:receipt
```

### Implementation

- Hono on Workers; D1 for all persistent state; R2 for media; KV for public-read caching.
- `worker/auth.ts`: PBKDF2, 600k iterations, constant-time compare.
- `worker/ballot.ts`: deterministic preference → quota → hashed-tiebreak assignment.
- `worker/csv.ts`: KPM CSV import, aggregate computation, publish gate.
- `worker/ratelimit.ts`: D1-backed attempt counting.
- `worker/validate.ts`: hand-written request validation, no extra dependency.
- `src/lib/api.ts`: typed client sharing `src/lib/types.ts` with the frontend.

### Verified behaviour (local `wrangler dev`, fresh D1)

| Check | Result |
|---|---|
| `tsc -p tsconfig.worker.json --noEmit` | clean |
| `wrangler deploy --dry-run` | **35.70 kB gzip** |
| Migrations applied | 20 + 7 commands |
| `GET /api/public/links` | 200, 6 rows |
| `POST /api/auth/login` | 200, `HttpOnly; Secure; SameSite=Lax` cookie, 8 h |
| `GET /api/auth/me` | 200 owner |
| `POST /api/spdk/register` twice | same receipt both times |
| Smoke script | **7/7** |
| CSRF without header | 403 |
| Ballot assignment | rank 1 assigned |
| Rate limit | 401 ×5 → 429, `Retry-After: 899` |
| Viewer role hitting admin route | 403 |
| CSV import → publish | 5 rows, audit rows written |

**Local caveat:** port 8787 was occupied by an unrelated process during testing, so the Worker ran on 8799. `wrangler.toml` still targets 8787.

---

## 11. Security and privacy

- **Public pages** show aggregates only. No names, ICs, addresses, phone numbers or guardian income.
- **DataFilter** never transmits. Enforced by CSP `connect-src 'none'` and a test that asserts zero outbound requests.
- **SPDK** stores a salted hash of the IC, not the IC.
- **Admin** is the only authenticated surface. Every mutation is audited.
- **CSP:** `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self';`
- **Headers:** HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` denying camera, mic and geolocation.
- **PDPA:** plain-BM notice at `/dasar-privasi` naming the school as controller, what is collected, why, retention and how to request correction.

**Privacy statements that must be literally true:** the current DataFilter copy says "Tiada rangkaian selepas halaman dimuatkan", but the worker is fetched after mount. It should read "Fail tidak dihantar ke mana-mana. Semua pemprosesan dalam tab ini."

---

## 12. Performance

### Budgets

| Metric | Budget |
|---|---|
| LCP (mobile, 4G) | < 2.5s |
| CLS | < 0.05 |
| INP | < 200ms |
| Initial JS, landing, gzip | < 180 kB |
| Route JS | lazy, each < 120 kB |
| Fonts | 3 families, woff2, swap, preload two |
| Hero video | poster first, `preload="none"`, 1080p max, < 6 MB each, lazy slides 2–5 |
| Images | AVIF/WebP, `srcset`, explicit dimensions |
| Third-party scripts | **zero** |

### Measured

| Claim | Value |
|---|---|
| Initial JS | **160.72 kB gzip** (budget 180) |
| Dashboard chunk | 10.54 kB gzip |
| DataFilter chunk | 12.69 kB gzip |
| SPDK chunk | 11.13 kB gzip |
| Admin chunk | 18.44 kB gzip |
| DataFilter parse | 3,000 rows / **70 ms** |
| DataFilter filter | **2–5 ms** |
| Worker bundle | **35.70 kB gzip** |

Lazy strategy: hero media first; lanyard, charts, parser and SPDK behind `React.lazy` and `IntersectionObserver`. The loading gate waits for above-the-fold only.

---

## 13. Accessibility

WCAG 2.2 AA target, with real implementation behind most of it:

- Keyboard reaches every control; `:focus-visible` ring is gold-ink on light, gold on dark, including the nav dropdown.
- Contrast: `--muted` 5.5:1, `--gold-ink` 4.88:1, `--on-gold` 15.9:1 on gold. **0 automated failures** across five routes light and two dark.
- `prefers-reduced-motion: reduce` disables Lenis smoothing, pins, marquees, the spider and autoplay; content stays identical.
- Charts have table fallbacks and CSV.
- Skip link, trapped mobile dialog, native `<dialog>` for destructive export.
- Lanyard keeps its keyboard model (`←/→`, `Home/End`, `Enter`, `Esc`).
- Touch targets ≥ 44×44px; nav collapses rather than shrinking links.

**Still open:** hero `<h1>` sits in an `aria-live` region and re-announces every 9 seconds; the loading curtain leaves the page tabbable; no pause control for hero and lanyard autoplay. These are P0/P1.

---

## 14. Execution plan

**Operating model:** one orchestrator, parallel subagents, hard integration gates. Subagents get pointers to plan files, not transcripts.

### Workstreams

| ID | Workstream | Owns | Depends on |
|---|---|---|---|
| **W0** | Foundation | `main.tsx`, `App.tsx`, routes, `types.ts`, tokens, mock data, build config | — |
| **W1** | Loading + hero + marquee + spider | `sections/hero/*`, `LoadingGate.tsx` | W0 |
| **W2** | Belt navbar + menu + theme | `components/nav/*` | W0 |
| **W3** | Portal cards | `sections/portal/*` | W0 |
| **W4** | About + stats | `sections/about/*`, `sections/stats/*` | W0 |
| **W5** | Achievements + org chart | `sections/achievements/*` | W0 |
| **W6** | Team lanyard | `sections/team/*`, `team-lanyard-rail.tsx` | W0 |
| **W7** | Footer + sticky reveal | `components/footer/*` | W0 |
| **W8** | Dashboard + chart kit | `pages/Dashboard.tsx`, `components/charts/*` | W0 |
| **W9** | DataFilter | `pages/DataFilter.tsx`, `workers/*`, `core/*` | W0 |
| **W10** | SPDK + teacher console | `pages/Spdk.tsx`, `SpdkGuru.tsx` | W0 |
| **W11** | Admin shell + link manager | `pages/admin/*` | W0, W3 |
| **W12** | Cloudflare backend + auth | `worker/*`, `migrations/*`, `wrangler.toml` | W8–W11 |
| **W13** | QA, screenshots, a11y, critique | `scripts/*`, `.shots/*` | W1–W12 |

### Wave schedule

```text
Wave 0  ── W0 (orchestrator, blocking)
Wave 1  ── W1 W2 W3 W4 W5 W6 W7     landing, 7 agents, parallel
Wave 2  ── W8 W9 W10 W11            routes, 4 agents, parallel
Wave 3  ── W12                      backend after contracts proven
Wave 4  ── W13                      QA, audit, five-critic review
```

Why this order: landing sections share only tokens and types, so they parallelise cleanly. Routes are separate bundles, so they can be built against mock data before the API exists. Backend last means the API is shaped by real UI needs.

### Gates

| Gate | After | Check | Fail action |
|---|---|---|---|
| **G0** | W0 | build, tokens, routes, 404 | Fix before Wave 1 |
| **G1** | Wave 1 | all sections, 0 console errors, 3 widths | Send back with screenshot |
| **G2** | Wave 2 | lazy routes, no chunk > 120 kB | Split or defer |
| **G3** | W12 | auth works, link edit reflects, zero PII | Block ship |
| **G4** | W13 | Lighthouse ≥ 90 perf / 100 a11y, zero DataFilter network | Fix, do not waive |

A gate is a hard stop. No wave starts on a red gate.

### Review protocol

Build clean → open at 1440, 1280, 390 → screenshot full page and section → check against §7.9 → check copy against §3 → scroll normally and with reduced motion → only then merge. **Review images, not descriptions.**

---

## 15. Build state

### What exists

| Surface | Route | State |
|---|---|---|
| Landing | `/` | Complete: loading gate, hero slides, marquee, spider, belt nav, 6 portal cards, about, timeline, achievements, stats, lanyard, sticky footer |
| Dashboard | `/dashboard` | Complete: KPI row, enrolment, gender/race/religion, teachers, attendance, CSV, states |
| DataFilter | `/datafilter` | Complete: worker, CSV+XLSX, header detection, 5-rule combinations, masking, exports |
| SPDK | `/spdk` | Complete: identity, eligibility, ballot ranking, review, receipt, status |
| SPDK teacher | `/spdk/guru` | Complete: fill, waitlist, conflicts, attendance, issue inbox |
| Organisasi | `/organisasi` | Complete: SVG chart, mobile tree, print styles |
| Hubungi | `/hubungi` | Complete, with unverified facts |
| Admin | `/admin/*` | Complete demo: guard, login, overview, link manager, analytics, SPDK, accounts, audit |
| 404 | `*` | Complete |
| Privacy | `/dasar-privasi` | **Missing — 404** |

### Verified numbers

| Claim | Evidence |
|---|---|
| Build green | `tsc --noEmit` + `vite build` |
| Initial JS | **160.7 kB gzip** |
| Route chunks | 10.5 / 12.7 / 11.1 / 18.4 kB gzip |
| Contrast | **0 failures**, 5 routes light + 2 dark, 1440 and 390 |
| Route QA | **24 captures, 0 console errors, 0 failed requests, 0 overflow** |
| DataFilter parsing | **3,000 rows in 70 ms** |
| DataFilter filtering | **2–5 ms** |
| DataFilter network | **0 requests after load** |
| SPDK cases | full unit, hidden female-only units, incomplete submit blocked, double submit one receipt |
| Admin cases | guard redirect, demo login, link edit persists, audit renders |
| Resize | 900→700→900→390→900, no crash |

### Demo versus real

| Item | Honest state |
|---|---|
| Analytics numbers | `Data demo` chip, `approved = false` |
| 3 achievement rows | `Data demo` chip |
| PIBG and e-Learning URLs | `#`, rendered "Akan dikemas kini" |
| Staff names and photos | Roles only, no consent |
| Visi and misi | `Draf` chip |
| Admin auth | Mock, `DEMO` label, `localStorage` |
| Hero media | Real photographs, **no video** |
| Cloudflare | Code ready, **not deployed** |

### Design system as shipped

- Canvas `#FBF4EC`, green `#366927`, gold `#F8B90A`, red `#BD1B19` (logo only).
- Text `#1A1510`; muted `#6F6153`; gold text `#8A6500`.
- Barlow Condensed shout, Fraunces display, Inter UI and data.
- Lenis `lerp 0.1` + GSAP; 8s hero, 70s marquee, 1.1s crossfade, 28px reveals.
- Numbers near-black, analytics bold condensed, tabular.
- Dark: deep green-black canvas, cream ink, same accents, `--on-gold` on all gold.

### Fixed during the audit

These were objective failures found by measurement, not taste, and are already in the build:

| Fix | Before | After |
|---|---|---|
| Muted text | 3.75:1 | **5.5:1** |
| Gold text | 1.61:1 | **4.88:1** (`gold-ink`) |
| Dark gold surfaces | 1.53:1 / 1.01:1 | **`--on-gold`, never flips** |
| Dark card separation | 0.7% ΔL | **`#222D1C`** |
| Focus ring | 1.61:1 gold on cream | gold-ink light, gold dark, nav included |
| Analytics numerals | mixed weight | **Barlow Condensed 700**, tabular |
| Audit coverage | 2 routes | **5 light + 2 dark, 0 failures** |

---

## 16. Critique report

**Method:** five independent critics on `opencode/deepseek-v4.1-flash-free#max`, read-only, each required to cite a file path, a computed value or a screenshot. They changed nothing.

### 16.1 Scores

| Lens | Score | One line |
|---|---|---|
| School product fit | **7/10** | Right identity, right tone; missing parent utilities and one dead compliance link |
| Typography and scale | **7/10** | Three families correctly cast; the 10–11px content tier fails the audience |
| Data legibility | **7/10** | KPI row is exemplary; denominators and percent bases are the weakness |
| Colour and surface | **7/10** | Light is genuinely good; dark had a gold-on-gold blocker |
| Accessibility, motion, trust | **7/10** | Real engineering underneath; the last 10% is missing |

A uniform 7 is a useful signal: the gaps are **systemic**, not random. Fix the micro type, the denominators, the truth labels and the missing parent utilities, and this becomes 9.

### 16.2 The five blockers before anyone outside the team sees it

1. `/dasar-privasi` is linked from every footer and is a **404**.
2. The hero `<h1>` is in an `aria-live` region and **re-announces every 9 seconds**, with no pause.
3. The loading curtain leaves the page **tabbable behind it**.
4. **Contact is buried** under Organisasi, and the email, office hours and "map" are unverified.
5. The public **"Konsol guru" shows student-shaped names** with no login.

### 16.3 Ranked backlog

#### P0 — before anyone outside the team sees it

| # | Finding | Evidence | Fix | Effort |
|---|---|---|---|---|
| 1 | `/dasar-privasi` 404, linked from every footer; `/datafilter/privasi` also missing | `Footer.tsx:135-146`, `App.tsx:69-80` | Write the BM PDPA notice: controller, what SPDK stores (hashed IC, receipt), retention, correction. Route it. Remove "Aksesibiliti" until it exists. | 3h |
| 2 | Hero `<h1>` inside `aria-live`, changes every ~9s, no pause | `Hero.tsx:100-129,247,255` | Move the live region outside the slide block or drop it; add a visible `Jeda` control beside mute | 2h |
| 3 | Loading curtain leaves page tabbable; skip link flashes above it | `LoadingGate.tsx:182`, `App.tsx:42-59` | `inert` the shell while the gate is up, or trap focus in the gate | 2h |
| 4 | Contact facts unverified: hotmail address, invented office hours, "Peta statik" with no map | `school.ts:12`, `Hubungi.tsx:64-68,98` | Confirm `BEA0106@moe.edu.my` and hours; embed a real map or delete the claim | 2h + school input |
| 5 | Public teacher console shows student-shaped names, waitlists, complaints | `Spdk.tsx:66-74`, `SpdkGuru.tsx:31-33` | Gate behind `/admin`, or mask names in the demo | 2h |

#### P1 — the difference between 7 and 9

| # | Finding | Fix | Effort |
|---|---|---|---|
| 6 | Form labels are 11px condensed caps (`NOMBOR KAD PENGENALAN`, `NAMA PENUH`, `KELAS`) | 13px Inter 500, sentence case, no tracking | 2h |
| 7 | Content chips are 10px: achievement level, `Data demo`, step labels; KPI provenance 10.5px | 12px floor for anything read, not skimmed | 3h |
| 8 | Mobile hierarchy inverts: hero 44px, section heading 56px | Hero 52px / 2 lines; section 44px on phone | 1h |
| 9 | Count paired with wrong denominator: `357` seats "Daripada 12 unit" | `357 daripada 360 tempat · 12 unit` | 30m |
| 10 | DataFilter shows `13.6%` and `100.0%` without naming the base | `13.6% daripada fail`, `100% daripada 407 padanan`, visible "Taburan" header | 1h |
| 11 | Admin link URLs all clip to the same string; mobile freezes the wrong column | Full URL on a second muted line; freeze URL, not `Urutan` | 1h |
| 12 | Contact under Organisasi; `/hubungi` marks Organisasi active | Promote Hubungi to top level; fix active state | 1h |
| 13 | No Pengumuman, Kalendar or PPD/JPN/KPM links; landing has no contact/PIBG CTA | Three dated notices above portal cards; calendar link; PPD/JPN/KPM in footer; contact band before footer | 1 day |
| 14 | SPDK never states when the window opens, closes or results publish | Header and receipt: `Tetingkap 1–5 Dis · Keputusan 8 Dis, 5 ptg` | 2h |
| 15 | Achievements mix verified and unsourced claims under one `Data demo` label; 2021 and "20%" are unverified | Per-row badge; verified 2016/2022 with source; source or remove 2021/20% | 2h |
| 16 | Race/religion bars peak-scaled with no axis: 1,210 fills 100%, 68 is a 2px stub | Scale to 100% with ticks and end labels, or drop bars for a legend | 3h |
| 17 | Attendance target label hidden on mobile; 5 of 11 bars unlabelled; values 9px | Keep the target label; current-month callout; 10px floor | 2h |
| 18 | DataFilter results have no `Data demo` pill and no as-of date | Reuse the gold demo pill plus `Data setakat` | 1h |
| 19 | Loading gate preloads every slide (~530 kB), not above-the-fold | Decode slide 1 and the logo only | 30m |
| 20 | Lanyard and hero autoplay without a pause control | Visible `Jeda` toggle for both | 2h |
| 21 | Spider collides with hero copy at 390px | Hide below `sm` or park in the gutter | 15m |
| 22 | "Tiada rangkaian selepas halaman dimuatkan" is over-broad; the worker is fetched after mount | "Fail tidak dihantar ke mana-mana. Semua pemprosesan dalam tab ini." | 15m |

#### P2 — polish

| # | Finding | Fix |
|---|---|---|
| 23 | Lanyard is a different design language: five tones incl. red straps, bevels, blur shadows, dot grid | Two tones by role; hairlines; one shadow; drop the dot grid |
| 24 | `gold-soft` is not a surface (1.04 vs cream), so the demo chip is a smear | Transparent chip + `1px gold-ink/40` border + gold-ink text |
| 25 | Hero scrim is three stacked green layers; yellow walls go olive | One directional scrim, 62% max bottom-left, flat wash 25%→12% |
| 26 | Six portal crops share the same 16:10 horizon; three yellow walls in row one | Alternate 4:3 / 3:2, vary `object-position`, grade `saturate(.88)` |
| 27 | Footer wordmark 316.8px out-shouts the 132px hero | 180px |
| 28 | `--font-mono` names IBM Plex Mono, never loaded | Load it or delete the token |
| 29 | 9px clock sub-label is the only cue that the widget replays the spider | 12px plus a `Main semula` label |
| 30 | `© 2027` in December 2026 | `© 2026` or compute |
| 31 | Org chart has ~15 `tabIndex=0` nodes with no action | Make only the principal node focusable, or add a real action |
| 32 | Admin shows `Papar: Ya` for PIBG/e-Learning whose URLs are `#` | Reflect the empty URL in the toggle |
| 33 | Section `Data demo` badge is 10px, easy to miss | 12px plus one sentence |

### 16.4 The four answers

**Is this website good for a school?**
Yes, at 7/10. The identity and the SPDK model are better than most Malaysian school sites. The blockers are not aesthetic: a dead privacy link, buried contact, no announcements or calendar, and micro type a 55-year-old teacher will squint at. Fix the P0 list and it is a credible public face for SMKKJ.

**How are the fonts?**
Right families, wrong sizes at the bottom. Barlow Condensed shouts, Fraunces narrates, Inter explains; none is redundant, and the 132px hero at 1440 is the one place the "magazine" claim is fully earned. The failure is Barlow doing 10–11px labels. Keep the families, move labels to Inter 13px.

**Are the sizes right?**
At the top yes, at the bottom no, and on mobile inverted.

- Display 132px at 1440: right.
- Body 16px/1.6, editorial 17–19px: right.
- Form labels 11px, chips 10px, step labels 10px, KPI provenance 10.5px, lanyard roles 8.9px: too small.
- At 390px hero 44px vs section heading 56px: the front door is quieter than the hallway. Swap to 52/44.

**When reading data, is it clear?**
Single numbers yes, relationships no. The KPI row is the reference pattern: `1,876 murid` at 56px bold black, unit at 0.36em, `TAHUN 2026 · SUMBER: DATA DEMO` on one line, sparkline top-right. The enrolment chart labels values in black over a muted grid. What fails is the denominator: 357 seats "daripada 12 unit"; `13.6%` and `100.0%` with different bases; peak-scaled bars that make 64.5% look like 100%. Every count needs its denominator, every percent its base.

**Is the colour smooth?**
Light yes, dark was broken and is now fixed. Cream, green, gold and a red confined to the logo is coherent and distinctive. Dark was a token flip: cream on gold 1.53:1, cream on gold-soft 1.01:1, cards 0.7% from the canvas. Fixed with `--on-gold`, a darker surface, and `gold-ink` flipping to gold. The remaining colour issues are the lanyard's separate language and the hero scrim turning the yellow school olive.

**Black data, bold analytics?**
Implemented, with residual P2s. KPI numbers are Barlow Condensed bold `#1A1510`; chart values and years are `var(--ink)`; tables use `font-medium text-ink tabular-nums`; DataFilter KPIs are 40px bold; admin aggregates are bold condensed. Residuals: legend percentages are 13px regular `text-ink-soft`, chart ticks 10–11px, SPDK teacher counters bold but sub-labelled at 11px.

### 16.5 What not to change

- **Cream `#FBF4EC`** — the single thing that stops this looking like a template.
- **The `#24471A` stats band** — cream numerals, gold labels, strongest surface.
- **The KPI row** — 56px bold black, unit at 0.36em, period and source on one line, sparkline. Every other data surface should copy it.
- **The three-family split** — Barlow shouts, Fraunces narrates, Inter explains. The failure is Barlow at 10px, not the family count.
- **Red's near-absence** — one red mark on the landing is the discipline working.
- **The honesty system** — `DEMO`, `Data demo`, "Akan dikemas kini", masked IC, roles-only lanyard. Do not dilute it; make it consistent.
- **Reduced-motion coverage and chart table fallbacks** — already better than most school sites.

---

## 17. Two-week improvement plan

### Week 1 — trust and utility (P0 plus the worst P1)

| Day | Work | Done when |
|---|---|---|
| 1 | `/dasar-privasi` and `/datafilter/privasi` in BM; fix footer links | No 404 from any footer link |
| 1 | Confirm email, office hours and a real map | Contact page has no invented facts |
| 2 | Hero: remove live region, add `Jeda`; lanyard pause | WCAG 2.2.2; screen reader not interrupted |
| 2 | `inert` behind the loading gate; preload slide 1 only | Tab cannot reach painted-over content |
| 3 | Promote Hubungi to top nav; fix active state; contact band on landing | Hubungi reachable in one click |
| 3 | Gate "Konsol guru" behind admin or mask names | No student names in the public demo |
| 4 | Type pass: 13px Inter form labels; 12px chips and provenance; hero 52 / section 44 | No load-bearing text under 12px |
| 5 | Denominator pass: teacher console, DataFilter bases, group table | Every count has its total, every percent its base |
| 5 | SPDK window and result dates | Dates on header and receipt |

### Week 2 — content and polish (P1 plus P2)

| Day | Work | Done when |
|---|---|---|
| 6 | Pengumuman strip, Kalendar link, PPD/JPN/KPM footer | A parent has a weekly reason to return |
| 7 | Achievement row-level truth labels; source or remove 2021 and 20% | No unsourced claim published as fact |
| 7 | DataFilter demo pill and as-of date; tighten privacy sentence | Claims are verifiable |
| 8 | Bars: normalise or drop; attendance target label at all widths | No chart implies 100% for the largest slice |
| 8 | Link table URL cell and mobile freeze | URLs distinguishable at 390px |
| 9 | Lanyard: two tones, hairlines, one shadow; drop the dot grid | Lanyard belongs to the same site |
| 9 | Hero scrim lighter; grade yellow photos; vary crops | Gold is the only true `#F8B90A` |
| 10 | Re-run `audit.mjs` light and dark; shots; Lighthouse | 0 contrast failures, 0 overflow, ≥ 90 perf |

**Not in this plan:** deploying to Cloudflare. That needs the school's account, D1 and KV ids, domain and secrets.

---

## 18. Deploy runbook

### Prerequisites

- Cloudflare account with the school domain, or `smkkj.pages.dev` for a preview.
- Node 22+, `corepack`, repo build green.
- `corepack pnpm exec wrangler login`.

### One-time resources

```sh
cd "C:\document\UIement\P - SMKKJ"

corepack pnpm exec wrangler d1 create smkkj
corepack pnpm exec wrangler r2 bucket create smkkj-media
corepack pnpm exec wrangler kv namespace create CACHE
corepack pnpm exec wrangler pages project create smkkj --production-branch main
```

Copy the returned D1 `database_id` and KV `id` into `wrangler.toml`.

### Secrets

```sh
corepack pnpm exec wrangler secret put SEED_ADMIN_EMAIL
corepack pnpm exec wrangler secret put SEED_ADMIN_PASSWORD
corepack pnpm exec wrangler secret put SESSION_SECRET
corepack pnpm exec wrangler secret put IC_HASH_PEPPER
```

- The seed password is used once, when `admin_users` is empty. Change it after first login.
- `SESSION_SECRET` and `IC_HASH_PEPPER` are 32+ random bytes, never reused across environments.
- Local values live in `.dev.vars`, gitignored.

### Local full stack

```sh
# terminal 1
corepack pnpm exec wrangler dev --local --port 8787
# terminal 2
corepack pnpm dev
```

Set `VITE_API_BASE=http://localhost:8787` in `.env.local` to call the API; without it the UI uses mock data. Apply migrations locally with `wrangler d1 migrations apply smkkj --local`.

### Deploy

```sh
corepack pnpm exec wrangler d1 migrations apply smkkj --remote
corepack pnpm exec wrangler deploy

corepack pnpm build
corepack pnpm exec wrangler pages deploy dist --project-name smkkj
```

`public/_redirects` (`/* /index.html 200`) handles SPA routing. Confirm it is in `dist/`.

### Domain

1. Pages → `smkkj` → Custom domains → add the domain.
2. Add the CNAME/A records Cloudflare shows.
3. Workers → `smkkj-api` → Triggers → add `api.<domain>` or a `/api/*` route on the same domain.
4. On the same domain, set `VITE_API_BASE=""` and rebuild.
5. Force HTTPS, enable HSTS once the certificate is active.

### Smoke tests

| Check | Expected |
|---|---|
| `GET /` | 200, landing renders, no console errors |
| `GET /dashboard` | 200, charts render, `Data demo` chip |
| `GET /datafilter` | 200, zero outbound requests after load |
| `GET /spdk` | 200, demo student completes a ballot |
| `GET /admin` | redirects to `/admin/login` |
| Login with seed | 200, cookie set, `/admin` renders |
| Edit a link | landing reflects it after reload |
| `GET /api/public/links` | 6 rows, no auth |
| `GET /api/public/metrics` | only `approved = 1` |
| `POST /api/spdk/register` twice | same receipt |
| 404 route | branded, not blank |

Local harness first:

```sh
corepack pnpm shots / /dashboard /datafilter /spdk /organisasi /hubungi /admin/login /nope
node scripts/audit.mjs
```

### Rollback

- **Frontend:** Pages keeps every deployment; pick the previous one → Rollback.
- **API:** `wrangler deployments list`, then `wrangler rollback <id>`.
- **Database:** D1 time-travel, `wrangler d1 time-travel restore smkkj --timestamp <iso>`.

Test the rollback once before launch. A rollback you have never run is a rumour.

### Monitoring and cost

Workers metrics, D1 insights, Pages Core Web Vitals. Alert on Worker 5xx > 1% for 5 minutes. Export D1 on a schedule.

At school scale everything sits in free tiers: Pages static, Workers 100k requests, D1 under 5 GB, R2 cents for 2 GB. **Video is the expensive part.** Keep hero clips under 6 MB each or use Cloudflare Stream.

---

## 19. Open decisions and blockers

### Blocking

| # | Item | State |
|---|---|---|
| 1 | Cloudflare account, D1 `database_id`, KV `id` | **Missing** — deploy cannot start |
| 2 | Domain (`smkkj.edu.my` or `.my`) | **Undecided** |
| 3 | Official email and office hours | **Unconfirmed** — blocks contact page and privacy notice |
| 4 | Staff consent for names and photos | **Not collected** — lanyard stays role-only |
| 5 | GitHub workspace | `gh` not installed; `api.github.com/orgs/mervis` returns 404 (private). Needs `gh auth login` or a PAT to check for an existing SMKKJ repo |

### Non-blocking decisions with defaults

| Decision | Default used |
|---|---|
| SPDK model | **Ballot**, with instant as a fallback |
| Hero media | Real photographs now, video at ship |
| PIBG and e-learning URLs | Placeholders, editable in admin |
| Current enrolment and teacher counts | `Data demo` until the school provides figures |
| Language | BM public, EN admin |
| Video hosting | R2 + `<video>`, Stream only if seeking matters |

### Honest limitations

- **No real video.** The hero uses photographs. The plan budgets `< 6 MB` per clip.
- **No Lighthouse run** yet. Budgets are stated, not proven.
- **Admin auth is a demo** in the frontend (`localStorage`), while the Worker auth is real and tested.
- **Privacy pages do not exist.** This is the first thing to write.
- **Dark audit covers `/` and `/dashboard` only**, not every route; light audit covers all five.

---

## 20. Definition of done

### Draft (already met)

- [x] `pnpm build` and `pnpm dev` clean, zero TypeScript errors.
- [x] Landing renders every section at 1440×900, 1280×800, 390×844.
- [x] No console errors or failed requests.
- [x] Lenis and GSAP work; reduced motion disables them.
- [x] Belt navbar, loading gate, marquee and spider present.
- [x] Every card and nav item points somewhere real or is visibly disabled.
- [x] Lanyard works with seeded leadership data.
- [x] Screenshots captured for review.

### Public launch (not yet met)

- [ ] `/dasar-privasi` and `/datafilter/privasi` live in BM.
- [ ] Contact facts confirmed; map real or removed.
- [ ] No load-bearing text under 12px; hero 52 / section 44 on phones.
- [ ] Every count has a denominator; every percent has a base.
- [ ] Hero live region fixed; pause controls for hero and lanyard.
- [ ] Loading gate `inert`.
- [ ] Teacher console gated or masked.
- [ ] Privacy statement matches actual requests.
- [ ] No `Data demo` row published as approved.
- [ ] No staff name without consent.
- [ ] No raw student IC in D1.
- [ ] DataFilter network-silence test passes.
- [ ] Admin seed password changed.
- [ ] Cloudflare deploy, domain, HTTPS, HSTS.
- [ ] Rollback tested once.
- [ ] Lighthouse ≥ 90 perf / 100 a11y.
- [ ] The Pengetua has seen it.

---

## 21. File index

| File | What it holds |
|---|---|
| `plans/SMKKJ-FULL-PLAN.md` | **This document** — the consolidated plan |
| `plans/smkkj-v2-master-plan.md` | Original master plan, page specs, data model |
| `plans/design-system.md` | Visual contract: tokens, type, motion, components |
| `plans/swarm-execution-plan.md` | Workstreams, ownership, gates, agent briefs |
| `plans/wave-2-briefs.md` | Dashboard, DataFilter, SPDK, Admin briefs |
| `plans/draft-handoff.md` | What to review in the landing draft |
| `plans/backend-contract.md` | Schema, API, auth, concurrency |
| `plans/deploy-runbook.md` | Cloudflare steps |
| `plans/critique-briefs.md` | The five critic lenses |
| `plans/critique-report.md` | Full critique with per-lens detail |
| `plans/END-RESULT.md` | What shipped, verified numbers, demo table |
| `AGENTS.md` | Agent guide, commands, structure, rules |
| `src/index.css` | Tokens, base styles, component classes |
| `src/lib/types.ts` | Shared frontend and Worker contract |
| `src/lib/scroll.ts` | One Lenis + GSAP instance |
| `worker/` | Hono API, auth, ballot, CSV, validation, rate limit |
| `migrations/` | D1 schema and seed |
| `wrangler.toml` | Bindings and deployment config |
| `scripts/audit.mjs` | Contrast, font size, alt text, overflow audit |
| `scripts/shots.mjs` | Screenshot harness, three widths |
| `.shots/` | Screenshots, `audit.json`, `audit-dark.json` |

---

## Bottom line

The craft is real, the identity is right, and the SPDK ballot is the best idea in the build because it fixes an actual fairness problem rather than restyling a form.

What is missing is not more design. It is **truth discipline and parent utility**: a privacy page that exists, contact that is not buried, announcements a parent can use, and type a teacher can read.

Fix the five P0 items and the type pass, and this becomes a 9/10 school site. Everything else is ranked in §16.
