> **SUPERSEDED 2026-12-08.** This v1 plan contains incorrect identity data (school code, address, founding year, motto) and a narrower scope. Use [`smkkj-v2-master-plan.md`](./smkkj-v2-master-plan.md) instead. Kept for history only.

# SMK Kampung Jawa Website — Product and Frontend Plan

## 1. Product purpose

Build a public-facing website for **Sekolah Menengah Kebangsaan Kampung Jawa (SMK Kampung Jawa)** that combines:

- A distinctive, interactive school identity experience.
- A fast-access portal replacing departmental links currently shared through Excel files and WhatsApp.
- A school information and analytics presentation for staff, families, students, and the wider community.

The most frequent task is expected to be opening one of the departmental portals. Teachers are an important recurring audience for the future summary analytics, while all audiences can use the public navigation and school information.

## 2. Verified school identity and content rules

- Official name: **Sekolah Menengah Kebangsaan Kampung Jawa**.
- School code: **BEA0099**.
- Education district: **Pejabat Pendidikan Daerah Klang (PPD Klang)**.
- State: **Selangor Darul Ehsan, Malaysia**.
- Location reference supplied by the user: **Jalan Kota Raja**.
- This is a Malaysian national secondary school. Do not use Cirebon/Indonesia, Indonesian vocational-school assumptions, invented school details, or unverified programmes.
- The supplied details are the project’s planning baseline. Verify any additional official claims, motto, dates, address, and statistics with the school before publishing them.
- Hero copy should be primarily Bahasa Melayu. English may be used where needed in later interface or data labels, but the hero should remain coherent in Bahasa Melayu.

## 3. Site architecture

The main experience is one vertically scrolling page with three major sections, followed by any required footer:

```text
Main route
├── Section 1 — Fullscreen Hero
├── Section 2 — Portal Dashboard (one-screen design target)
└── Section 3 — School Presentation
    ├── Panel 1 — School Profile
    ├── Panel 2 — School Life / Programmes
    └── Panel 3 — School Analytics
└── Footer — school identity and verified contact details
```

The top-level navbar is introduced at Section 2 and remains available through Sections 2 and 3. Preserve the navbar design in [`dashboard part.html`](../dashboard%20part.html), including its visual treatment and light/dark switch. The navbar/logo’s home destination is Section 2, the portal dashboard. The initial page load still begins at Section 1, the hero. The School Presentation is part of the same site experience; specific navbar routes or separate pages can be finalized when its content is designed.

## 4. Section 1 — Hero

### Purpose and composition

The hero is a full-viewport, five-band interactive directory inspired by [`secone/`](../secone/). Use five equal horizontal bands, approximately 20% of the viewport each, with a dark ground, warm off-white type, a school-gold accent, oversized condensed display typography, fine dividers, and tightly composed editorial annotations. Use `100svh` with a sensible `100vh` fallback.

Each band has two visual states:

1. **Default typographic state:** a short, oversized Bahasa Melayu headline plus a concise label or annotation.
2. **Contextual media reveal state:** a related school photograph with a short caption.

### Band content and media direction

The themes and supporting copy below come from the user. Short display headlines are editorial treatments to fit the design; confirm final wording/motto before public release.

| Band | Theme | Proposed display headline | Supporting label/copy | Temporary or intended media |
|---|---|---|---|---|
| 01 | Identiti & Legasi | **BERILMU · BERAMAL · BERBAKTI** | Sekolah Menengah Kebangsaan Kampung Jawa · Klang, Selangor | Use the available school building photograph, [`lib/gambar sekolah.jpg`](../lib/gambar%20sekolah.jpg), as the temporary school identity image. |
| 02 | Akademik & Inovasi | **PENERAJU ILMU, MEMACU POTENSI** | Kurikulum Standard Sekolah Menengah (KSSM) · STEM | Temporary crop of the available school image; eventual science/computer lab and student project photo. |
| 03 | Kokurikulum & Sukan | **DISIPLIN DI PADANG, JAGUH DI GELANGGANG** | Badan beruniform · Sukan dan permainan · Kelab dan persatuan | Temporary crop; eventual KRS/Pengakap parade or athletics image. |
| 04 | Kehidupan Murid & Sahsiah | **MEMBINA ADAB, MEMUPUK PERIBADI** | Pembangunan sahsiah diri murid · Generasi MADANI | Temporary crop; eventual assembly, library, or study-group image. |
| 05 | Komuniti & Kepimpinan | **SEPAKAT BERSAMA, MEMACU KEJAYAAN** | PIBG · Jalinan komuniti setempat | Temporary crop; eventual school-community, open-day, or awards event image. |

