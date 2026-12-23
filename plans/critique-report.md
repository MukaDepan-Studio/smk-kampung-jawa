# SMKKJ — Full Critique Report

**Date:** 2026-12-08
**Method:** five independent critics on `opencode/deepseek-v4.1-flash-free#max`, read-only, each required to cite a file path, a computed value, or a screenshot.
**Subject:** the build in `P - SMKKJ` at commit-state after Wave 2 + Wave 3.
**Rule:** critics did not edit code. Five audit blockers were fixed by the orchestrator while the audits ran; those are marked **[fixed during audit]**.

---

## 1. Verdict

**Is this good for a school? Yes — with conditions. 7/10.**

It is recognisably *this* school, not a template: the real yellow building, `ILMU TONGGAK JAYA` painted on the wall, the verified address and phone. The tone is calm and institutional, not startup. The SPDK design ("Pilih dengan tenang", "Kuota bukan perlumbaan") is the strongest single idea in the build, because it fixes the actual problem: boys stranded when male-only units fill.

It is not yet ready to show a Pengetua or a PPD officer, for four concrete reasons:

1. The privacy notice linked in every footer is a **404**.
2. Contact is **buried under Organisasi**, and the office hours and map are invented.
3. There is **no announcement, calendar, or PPD/JPN/KPM link** — nothing for a parent's weekly job.
4. The **micro type** (10–11px form labels and chips) is too small for the teacher who has to use it.

| Lens | Score | One-line |
|---|---|---|
| School product fit | **7/10** | Right identity, right tone; missing parent utilities and one dead compliance link |
| Typography and scale | **7/10** | Three families, correctly cast; the 10–11px content tier fails the audience |
| Data legibility | **7/10** | KPI row is exemplary; denominators and percent bases are the weakness |
| Colour and surface | **7/10** | Light theme is genuinely good; dark had a gold-on-gold blocker (fixed) |
| Accessibility, motion, trust | **7/10** | Real engineering under the hood; last 10% (focus, live region, inert gate) missing |

A uniform 7 is a useful signal: the gaps are **systemic**, not random. Fix the micro type, the denominators, the truth labels, and the missing parent utilities, and this becomes 9.

---

## 2. What was fixed during the audit

These were found by the audit, not by taste. They are already in the build.

| Fix | Before | After | Evidence |
|---|---|---|---|
| Muted text contrast | `#8A7B6C` on cream = **3.75:1** | `#6F6153` = **5.5:1** | `audit.json` now 0 failures |
| Gold text contrast | `#F8B90A` on cream = **1.61:1** | `gold-ink #8A6500` = **4.88:1** | achievement years now readable |
| Dark gold surfaces | cream on gold = **1.53:1**, cream on gold-soft = **1.01:1** | `--on-gold #1A1510`, never flips | marquee, chips, buttons, arrows |
| Dark card separation | `#1B2416` on `#12180F` = 0.7% ΔL | surface `#222D1C` | dashboard dark |
| Focus ring | gold on cream = **1.61:1** | gold-ink on light, gold on dark; nav dropdown too | WCAG 1.4.11 |
| Analytics numerals | mixed serif/semibold | Barlow Condensed **bold**, `text-ink`, tabular | dashboard, DataFilter, admin |
| Audit coverage | 2 routes | **5 routes light + 2 routes dark**, 0 failures | `audit.json`, `audit-dark.json` |

The contrast claim is now true across `/`, `/dashboard`, `/datafilter`, `/spdk`, `/admin/login` at 1440 and 390, in both themes.

---

## 3. Ranked backlog

### P0 — before anyone outside the team sees it

| # | Finding | Evidence | Fix | Effort |
|---|---|---|---|---|
| 1 | `/dasar-privasi` is a 404, linked from every footer; `/datafilter/privasi` also missing | `Footer.tsx:135-146`, `App.tsx:69-80` | Write the BM PDPA notice: controller, what SPDK stores (hashed IC, receipt), retention, correction. Route it. Remove "Aksesibiliti" until it exists. | 3 h |
| 2 | Hero `<h1>` sits in `aria-live="polite" aria-atomic="true"` and changes every ~9 s with no pause | `Hero.tsx:100-129,247,255` | Move live region outside the slide block or drop it; add a visible `Jeda` control beside mute | 2 h |
| 3 | Loading curtain leaves the page tabbable behind it; skip link flashes above it | `LoadingGate.tsx:182`, `App.tsx:42-59` | `inert` the shell while the gate is up; or trap focus in the gate | 2 h |
| 4 | Contact facts are unverified: hotmail address, invented office hours, "Peta statik" with no map | `school.ts:12`, `Hubungi.tsx:64-68,98` | Confirm `BEA0106@moe.edu.my` and hours; embed a real map or delete the claim | 2 h + school input |
| 5 | Public "Konsol guru" shows student-shaped names, waitlists and complaints with no login | `Spdk.tsx:66-74`, `SpdkGuru.tsx:31-33` | Gate behind `/admin`, or mask names in the demo | 2 h |

