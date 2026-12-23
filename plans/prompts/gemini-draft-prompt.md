# Gemini / Figma Make — Draft Prompt

Paste everything below the line into Gemini (or Figma Make). It is self-contained: it carries the brand, the copy, the sections and the motion so the draft does not drift.

After it produces a draft, bring it back here. I will read it, deploy it, screenshot it at three widths, and critique it against `design-system.md`.

---

You are building a **draft landing page** for a Malaysian secondary school, **Sekolah Menengah Kebangsaan Kampung Jawa (SMKKJ)** in Klang, Selangor.

This is a **draft for review**, not the final build. Prioritise the composition, the typography and the section flow. Use placeholder media where real assets are missing. Do not invent school achievements, statistics or staff names.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (utility classes; tokens in `src/index.css` under `@theme`)
- GSAP + ScrollTrigger, and Lenis for smooth scrolling
- No UI kit, no chart library, no icon package beyond inline SVG
- No external font CDN — use the font stacks below with a local fallback

## The design direction

A heritage institution that behaves like a design magazine. Warm paper, deep green ink, one gold accent, oversized condensed type colliding with a high-contrast serif. Slow, heavy motion. Nothing bounces.

**Not:** techy, glassy, gradient-heavy, purple, "AI startup", three centred feature cards, emoji icons.

### Brand colours (from the school logo)

```css
--brand: #366927;        /* school green */
--brand-deep: #24471A;
--gold: #F8B90A;         /* the only accent */
--red: #BD1B19;          /* logo only, plus destructive actions */
--canvas: #FBF4EC;       /* default background */
--surface: #FFFDFA;
--ink: #1A1510;
--ink-soft: #4A4038;
--muted: #8A7B6C;
--line: #E4D6C6;
```

Rule: saturated colour is reserved for the logo and one CTA. Everything else is paper, ink, green and gold.

### Type

- `--font-condensed: "Barlow Condensed", "Arial Narrow", Impact, sans-serif` — shout lines, nav, labels. Uppercase, `700`, tight tracking `-0.045em`.
- `--font-display: "Fraunces", Georgia, serif` — section titles, editorial sentences. Weight `300`, `-0.02em`.
- `--font-ui: "Inter", system-ui, sans-serif` — body, data, buttons.

Mixed-size headline trick:

```html
<h1 class="font-condensed text-[clamp(56px,9vw,132px)] leading-[.92] tracking-[-0.045em] uppercase">
  ILMU <em class="font-display italic font-light text-[0.46em] tracking-normal normal-case">tonggak</em> JAYA
</h1>
```

### Shape and space

- Pills `999px` for nav and buttons. Media and cards `4px`. Nothing else.
- Max width `1440px`, gutter `clamp(20px, 2.7vw, 40px)`.
- Section padding `clamp(96px, 12vh, 160px)`.
- Hairline borders `1px solid var(--line)` do the structural work. Shadows only for lifted paper.
- No rounded-3xl cards, no glassmorphism except the nav blur.

## Motion

Use **Lenis** at `lerp: 0.1`, `smoothWheel: true`, `syncTouch: false`, driven by `gsap.ticker`. This gives the slow, weighted scroll feel. Use **GSAP ScrollTrigger** for reveals and one pinned sequence.

| Element | Motion |
|---|---|
| Hero slide | Crossfade `1.1s`, 8 s hold, Ken Burns `scale 1.03 → 1` |
| Marquee | Linear loop, 70 s, seamless 2× duplication |
| Section reveal | `28px` rise + fade, `.9s`, `cubic-bezier(.19,1,.22,1)` |
| Image parallax | `yPercent` ±6, scrub |
| Card hover | `-2px` lift, image `scale(1.04)`, gold rule draws |
| Buttons | `-2px` lift, arrow circle `scale(1.08)`, `.25s` |

No spring or bounce easing. No animating `width`/`height`/`top`/`left`. Respect `prefers-reduced-motion`: disable Lenis smoothing, pins and autoplay, keep all content.

## Page structure

