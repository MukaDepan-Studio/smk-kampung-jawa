# SMKKJ — Draft Handoff

**Date:** 2026-12-08 · **State:** M1 landing draft complete, M2–M5 not started.

---

## Open it

```sh
cd "C:\document\UIement\P - SMKKJ"
corepack pnpm dev      # http://localhost:8443
```

`pnpm` is not on PATH; always use `corepack pnpm`.

Routes that exist:

| Route | State |
|---|---|
| `/` | Full landing draft |
| `/dashboard` | Page shell only |
| `/datafilter` | Page shell only |
| `/spdk` | Page shell only |
| `/organisasi` | Full org chart |
| `/hubungi` | Full contact page |
| `/admin/login` | Minimal login shell |
| `*` | 404 |

Screenshots are in `.shots/`. The useful ones:

- `landing-desktop.png`, `landing-laptop.png`, `landing-mobile.png`
- `landing-mobile-full.png`
- `landing-dark-1440.png`
- `w5-achieve-section-1440.png`, `w5-org-1440.png`
- `w6-section-1440-el.png`, `w6-section-390-el.png`
- `w7-footer-pinned-1440.png`
- `timeline-pin-1440.png`
- `spider-check-1440.png`
- `loading-260.png`

---

## What is built

**Landing**

1. Loading gate — real weighted preload, logo reveal, counter, two-panel wipe, once per session.
2. Hero — five-slide crossfade, 8s hold, Ken Burns, per-slide progress, live clock, mute, keyboard, hover pause.
3. Conveyor marquee — two gold rows, opposite directions, 70s/78s, pause on hover.
4. Spider — SVG, scroll-scrubbed drop, silk thread, analog-clock abdomen, crawl cycle, clock-click replay.
5. Belt navbar — 1080px pill, centre 72px medallion, motion-trail active pill, dropdown, theme toggle, mobile overlay.
6. Portal cards — six, admin-shaped data, disabled state for missing URLs, hover gold rule.
7. About — profile facts, pinned horizontal timeline, visi/misi, kurikulum, kokurikulum, facilities grid.
8. Achievements — four ledgers, sticky labels, verified vs `Data demo` chips.
9. Stats band — deep green, count-up, historical-data label.
10. Team — lanyard rail with flip, drag, pull, mobile carousel.
11. Footer — sticky pre-footer reveal, 320px ghost wordmark, link grid, admin pill.

**Other pages:** organisation chart (SVG connectors, mobile `<details>` tree, print stylesheet), contact page.

---

## Real vs mock

| Item | State |
|---|---|
| School name, code, address, phone, motto, founded | Verified public sources |
| Sekolah Amanah 2016, T4 finalist 2022 | Verified |
| Hero media | Real school photographs, **no video yet** |
| Portal URLs | Four real Google Sites; PIBG and e-Learning are `#` |
| Analytics numbers | Demo, labelled `Data demo` |
| Achievement rows | Two verified, three demo, labelled |
| Staff | Roles only, no names or photos (consent pending) |
| Visi/misi | Proposed wording, labelled `Draf` |
| Dashboard, DataFilter, SPDK, Admin | Page shells, not implemented |

**Do not ship a demo number without the label.** The rule is in master plan §2.

---

## Design rules that are already enforced

- Tokens only: `bg-canvas`, `text-ink`, `border-line`, `bg-brand`, `bg-gold`, `font-display`, `font-condensed`.
- Barlow Condensed shout lines + Fraunces serif + Inter UI.
- Lenis `lerp 0.1` for the scroll feel; GSAP ScrollTrigger for reveals and one pinned timeline.
- Reduced motion path on every animation.
- Red only in the logo and destructive actions.
- Hairlines instead of shadows; pills for nav; 4px media.

The full contract is [`design-system.md`](./design-system.md).

---

## Known gaps (intentional, for the next pass)

1. **No hero video.** Slots accept `video` but only posters render. Drop five MP4s in `public/media/` and add `video:` to `HERO_SLIDES`.
2. **Five slides, two photographs.** Acceptable for a draft; real footage fixes it.
3. **Portal card images are crops.** Real departmental images would be better.
4. **Timeline is inside the About content column**, not full-bleed. It works; a full-bleed version would be more dramatic.
5. **Reduced-motion footer spider** is not rendered. Optional.
6. **Figma Make bypass link** is disabled; a BM skip link is in `App.tsx`.
7. **No favicon set beyond the logo.** Add a proper 32/180px set.
8. **Chunk is 160 kB gzip.** Within budget, but the DataFilter parser will need its own chunk.

---

## How to use Gemini on this draft

Give Gemini three things:

1. [`prompts/gemini-draft-prompt.md`](./prompts/gemini-draft-prompt.md) — the brand, sections and copy.
2. The screenshots above, especially `landing-mobile-full.png` and `w5-achieve-section-1440.png`.
3. This handoff, so it knows what is mock.

Ask it for **composition changes, not identity changes**. Good asks:

- "Make the hero scrim lighter so the yellow building reads, without losing headline contrast."
- "Recompose the About section so the timeline breaks full-bleed instead of sitting in the content column."
- "Try a different portal card crop rhythm: one large card + five small."
- "Propose a better achievement ledger density on mobile."
- "Design the dashboard page in this system: KPI row, enrolment chart, demographics."

Do **not** ask it to change:

- The school facts, code, address or motto.
- The colour tokens or type stack.
- The route map.
- The `Data demo` labels.
- The lanyard component's interaction model.

---

## Next waves

- **Wave 2** — Dashboard, DataFilter, SPDK, Admin. Briefs are in [`wave-2-briefs.md`](./wave-2-briefs.md).
- **Wave 3** — Cloudflare Worker, D1 schema, auth, seeded owner.
- **M6** — deploy, domain, Lighthouse, Playwright suite.

The one product decision that changes Wave 2: **SPDK ballot vs instant**. The plan recommends ballot. If you change it, tell me before W9 starts.

---

## File map

```text
src/
├─ App.tsx                 routes, lazy loading, skip link
├─ index.css               tokens, base, component classes, fonts
├─ lib/                    types, scroll, utils
├─ data/                   school, portal, team, achievements, metrics, spdk
├─ components/
│  ├─ nav/                 belt navbar, motion trail, theme, mobile menu
│  ├─ footer/              sticky footer, pre-footer
│  ├─ ui/                  lanyard rail
│  ├─ LoadingGate.tsx
│  └─ PageShell.tsx
├─ sections/
│  ├─ hero/                hero, marquee, spider, clock
│  ├─ portal/              grid + card
│  ├─ about/               about, timeline, facilities, org chart
│  ├─ achievements/        ledger
│  ├─ stats/               stats band
│  └─ team/                lanyard section
└─ pages/                  Landing, Dashboard, DataFilter, Spdk, Organisasi, Hubungi, NotFound, admin/
```

---

## Verification already run

- `tsc --noEmit` clean.
- `vite build` clean.
- 24 route × viewport captures: 0 console errors, 0 failed requests, 0 horizontal overflow after the dev server settled.
- Resize 900 → 700 → 900 → 390 → 900: no crash.
- Dark mode: hero, cards, about.
- Loading gate captured at 260 ms.
- Spider captured mid-drop.