Band 1’s phrase is a motto-style statement supplied by the user; confirm it is the school’s official wording before presenting it as an official motto. “Peneraju” is used as the likely intended correction of the supplied “Peneras”; confirm preferred wording.

### Entrance choreography

- Run the entrance sequence once on initial page load. It must not block scrolling; visitors can leave the hero at any time.
- Use deterministic, choreographed motion rather than random animation. Keep each band’s direction and movement intentional and repeatable.
- Band 1: a school-gold badge travels from left to right while making one full clockwise turn. Its travel coordinates with a left-to-right media wipe and it settles at the right edge.
- Bands 2–5: reveal in a staggered sequence with varied but restrained horizontal wipes and small headline motion. The combined entrance should feel like one composition, not five unrelated effects.
- After the sequence settles, the five bands return to the typographic default state.
- Use a short, floating **“Teroka Lagi”** scroll cue plus a down arrow at bottom-centre. It appears only after the entrance completes, disappears as the hero leaves view, and navigates to Section 2. No pill, background, border, or permanently visible replay UI.

### Hover, touch, and keyboard interaction

- Hovering a band reveals its contextual media from bottom to top using a clipped/masked reveal. Target roughly 450–600 ms with a smooth ease.
- Animate the reveal mask/panel, not the photo pixels. The band’s height and neighbouring bands must not move.
- The reveal remains while hovered; pointer exit restores the typographic state.
- Only one band is revealed at a time.
- The Band 1 badge remains visibly layered above its building photograph during hover. It stays parked at the right edge and does not spin again on hover.
- On touch devices, tapping a band toggles its reveal; tapping another band transfers the reveal. Provide an obvious way to close/replace the current reveal and avoid making first tap unexpectedly navigate away.
- Ensure keyboard users can focus and reveal each band, with visible focus treatment and meaningful accessible labels. Essential copy must remain accessible without animation.
- Respect `prefers-reduced-motion`: show a stable, composed hero and use minimal or no motion while preserving the same content and controls.

### Section 1 → Section 2 navigation

- Use vertical CSS scroll snapping between the fullscreen hero and the top of Section 2, as requested.
- Treat snap as a settling behavior; do not trap wheel/touch input or require the entrance animation to finish.
- The scroll cue invokes the same section navigation.
- After arriving at Section 2, ordinary document scrolling continues into Section 3.
- Avoid making a small trackpad movement feel like an inescapable forced scroll. Verify the snap feel on touch, mouse wheel, and trackpad.

## 5. Section 2 — Portal Dashboard

### Purpose and layout

This section is a public quick-access dashboard. Its principal task is to let a visitor recognize and open one of four existing departmental sites with minimal effort. Design it as a one-screen canvas on typical desktop screens, while allowing its height/content to grow on small phones, landscape viewports, or with text enlargement. Do not target one fixed 16:9 device resolution; treat 16:9 as a desktop composition reference only.

Use the navbar exactly as the visual reference in [`dashboard part.html`](../dashboard%20part.html), including the theme control. The dashboard’s light/dark theme applies from Section 2 onward; the hero keeps its independent ink/paper/gold palette. Initialize the toggle clearly and keep its accessible state in sync with the chosen theme.

### Portal cards

Use four prominent responsive image cards. Each card includes a clear department title, concise explanatory line, image/graphic, external-link indicator, and a “Buka Portal ↗” action. The whole card should be an accessible anchor, open in a new tab, and use safe external-link attributes.