### P1 — the difference between 7 and 9

| # | Finding | Evidence | Fix | Effort |
|---|---|---|---|---|
| 6 | Form labels are 11px condensed caps: `NOMBOR KAD PENGENALAN`, `NAMA PENUH`, `KELAS` | `ui.tsx` FieldLabel = `.eyebrow`; SPDK identity step | 13px Inter 500, sentence case, no tracking | 2 h |
| 7 | Content chips sit at 10px: achievement level, `Data demo`, step labels; KPI provenance 10.5px | `Ledger.tsx`, `Achievements.tsx`, `SpdkFlow.tsx`, `KpiRow.tsx` | 12px floor for anything read, not skimmed | 3 h |
| 8 | Mobile hierarchy inverts: hero 44px, section heading 56px | `Hero.tsx:255`, `TeamSection.tsx` | Hero 52px / 2 lines; section 44px on phone | 1 h |
| 9 | Count paired with wrong denominator: `357` seats "Daripada 12 unit" | `TeacherConsole.tsx:74` | `357 daripada 360 tempat · 12 unit` | 30 m |
| 10 | DataFilter shows `13.6%` (of file) and `100.0%` (of matches) without naming the base | `ResultsPanel.tsx:151-156,181` | `13.6% daripada fail` / `100% daripada 407 padanan`; visible "Taburan" header | 1 h |
| 11 | Admin Pautan URLs all clip to the same string; mobile scrolls sideways past a frozen arrow column | `LinkManager.tsx:197-240` | Full URL on a second muted line; freeze URL, not `Urutan` | 1 h |
| 12 | Contact is under Organisasi, and `/hubungi` marks Organisasi active | `Navbar.tsx:17`, `school.ts:105` | Promote Hubungi to top level; fix active state | 1 h |
| 13 | No Pengumuman, Kalendar, PPD Klang / JPN Selangor / KPM links; landing has no contact/PIBG CTA | `Landing.tsx` ends at TeamSection | Three dated notices above portal cards; calendar link; PPD/JPN/KPM in footer; contact band before footer | 1 day |
| 14 | SPDK never states when the window opens, closes, or when results publish | `ReviewStep.tsx:179-182`, `ReceiptCard.tsx:29` | Header + receipt: `Tetingkap 1–5 Dis · Keputusan 8 Dis, 5 ptg` | 2 h |
| 15 | Achievements mix verified and unsourced claims under one `Data demo` section label; 2021 and "20%" are from T4 but not in the plan's verified table | `Achievements.tsx:36-38`, `achievements.ts:26-45` | Per-row badge; verified 2016/2022 with source; source or remove 2021/20% | 2 h |
| 16 | Kaum/Agama bars are peak-scaled with no axis: 1,210 fills 100%, 68 is a 2px stub | `BarChart.tsx:48-96` | Scale to 100% with ticks + end labels, or drop bars and keep legend | 3 h |
| 17 | Attendance target label hidden on mobile; 5 of 11 bars unlabelled; values 9px | `BarChart.tsx:156,213` | Keep the target label; current-month callout; 10px floor | 2 h |
| 18 | DataFilter results have no `Data demo` pill and no as-of date | `ResultsPanel.tsx`, file strip 11px | Reuse the gold demo pill + `Data setakat` | 1 h |
| 19 | Loading gate preloads every slide (~530 KB), not above-the-fold | `LoadingGate.tsx:15-17,103-126` | Decode slide 1 + logo only | 30 m |
| 20 | Lanyard and hero autoplay without a pause control | `TeamSection.tsx:48`, `team-lanyard-rail.tsx:735-748` | Visible `Jeda` toggle for both | 2 h |
| 21 | Spider collides with hero copy at 390px | `Spider.tsx:7-9,136-139` | Hide below `sm` or park in gutter | 15 m |
| 22 | "Tiada rangkaian selepas halaman dimuatkan" is over-broad; worker is fetched after mount | `DataFilter.tsx:111-116,473-474` | "Fail tidak dihantar ke mana-mana. Semua pemprosesan dalam tab ini." | 15 m |

