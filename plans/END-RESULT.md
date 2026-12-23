# SMKKJ — End Result

**Date:** 2026-12-08 · **State:** front-end complete, backend implemented, audit clean, critique complete.

---

## Run it

```sh
cd "C:\document\UIement\P - SMKKJ"
corepack pnpm dev        # http://localhost:8443
```

Build:

```sh
corepack pnpm build      # tsc --noEmit + vite build
```

Screenshots: `.shots/`. Audit: `.shots/audit.json`.

---

## What exists

| Surface | Route | State |
|---|---|---|
| Landing | `/` | Complete: loading gate, video hero, marquee, spider, belt nav, 6 portal cards, about, timeline, achievements, stats, lanyard, footer |
| Dashboard | `/dashboard` | Complete: KPI row, enrolment chart, gender/race/religion, teachers, attendance, CSV exports, states |
| DataFilter | `/datafilter` | Complete: browser worker, CSV+XLSX, header detection, filters, BPA/guardian derivations, masking, exports |
| SPDK | `/spdk` | Complete: identity, eligibility, ballot ranking, review, receipt, status |
| SPDK teacher | `/spdk/guru` | Complete: fill, waitlist, conflicts, attendance, issue inbox |
| Organisation | `/organisasi` | Complete: SVG chart, mobile tree, print stylesheet |
| Contact | `/hubungi` | Complete |
| Admin | `/admin/*` | Complete demo: guard, login, overview, link manager, analytics entry, SPDK admin, accounts, audit |
| 404 | `*` | Complete |

**Backend code:** `worker/` (Hono, D1, R2, KV, PBKDF2 auth, sessions, CSRF, rate limit, ballot), `migrations/0001_init.sql`, `migrations/0002_seed.sql`, `wrangler.toml`, `src/lib/api.ts`.
**Not deployed:** needs a Cloudflare account, D1 id, KV id, domain. Runbook: [`deploy-runbook.md`](./deploy-runbook.md).

---

## Verified numbers

| Claim | Evidence |
|---|---|
| Build green | `tsc --noEmit` + `vite build` |
| Initial JS | **160.7 kB gzip** |
| Route chunks | Dashboard 10.5 kB · DataFilter 12.7 kB · SPDK 11.1 kB · Admin 18.4 kB gzip |
| Contrast | **0 failures** on `/`, `/dashboard`, `/datafilter`, `/spdk`, `/admin/login` at 1440 and 390 |
| Route QA | **24 captures, 0 console errors, 0 failed requests, 0 overflow** |
| DataFilter parse | **3,000 rows in 70 ms** (target < 1 s) |
| DataFilter filter | **2–5 ms** (target < 50 ms) |
| DataFilter network | **0 requests after load**, CSP `connect-src 'none'` |
| SPDK case | Kadet Polis 40/40 full; 3 female-only units hidden with reasons; incomplete submit blocked; double submit → one receipt |
| Admin case | `/admin` → login; demo login works; link edit persists in `localStorage`; audit log renders |
| Resize | 900 → 700 → 900 → 390 → 900, no crash |

---

## Design system as shipped

- **Canvas** `#FBF4EC`, **green** `#366927`, **gold** `#F8B90A`, **red** `#BD1B19` (logo only).
- **Text** `#1A1510`; muted `#6F6153` (AA); gold text `#8A6500` (AA).
- **Type**: Barlow Condensed (shout), Fraunces (display), Inter (UI/data).
- **Motion**: Lenis `lerp 0.1` + GSAP ScrollTrigger; 8 s hero, 70 s marquee, 1.1 s crossfade, 28 px reveals.
- **Data rule**: numbers near-black, analytics bold condensed, tabular numerals.
- **Dark mode**: deep green-black canvas, cream ink, same accents.

---

## What is still demo

| Item | Honest state |
|---|---|
| Analytics numbers | `Data demo` chip, `approved = false` |
| 3 achievement rows | `Data demo` chip |
| PIBG + e-Learning URLs | `#`, rendered "Akan dikemas kini" |
| Staff names/photos | Roles only, no consent |
| Visi/misi | `Draf` chip |
| Admin auth | Mock, `DEMO` label, `localStorage` |
| Hero media | Real photographs, **no video** |
| Cloudflare | Code ready, not deployed |

---

## Where the critique lives

[`critique-report.md`](./critique-report.md) — five independent critics (school fit, typography, data legibility, colour, accessibility), merged into one ranked backlog. They were instructed to change nothing.

**Scores:** 7/10 on all five lenses. The gap is systemic, not random: micro type (10–11px), data denominators, truth labels, and missing parent utilities. The report answers the four questions directly — fonts, sizes, data reading, and colour smoothness — and includes a two-week improv plan.

**Fixed during the audit:** muted contrast, gold text contrast, dark-mode gold-on-gold, dark surface separation, focus ring, analytics numeral weight, and audit coverage. **0 contrast failures** now across 5 routes light + 2 routes dark.

---

## What I would do next

1. Read the critique report; pick the 5 fixes that matter.
2. Replace the demo analytics with approved school figures.
3. Add 5 real hero clips (1080p, < 6 MB each).
4. Collect staff consent, then add names/photos to the lanyard.
5. Deploy to Cloudflare with the runbook; change the seed password.
6. Run the rollback once before announcing the URL.