| Card | Destination | Suggested brief description |
|---|---|---|
| Kurikulum | https://sites.google.com/moe-dl.edu.my/site-kurikulum-smk-kg-jawa/home | Maklumat dan pengurusan kurikulum sekolah. |
| Hal Ehwal Murid (HEM) | https://sites.google.com/moe-dl.edu.my/sitehemsmkkampungjawa/home?authuser=0 | Maklumat hal ehwal, kebajikan dan pembangunan murid. |
| SK@S — Standard Kualiti Sekolah | https://sites.google.com/moe-dl.edu.my/skpm-smkkj?usp=sharing | Instrumen penilaian kendiri dan pengurusan kualiti sekolah. |
| Kokurikulum | https://sites.google.com/moe-dl.edu.my/site-kokurikulum-smk-kampung-j/home | Maklumat badan beruniform, sukan, kelab dan persatuan. |

The user describes SK@S as covering leadership, organisational management, curriculum/co-curriculum/student affairs, and PdPC. Use a short card description; detailed explanation belongs on the destination or a school information panel. Confirm that the supplied destination is the intended current SK@S portal because its URL slug says `skpm-smkkj`.

### Responsive behavior

- Wide desktop: show all four cards together, preferably in a balanced four-column composition.
- Tablet: use a two-by-two grid.
- Phone: show all four in a readable two-by-two layout where space permits; allow the section to grow vertically. Avoid tiny card text or making a carousel mandatory for access.
- Use fluid typography, robust image crops, adequate touch targets, visible focus states, and safe areas for notches/home indicators.
- Maintain clear reading order if the visual layout changes.

### Navbar behavior

- Preserve the current design, including school mark/logo treatment, nav indicator/links, and day/night theme switch.
- The logo navigates to Section 2 (dashboard/home anchor).
- Internal links should target real sections/pages once their destinations are defined. Do not retain reference-demo labels such as Work, Studio AI, Playground, or Resources unless the user explicitly adopts them.
- In narrow layouts, collapse navigation accessibly while keeping the logo and theme switch usable.
- The navbar begins with Section 2 and remains available over the dashboard and school presentation as a sticky element, without covering headings or content.

## 6. Section 3 — School Presentation and Analytics

This is the school’s broader informational experience. It should use a horizontally moving presentation with three panels. When the presentation reaches the viewport, pin its stage; vertical scrolling progress drives horizontal movement through the panels; snapping settles the stage on a panel boundary; at the end it unpins and normal vertical scrolling reaches the footer. Scrolling upward reverses the sequence.

Use **GSAP ScrollTrigger** for the pinned horizontal transition and snapping if the dependency and runtime support it. The three panels should have stable dimensions, deliberate responsive behavior, and no content hidden by the sticky navbar. Provide progress/position feedback and accessible navigation controls so visitors are not required to discover scroll gestures. Respect reduced motion and provide a touch-friendly horizontal swipe/scroll fallback on phones where pinning would be awkward.

The current working content proposal is:

1. **Profil Sekolah** — verified identity, location, code, district, state, and approved school introduction.
2. **Kehidupan dan Program Sekolah** — curriculum, co-curricular life, student development, and approved event imagery.
3. **Statistik Sekolah** — curated summaries such as monthly/yearly attendance, student enrolment, student gender/religion counts, teacher totals, and teacher gender counts, subject to school approval and appropriate aggregation.

The user wants future summary data sourced from Google Sheets/Drive, with Google Apps Script serving data to the frontend and a scheduled refresh because updates are mainly monthly/yearly. Backend details are delegated to the user’s AI agents; this plan records the expected frontend contract only. The frontend should support loading, last-updated, empty/error, and stale-data states, and clearly label period and units. The analytics are not part of the first hero/dashboard implementation milestone.

Because the site is public, publish only school-approved aggregated figures. Do not render names, identifiers, individual attendance records, or other identifiable student/teacher data in the public interface. Confirm aggregation and publication approval with the school before connecting real data. This is a content boundary for the interface, not a backend implementation specification.

## 7. Visual system