### P2 — polish

| # | Finding | Fix |
|---|---|---|
| 23 | Lanyard is a different design language: 5 tones incl. red straps, bevels, blur shadows, dot grid | Two tones (green/gold) by role; hairlines; one shadow; drop dot grid |
| 24 | `gold-soft` is not a surface (1.04 vs cream), so the demo chip is a smear | Transparent chip + `1px gold-ink/40` border + gold-ink text; reads as a stamp |
| 25 | Hero scrim is three stacked green layers; yellow walls go olive | One directional scrim, 62% max at bottom-left, flat wash 25%→12% |
| 26 | Six portal crops share the same 16:10 horizon; three yellow walls in row one | Alternate 4:3/3:2, vary object-position, grade `saturate(.88)` |
| 27 | Footer wordmark 316.8px out-shouts the 132px hero | 180px |
| 28 | `--font-mono` names IBM Plex Mono, never loaded | Load it or delete the token |
| 29 | 9px clock sub-label is the only cue that the widget replays the spider | 12px + a `Main semula` label |
| 30 | `© 2027` in December 2026 | `© 2026` or compute |
| 31 | Org chart has ~15 `tabIndex=0` nodes with no action | Make only the principal node focusable, or add a real action |
| 32 | Admin `Papar: Ya` for PIBG/e-Learning whose URLs are `#` | Reflect the empty URL in the toggle |
| 33 | Section `Data demo` badge at 10px, easy to miss | 12px + one sentence |

---

## 4. The five answers you asked for

### Is this website good for a school?
**Yes, at 7/10.** The identity and the SPDK model are better than most Malaysian school sites. The blockers are not aesthetic: a dead privacy link, buried contact, no announcements/calendar, and micro type that a 55-year-old teacher will squint at. Fix the P0 list and it is a credible public face for SMKKJ.

### How are the fonts?
**Right families, wrong sizes at the bottom.** Barlow Condensed shouts, Fraunces narrates, Inter explains — none is redundant, and the 132px hero at 1440 is the one place the "magazine" claim is fully earned. The failure is Barlow doing 10–11px labels. Keep the families; move labels to Inter 13px.

### Are the sizes right?
**At the top, yes. At the bottom, no. On mobile, inverted.**
- Display 132px at 1440: right.
- Body 16px/1.6, editorial 17–19px: right.
- Form labels 11px, chips 10px, step labels 10px, KPI provenance 10.5px, lanyard roles 8.9px: too small.
- At 390px the hero is 44px and the next section heading is 56px, so the front door is quieter than the hallway. Swap: hero 52, section 44.

### When reading data, is it clear?
**Single numbers yes; relationships no.** The KPI row is the reference pattern: `1,876 murid` at 56px bold black, unit at 0.36em, `TAHUN 2026 · SUMBER: DATA DEMO` on one 10.5px line, sparkline top-right. The Enrolmen chart labels values in black over a muted grid. What fails is the denominator: 357 seats "daripada 12 unit"; `13.6%` and `100.0%` with different bases; peak-scaled bars that make 64.5% look like 100%. Every count needs its denominator, every percent its base.

### Is the colour smooth?
**Light: yes. Dark: it was broken, now fixed.** Cream `#FBF4EC`, green `#366927`, gold `#F8B90A`, red confined to the logo — coherent and distinctive. The dark theme was a token flip: cream on gold = 1.53:1, cream on gold-soft = 1.01:1, cards 0.7% from the canvas. Fixed with `--on-gold`, a darker dark surface, and gold-ink flipping to gold. The remaining colour issue is the **lanyard**, which is a different design language (five tones, bevels, shadows, dot grid) and the **hero scrim**, which turns the yellow school olive.

### Black data, bold analytics?
**Implemented, with a few residuals.** KPI numbers are Barlow Condensed bold `#1A1510`; chart values and years are `var(--ink)`; tables use `font-medium text-ink tabular-nums`; DataFilter KPIs are 40px bold; admin aggregates are bold condensed. Residuals: legend percentages are 13px regular `text-ink-soft`, chart ticks are 10–11px `ink-soft`, and the SPDK teacher counters are bold but their sub-label is 11px muted. Those are P2.

---

## 5. Per-lens detail

### 5.1 School product fit — 7/10