Build **one vertically scrolling landing page** with these sections in order. The navbar is fixed from the start.

### 0. Loading gate (first visit)

A cream full-screen overlay. The school logo mark draws on, a percentage counter runs to 100, then two panels wipe away in `.9s`. It must wait for real assets (`document.fonts.ready`, hero poster decode) with a `900ms` minimum and a `6s` timeout. Do not fake progress with a fixed timer.

### 1. Hero — 78svh, full width

A full-bleed video slider with 5 slides. Each slide: poster image (use a warm, desaturated school/architecture placeholder), a dark green scrim, and copy in the bottom-left.

| # | Display | Support |
|---|---|---|
| 01 | ILMU TONGGAK JAYA | Sekolah Menengah Kebangsaan Kampung Jawa · Klang, Selangor |
| 02 | SEKOLAH AMANAH | Dipercayai sejak 2016 untuk memimpin perubahan |
| 03 | TERBAIK DUNIA | Finalis World's Best School Prize 2022 · Overcoming Adversity |
| 04 | GENERASI MADANI | Akademik · Kokurikulum · Sahsiah |
| 05 | SATU PUSAT | Pautan, data dan pendaftaran dalam satu tempat |

Include: a slide index `01 — 05`, a thin progress bar per slide, a mute toggle, and a small live clock in the top-right. The clock is the easter-egg trigger for a spider (below).

### 1b. Marquee belt

Directly under the hero, on a gold band, two rows of oversized condensed text moving in opposite directions:

`SMKKJ 2027 · SELAMAT DATANG · ILMU TONGGAK JAYA · KLANG, SELANGOR · SEJAK 1997 ·`

Seamless loop, pauses on hover, `aria-hidden` with one visually hidden copy for screen readers.

### 2. Portal cards — 6 cards

A section titled `SATU PUSAT, SEMUA PAUTAN` with a short serif line. Six cards in a 3×2 grid (2×3 tablet, 1 column mobile). Each card: index, image, title, one-line description, `↗` circle. The whole card is an anchor.

| Title | Description |
|---|---|
| Kurikulum | Perancangan, pentaksiran dan hal ehwal akademik. |
| Hal Ehwal Murid | Kebajikan, disiplin dan pembangunan murid. |
| Kokurikulum | Badan beruniform, kelab, persatuan dan sukan. |
| SK@S | Standard Kualiti Sekolah dan penilaian kendiri. |
| PIBG | Suara ibu bapa, guru dan komuniti. |
| e-Pembelajaran | Kelas maya, bahan dan tugasan. |

This section must fit **one screen at 1440×900**. Hover lifts the card and draws a gold rule.

### 3. About the school — multi-section

One section, several sub-blocks, separated by hairlines:

1. **Profil** — sticky label `01 / PROFIL`, a serif sentence, then a 2-column definition list: Nama, Kod sekolah `BEA0106`, PPD Klang, Alamat `Jalan Raja Nong, 41000 Klang`, Telefon `03-3373 4348`, Motto `Ilmu Tonggak Jaya`, Ditubuhkan `1997`.
2. **Legasi** — a horizontal timeline pinned on desktop: 1997 ditubuhkan · 2016 Sekolah Amanah · 2021 pengiktirafan kehadiran dalam talian · 2022 finalis World's Best School Prize · 2026 hari ini. Vertical stack on mobile.
3. **Visi & Misi** — two columns, serif copy, no cards.
4. **Kurikulum** — KSSM, STEM, elective packages. A short paragraph and a 3-item list.
5. **Kokurikulum** — three columns: Badan Beruniform, Kelab & Persatuan, Sukan & Permainan.
6. **Kemudahan** — an editorial image grid with captions, 4 images, asymmetric.

Every block uses the editorial split: narrow sticky label left, content right.

### 4. Achievements — a ledger, not cards

Titled `PENCAPAIAN`. Four blocks, each with a sticky category label:

- **Akademik** — rows of `year · title · level`.
- **Kokurikulum** — same.
- **Sekolah** — `2016 · Sekolah Amanah · Kebangsaan`, `2022 · World's Best School Prize, Overcoming Adversity · Antarabangsa`.
- **Anugerah** — same.

Rows are hairline-separated, reveal with a 40 ms stagger, and a gold marker sits at the left. Hovering a row reveals a thumbnail in the margin. Do not use achievement cards.

### 5. Stats band

Full-bleed deep green (`--brand-deep`), cream text. Four numbers in condensed type: `2,137` murid (2009) · `132` guru (2009) · `2016` Sekolah Amanah · `2022` finalis dunia. Each with a small gold label and a `Sumber:` line. Add a `Lihat dashboard →` link. Because these are historical, label the block `Data sejarah · 2009` so it is not read as current.

### 6. Team — lanyard rail

A section titled `PASUKAN SEKOLAH`. Use a **lanyard rail**: badges hanging from a horizontal metal rail on coloured straps, each with a portrait, name, role and a QR-like pattern. Clicking a badge flips it to a back face with a short bio and contact links. Drag to pull a badge down on its reel; it springs back. On narrow screens it becomes a swipeable carousel with dots.

Seed with roles only (no real names): Pengetua, PK Pentadbiran, PK Hal Ehwal Murid, PK Kokurikulum, PK Petang, PK Pendidikan Khas, GKMP Bahasa, GKMP Kemanusiaan. Use neutral portrait placeholders. Map tones: green, gold, red, teal, clay.

### 7. Footer

A sticky pre-footer band that reveals as the page ends. A `120px` wordmark `SMKKJ` at 8% ink with a `1px` outline. Three columns: `Sekolah`, `Akses`, `Hubungi` (Jalan Raja Nong, 41000 Klang · 03-3373 4348 · smkkgjawa@hotmail.com). Bottom row: `© 2027 SMKKJ` · `Dasar Privasi` · `Aksesibiliti` · `Masuk admin`.

### Navbar — "the belt"

Fixed at the top. A `1080px` cream pill, `64px` tall, blur, hairline border. A **`72px` circular logo medallion sits at the exact centre**, overlapping the pill's top and bottom edges. Left half: `Tentang`, `Pencapaian`, `Organisasi`. Right half: `Dashboard`, `DataFilter`, `SPDK`, a theme toggle, and a circular profile button. Active link is a moving pill indicator, not an underline. On scroll past 80 px the pill compresses to 56 px. On mobile the medallion stays centred, with a menu button left and theme right; the menu opens as a full-screen cream overlay.

Use the school logo (green ring, red centre, black gear, gold ribbon, motto `ILMU TONGGAK JAYA`). If you cannot load it, draw a simplified circular mark in the same colours.

### Spider easter egg

As the user scrolls out of the hero, an SVG spider descends on a `1px` silk thread from above the viewport, hangs at about 40% height, and climbs back. Its abdomen is a working analog clock. Eight legs do a small crawl cycle. Pure SVG + JS, no raster asset. Replay by clicking the hero clock. With `prefers-reduced-motion`, hide it and show a static spider illustration in the footer instead.

## Copy rules

- Bahasa Melayu. Sentence case for serif copy, UPPERCASE for condensed shout lines.
- No exclamation marks. No "Selamat datang ke laman web rasmi".
- Numbers always carry a unit and a period.
- Buttons are verbs: `Buka portal`, `Lihat dashboard`, `Daftar sekarang`, `Hubungi sekolah`.
- Do not invent achievements, statistics, staff names or URLs.

## Deliverable

- A working React + TypeScript + Tailwind project.
- All sections above, in order, responsive at `1440×900`, `1280×800` and `390×844`.
- No console errors. No horizontal scroll.
- Keep the code readable and componentised: `Hero`, `Marquee`, `PortalGrid`, `About`, `Achievements`, `StatsBand`, `TeamLanyard`, `Footer`, `Navbar`, `LoadingGate`.
- Leave `// TODO` comments where real data, real video or real links must be supplied.

Do not add extra pages. Do not add a login page. This draft is the landing page only.