- **Hero reference:** use `secone/` for the layered editorial composition, oversized condensed headings, fine rules, and image treatment.
- **Dashboard reference:** preserve the navbar and light/dark toggle styling in [`dashboard part.html`](../dashboard%20part.html); use the hero’s typography and gold accent to connect the two areas.
- **Working hero palette:** near-black ink `#111110`, warm off-white `#f2f0e8`, school gold `#e8c53a` (confirm against official branding/assets).
- **Typography:** Barlow Condensed or the closest supplied condensed display face for hero headlines; use a highly readable companion sans serif for descriptions and data. Keep body copy comfortably readable on mobile.
- **Images:** use the real school building image when available locally. Until then, use only the user-specified school image as the placeholder; reuse/crop it across bands transparently as temporary material. Do not silently substitute stock images that might imply a different school or student population.
- Keep editorial annotations deliberate and legible. Remove accidental floating, duplicated, overlapping, or clipped text.

## 8. Frontend scope and implementation boundaries

The current project is React 19 + Vite + Tailwind CSS v4. Frontend priorities are the hero and dashboard first. The user plans to pass backend work to their AI agents.

### Milestone A — Hero

- Build the five-band, full-viewport composition from `secone/` in the main React app.
- Use temporary school building imagery from `lib/gambar sekolah.jpg` as agreed.
- Implement one-time entrance choreography, parked badge, post-sequence scroll cue, bottom-up band reveals, touch/keyboard equivalents, reduced-motion behavior, and hero-to-dashboard snap.
- Remove incorrect Indonesian/Cirebon and vocational content.

### Milestone B — Dashboard

- Preserve the dashboard reference navbar and theme toggle design.
- Add the four linked department portal cards using the confirmed URLs.
- Make the desktop composition fit one screen where reasonable and reflow cleanly on Android/iPhone sizes and orientations.
- Ensure the navbar logo targets Section 2 and theme changes do not recolor Section 1.

### Milestone C — School presentation

- Implement three horizontally traversed panels with pinning, ScrollTrigger progress, snap points, unpin at the end, responsive touch fallback, and reduced-motion/accessibility support.
- Add approved school profile and life content.
- Connect curated analytics when the user’s backend agent provides the agreed data endpoint/shape.

## 9. Acceptance criteria

### Hero

- Occupies one visible viewport without layout shift.
- Shows five coherent school-themed bands and verified Malaysian identity only.
- Entrance choreography plays once and does not delay navigation.
- Band 1 badge rotates/travels once, then stays parked above the image during its hover reveal.
- Every band reveals its contextual media upward without changing band height; only one is revealed at once.
- Touch, keyboard, and reduced-motion users can access the same content.
- “Teroka Lagi” appears after the entrance and takes the user to Section 2.

### Dashboard

- All four portal destinations are visible and recognizable, with working external links.
- Navbar matches the supplied reference and appears beginning at Section 2.
- Logo points to Section 2; theme toggle affects Section 2 onward but not the hero.
- Desktop, tablet, common Android/iPhone widths, portrait/landscape, and enlarged text remain usable without clipped content.

### School presentation

- Three panels travel horizontally while the presentation stage is pinned.
- Snap settles at panel boundaries; the stage unpins at the end and normal page scrolling resumes.
- Touch and reduced-motion alternatives remain usable.
- Any public data is aggregated, labelled with period/last-updated information, and approved for publication.

## 10. Open decisions to resolve before the relevant implementation

1. Confirm that **“Berilmu · Beramal · Berbakti”** is the official motto, and whether **“Peneraju Ilmu”** is the intended correction.
2. Confirm the preferred spelling/casing **SK@S** and verify its supplied portal URL is current.
3. Confirm exact navbar destinations and whether they scroll to panels within the main route or open separate pages.
4. Confirm school-approved public analytics fields and which groups may view them. Until approved, use clearly marked mock aggregate data only.
5. Confirm the local image exists at `lib/gambar sekolah.jpg`; if it does not, add/copy the supplied image there before implementation.
6. Confirm official brand gold/logo assets if they differ from the current working gold accent and the navbar reference.