**Strengths**
- Real building, painted name, motto, verified phone. Instantly local.
- Six nav items in one belt; mobile overlay covers all six plus nested Hubungi/Pasukan.
- Institutional tone: "Pilih dengan tenang", "Kuota bukan perlumbaan", "Data sekolah, dalam satu pandangan".
- Honesty scaffolding exists and is used: `DEMO` badge, "Akan dikemas kini", stale-data warning.
- SPDK solves the real problem: eligibility before display, rank 1–3, deterministic ballot, waitlist, conflicts.

**Problems**
- Privacy 404; contact buried; no announcements/calendar/PPD links; two populations (2009 band vs 2026 dashboard) that a parent can conflate.
- Verified and unsourced achievements share one section label.
- Public teacher console with names.
- SPDK has no window/result dates.
- Admin shows `Papar: Ya` for cards whose URLs are `#`.

### 5.2 Typography and scale — 7/10

**Strengths**
- 132px hero at 1440 with `-0.045em`; 76px Fraunces page titles; 24px card titles.
- KPI numbers 56px Barlow 700, unit 20px muted, exactly the stated preference.
- `tabular-nums` everywhere numbers align.
- 16px/1.6 body and 46–62ch measures on the landing.

**Problems**
- 11px form labels in condensed caps; 10px chips; 10.5px provenance; 8.9px lanyard roles.
- Mobile hero (44px) loses to the section heading (56px).
- No 16px text on the two form pages.
- 11.5px disclaimer runs ~130 characters.
- `--font-mono` is declared but not loaded.

### 5.3 Data legibility — 7/10

**Strengths**
- KPI row: 56px bold, unit, period, source, sparkline.
- Enrolmen: black value labels, muted grid, gold current year.
- DataFilter `407 daripada 3,000 baris / 13.6%` is the clearest count-to-total relationship in the app.
- Teachers table and SPDK `40/40` quota bar: right-aligned tabular numerals.

**Problems**
- 357 seats "daripada 12 unit" (wrong denominator).
- Two percentages with different bases unlabelled.
- Pautan URLs indistinguishable when clipped; mobile freezes the wrong column.
- DataFilter preview hides the filter column.
- Peak-scaled bars; attendance target label hidden on mobile.
- DataFilter results carry no demo badge or as-of date.

### 5.4 Colour and surface — 7/10

**Strengths**
- Cream is the identity; the `#24471A` stats band with cream numerals and gold labels is the strongest surface.
- Red is nearly absent — the discipline works.
- 4px radii and hairlines over elevation.
- The donut's gold/green pair echoes the crest.

**Problems**
- Dark gold-on-gold (fixed).
- Dark surface step (fixed to `#222D1C`).
- Lanyard is a different design language.
- `gold-soft` is not a surface (1.04).
- Hero scrim crushes the photograph.
- Six identical portal crops.
- `gold-ink` at 28px reads ochre, not gold.

### 5.5 Accessibility, motion, trust — 7/10

**Strengths**
- Real skip link, trapped mobile dialog, native `<dialog>` for destructive export.
- Reduced-motion paths on hero, marquee, spider, pins, lanyard, charts.
- `<table class="sr-only">` + CSV on every chart.
- Honest demo labels and masked IC on the receipt.

**Problems**
- Focus ring 1.61:1 (fixed); nav dropdown had its own gold bar (fixed).
- Hero live region re-announces every 9 s (open).
- Loading curtain leaves page tabbable (open).
- No pause controls for hero/lanyard autoplay (open).
- Waterfall preloads ~530 KB (open).
- Spider collides on mobile (open).
- DataFilter "tiada rangkaian" over-broad (open).
- Unverified email (open).
- `© 2027` in 2026 (open).

---

## 6. Backend readiness (not a visual lens)

W11 reports:

- `tsc -p tsconfig.worker.json --noEmit` clean; `wrangler deploy --dry-run` **35.7 kB gzip**.
- Migrations applied: 6 links, 8 team (consent 0), 7 achievements, 5 timeline, 35 metrics (approved 0), 12 units.
- `GET /api/public/links` → 6; `POST /api/auth/login` → cookie; `GET /api/auth/me` → owner; `POST /api/spdk/register` twice → same receipt.
- Smoke: CSRF 403, ballot assigned 1, rate limit 401×5 → 429, viewer 403, CSV import→publish 5 rows, audit rows written.
- `/api/public/team` returns `[]` until consent; metrics empty until publish.
- Port 8787 was held by another process; ran on 8799. `wrangler.toml` still says 8787.

**Verdict:** the backend is real, not a stub. It cannot be called "deployed" until D1/KV ids and secrets exist. See `deploy-runbook.md`.

---

## 7. What not to change

- **Cream `#FBF4EC`** — the single thing that stops this looking like a template.
- **The `#24471A` stats band** — cream numerals, gold labels, strongest surface.
- **The KPI row** — 56px bold black, unit at 0.36em, period + source on one line, sparkline. This is the pattern every other data surface should copy.
- **The three-family split** — Barlow shouts, Fraunces narrates, Inter explains. The failure is Barlow at 10px, not the family count.
- **Red's near-absence** — one red mark on the landing is the discipline working.
- **The honesty system** — `DEMO`, `Data demo`, "Akan dikemas kini", masked IC, roles-only lanyard. Do not dilute it; make it consistent.
- **Reduced-motion coverage and the chart table fallbacks** — already better than most school sites.

---

## 8. Two-week improv plan

### Week 1 — trust and utility (P0 + the worst P1)

| Day | Work | Done when |
|---|---|---|
| 1 | `/dasar-privasi` + `/datafilter/privasi` in BM; fix footer links | No 404 from any footer link |
| 1 | Confirm email + office hours + real map | Contact page has no invented facts |
| 2 | Hero: remove live region, add `Jeda`; lanyard pause | WCAG 2.2.2; screen reader not interrupted |
| 2 | `inert` behind loading gate; preload slide 1 only | Tab cannot reach painted-over content |
| 3 | Contact promoted to top nav; active state fixed; contact band on landing | Hubungi reachable in one click |
| 3 | Gate "Konsol guru" behind admin or mask names | No student names in public demo |
| 4 | Type pass: 13px Inter form labels; 12px chips/provenance; hero 52/section 44 | No load-bearing text under 12px |
| 5 | Denominator pass: TeacherConsole, DataFilter bases, group table | Every count has its total; every % its base |
| 5 | SPDK window/result dates | Dates on header and receipt |

### Week 2 — content and polish (P1 + P2)

| Day | Work | Done when |
|---|---|---|
| 6 | Pengumuman strip + Kalendar link + PPD/JPN/KPM footer | A parent has a weekly reason to return |
| 7 | Achievements row-level truth labels; source or remove 2021/20% | No unsourced claim published as fact |
| 7 | DataFilter demo pill + as-of date; tighten privacy sentence | Claims are verifiable |
| 8 | Bars: normalise or drop; attendance target label at all widths | No chart implies 100% for the largest slice |
| 8 | Pautan URL cell + mobile freeze | URLs distinguishable at 390 |
| 9 | Lanyard: two tones, hairlines, one shadow; drop dot grid | Lanyard belongs to the same site |
| 9 | Hero scrim lighten; grade yellow photos; vary crops | Gold is the only true `#F8B90A` |
| 10 | Re-run `audit.mjs` light+dark; `shots`; Lighthouse | 0 contrast failures, 0 overflow, ≥90 perf |

**Not in this plan:** deploying to Cloudflare. That needs your account, D1/KV ids, domain and secrets. The code and runbook are ready.

---

## 9. Evidence appendix

```text
Build:            tsc --noEmit + vite build, green
Initial JS:       160.72 kB gzip
Route chunks:     Dashboard 10.54 · DataFilter 12.69 · SPDK 11.13 · Admin 18.44 kB gzip
Route QA:         24 captures, 0 console errors, 0 failed requests, 0 overflow
Light audit:      / /dashboard /datafilter /spdk /admin/login @ 1440+390 → 0 contrast failures
Dark audit:       / /dashboard @ 1440+390 → 0 contrast failures
DataFilter:       3,000 rows parse 70 ms; filter 2–5 ms; 0 requests after load
Backend:          worker dry-run 35.70 kB gzip; 7/7 smoke; migrations applied
Resize:           900→700→900→390→900, no crash
```

Artifacts: `.shots/audit.json`, `.shots/audit-dark.json`, `.shots/*.png`, `plans/END-RESULT.md`, `plans/deploy-runbook.md`, `plans/backend-contract.md`.

---

## 10. Bottom line

The craft is real. The identity is right. The SPDK idea is the best thing here. What is missing is not more design — it is **truth discipline and parent utility**: a privacy page that exists, contact that is not buried, announcements a parent can use, and type a teacher can read.

Fix the five P0 items and the type pass, and this is a 9/10 school site. Everything else is on the list above, in order.
