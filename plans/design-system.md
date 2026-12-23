# SMKKJ Design System

**Derived from:** the school logo + the Delta Cafés reference (`P - deltacafes-clone`).
**Rule:** this file is the contract. If a value is not here, it does not go in the UI.

---

## 1. The idea in one line

**A heritage institution that behaves like a design magazine.** Warm paper, deep green ink, one gold accent, oversized condensed type colliding with a high-contrast serif. Slow, heavy motion. Nothing bounces.

**Not:** techy, glassy, gradient-heavy, purple, "AI startup", three centred feature cards.

---

## 2. Brand DNA from the logo

| Colour | Hex | Role |
|---|---|---|
| School green | `#366927` | Primary brand, dark canvas, key surfaces |
| Deep green | `#24471A` | Hover, borders on green, dark-mode depth |
| School gold | `#F8B90A` | **One accent.** Rules, active states, CTA, highlights |
| School red | `#BD1B19` | **Logo only** + destructive actions. Never decorative |
| Ink | `#1A1510` | Body text on cream |
| Cream | `#FBF4EC` | Default canvas |

The Delta discipline we keep: **saturated colour is reserved for the logo and one CTA.** Everything else is paper, ink, green and gold. This single rule is what stops the site looking like a template.

---

## 3. Tokens

```css
@layer tokens {
  :root {
    /* brand */
    --brand: #366927;
    --brand-deep: #24471A;
    --brand-soft: #E8EFE2;
    --gold: #F8B90A;
    --gold-soft: #FDF0C9;
    --red: #BD1B19;

    /* light surfaces */
    --canvas: #FBF4EC;
    --canvas-warm: #F6E9DA;
    --surface: #FFFDFA;
    --ink: #1A1510;
    --ink-soft: #4A4038;
    --muted: #8A7B6C;
    --line: #E4D6C6;
    --line-strong: #CDB9A4;

    /* dark surfaces */
    --canvas-dark: #12180F;
    --surface-dark: #1B2416;
    --ink-dark: #F7EEE2;
    --muted-dark: #A79B8A;
    --line-dark: #33402B;

    /* type */
    --font-display: "Fraunces", "Iowan Old Style", Georgia, serif;
    --font-condensed: "Barlow Condensed", "Arial Narrow", Impact, sans-serif;
    --font-ui: "Inter", system-ui, -apple-system, sans-serif;
    --font-mono: "IBM Plex Mono", ui-monospace, monospace;

    /* shape */
    --r-pill: 999px;
    --r-media: 4px;
    --r-card: 4px;
    --r-input: 6px;

    /* spacing (8px base) */
    --s-1: 8px;  --s-2: 16px; --s-3: 24px; --s-4: 32px;
    --s-5: 48px; --s-6: 64px; --s-7: 96px; --s-8: 128px;
    --gutter: clamp(20px, 2.7vw, 40px);
    --section-y: clamp(96px, 12vh, 160px);
    --max-w: 1440px;

    /* motion */
    --ease: cubic-bezier(.19, 1, .22, 1);          /* primary */
    --ease-out: cubic-bezier(.215, .61, .355, 1);
    --ease-in: cubic-bezier(.55, .085, .68, .53);
    --ease-inout: cubic-bezier(.77, 0, .175, 1);
    --t-fast: .25s;
    --t-mid: .5s;
    --t-slow: 1s;

    /* elevation: lifted paper only */
    --shadow-1: 0 1px 0 rgba(26,21,16,.04), 0 8px 24px -12px rgba(26,21,16,.18);
    --shadow-2: 0 2px 0 rgba(26,21,16,.04), 0 24px 60px -24px rgba(26,21,16,.28);

    /* chart tones — used by the lanyard component */
    --color-chart-1: #366927;
    --color-chart-2: #F8B90A;
    --color-chart-3: #BD1B19;
    --color-chart-4: #2E6E6B;
    --color-chart-5: #A9713F;
  }
}
```

Dark mode flips the surface tokens only. Brand, gold and red never change.

---

## 4. Type

Three families, three jobs. Self-hosted woff2, subset to Latin + `·`, preload only Fraunces 300 and Barlow Condensed 700.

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
| Data | Inter 500 | `tabular-nums`, `font-variant-numeric: tabular-nums` |

**The Delta trick we keep:** mixed-size headlines. A big condensed line interrupted by a small serif word.

```html
<h1 class="display-condensed">
  ILMU <em class="display-serif">tonggak</em> JAYA
</h1>
```

`em` = Fraunces 300, `0.46em`, italic optional, no underline.

---

## 5. Layout

- Max content width `1440px`; gutters `clamp(20px, 2.7vw, 40px)`.
- 12-column grid on desktop, 6 on tablet, 4 on mobile.
- Section padding `--section-y` top and bottom. No section touches another without either 96 px of air or a hairline rule.
- Hairline rules are `1px solid var(--line)`. They do the structural work that shadows would do in a lesser design.
- Media corners `4px`. Cards `4px`. Pills `999px`. Nothing else.

---

## 6. Components

### 6.1 Belt navbar

```text
┌───────────────────────────────────────────────────────────┐
│  Tentang   Pencapaian   Organisasi  ( LOGO )  Dashboard … │
└───────────────────────────────────────────────────────────┘
```

- Pill: `1080px` max, `64px` tall, `background: color-mix(in oklab, var(--canvas) 82%, transparent)`, `backdrop-filter: blur(18px) saturate(1.1)`, `1px` border, `--shadow-1`.
- Medallion: `72px` circle, centred, `top: -4px` so it overlaps both edges, cream ring `4px`, logo inside, subtle shadow. It is the only element allowed to break the pill.
- Links: Barlow Condensed 600, `12px`, `.14em`, uppercase. Inactive `--muted`, active `--ink`, hover gold rule.
- Active indicator: motion-trail pill (from `C - motion navbar slider`), not an underline.
- Right cluster: theme switch (sun/moon, 40 px), profile button (circle, 36 px, gold ring on hover).
- Scroll state: height `56px`, stronger blur, `--shadow-2`.
- Mobile: medallion stays centred; left `☰`, right theme. Overlay menu is full-screen cream, links at `clamp(40px, 12vw, 72px)` condensed, staggered 40 ms.

### 6.2 Buttons

| Variant | Use | Style |
|---|---|---|
| `btn-gold` | Primary CTA | Gold fill, ink text, pill, label + 28 px arrow circle |
| `btn-outline` | Secondary | 1 px ink border, transparent, pill |
| `btn-ghost` | Tertiary | Text + arrow, no border |
| `btn-dark` | On cream sections | Deep green fill, cream text |

Hover: `translateY(-2px)`, arrow circle `scale(1.08)`, `--t-fast` `--ease-in`. Active: `translateY(0) scale(.99)`. Focus: `outline: 2px solid var(--gold); outline-offset: 3px`.

### 6.3 Portal card

- `4px` radius, `--surface`, `1px` border, no shadow at rest.
- `aspect-ratio: 4/3` media, `object-fit: cover`, `filter: saturate(.92)`.
- Bottom-left: index `01`, title Fraunces 24, one-line Inter 14 muted.
- Bottom-right: `32px` circle with `↗`.
- Hover: card `translateY(-2px)`, image `scale(1.04)`, gold rule draws left→right in `--t-mid`, arrow circle fills gold.
- Whole card is the anchor. No nested links.

### 6.4 Marquee

- Two rows, opposite directions, `70s` and `78s` linear, seamless 2× duplication.
- Barlow Condensed 700, `clamp(28px, 4vw, 56px)`, uppercase, `--ink`, gold `·` separators.
- Pauses on hover and on `prefers-reduced-motion`.
- `aria-hidden="true"`; the same sentence exists once in the DOM as visually hidden text.

### 6.5 Chart kit (hand-built SVG)

`LineChart`, `BarChart`, `Donut`, `Sparkline`. No library.

- Stroke `2px`, `stroke-linecap: round`.
- Grid lines `1px dashed var(--line)`, no chart borders.
- Gold for the current period, green for history, muted for projection (dashed).
- Draw-on animation: `stroke-dashoffset` over `1.2s --ease`, once, on enter.
- Always paired with a `<table class="sr-only">` and a visible "Muat turun CSV".

### 6.6 Lanyard rail

The provided `team-lanyard-rail.tsx` component. Requires:

```
src/components/ui/team-lanyard-rail.tsx
src/lib/utils.ts                 (shadcn cn helper)
components.json                  (shadcn config)
```

And the `--color-chart-1..5` tokens above. Map tones: Pengetua `1` (green), PK `2` (gold), GKMP `3` (red), unit heads `4` (teal), support `5` (clay). Do **not** publish names without consent — use role-only cards until forms are returned.

### 6.7 Footer

- Sticky pre-footer band (`position: sticky; top: 0`) revealing as the page ends.
- 120 px wordmark `SMKKJ` in Barlow Condensed, `--ink` at 8% with a 1 px outline.
- 3 columns: `Sekolah` (about, org, achievements), `Akses` (dashboard, datafilter, spdk), `Hubungi` (address, phone, email, map).
- Bottom row: © 2027 SMKKJ · `Dasar Privasi` · `Aksesibiliti` · `Masuk admin`.
- The admin login button is here and in the navbar profile icon. Nowhere else.

---

## 7. Motion

Everything sits on **Lenis** at `lerp: 0.1`, `smoothWheel: true`. That is the "cheesy smooth" feel you described — it is not GSAP doing the scrolling, it is Lenis; GSAP drives what happens on scroll.

```ts
const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false });
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
lenis.on("scroll", ScrollTrigger.update);
```

| Element | Motion | Value |
|---|---|---|
| Hero slide | Crossfade | `1.1s`, 8 s hold |
| Hero media | Ken Burns | `scale 1.03 → 1`, 8 s linear |
| Marquee | Linear loop | 70 s / 78 s |
| Section reveal | Rise + fade | `28px`, `.9s`, `--ease` |
| Image parallax | `yPercent` | ±6, scrub |
| Sticky label | Pin | 1 viewport |
| Card hover | Lift | `-2px`, `.25s` |
| Arrow | Scale | `1.08`, `.25s` |
| Theme change | Colour only | `.5s`, no layout animation |
| Loading exit | Curtain | `.9s`, `--ease-inout` |
| Spider | Scroll-scrubbed | thread 0→360 px, crawl 8 fps |

**Forbidden:** spring/bounce easing, `ease-in-out` on layout, anything over `1.2s` except marquees, parallax on text, scroll-jacking that traps input.

**Reduced motion:** Lenis off (`lerp: 1`), ScrollTrigger pins replaced with static stacks, marquee static, spider hidden, hero crossfade becomes an instant swap with a 200 ms fade.

---

## 8. Section recipes

### 8.1 Editorial split (About)

```text
┌──────────────────┬──────────────────────────────┐
│ 01 / PROFIL      │  A serif sentence that        │
│ (sticky label)   │  carries the section.         │
│                  │                               │
│                  │  Body copy, 2 columns max.    │
│                  │  ┌────────┐  ┌────────┐       │
│                  │  │ image  │  │ image  │       │
│                  │  └────────┘  └────────┘       │
└──────────────────┴──────────────────────────────┘
```

Label column `1fr`, content `2.2fr`, gap `--s-6`, hairline between.

### 8.2 Achievement ledger

Not cards. A **table-like ledger** with year, title, level, and a gold marker. Each category is a separate block with a sticky category label. Rows reveal with a 40 ms stagger. Hovering a row reveals a thumbnail in the margin.

This is the anti-card move: achievements are records, not marketing tiles.

### 8.3 Stats band

Deep green full-bleed, cream text, four numbers in Barlow Condensed `clamp(48px, 7vw, 96px)`, labels in gold. Count-up on enter, once. A hairline separates each. Source and year in 12 px muted.

---

## 9. Copy rules

- BM first. Sentence case for serif copy, UPPERCASE for condensed shout lines.
- No exclamation marks. No "Selamat Datang ke laman web rasmi" as a headline.
- Numbers always carry a unit and a period: `2,137 murid · 2009`.
- Never write "kami komited untuk..." — say what the school does.
- Buttons are verbs: `Buka portal`, `Lihat dashboard`, `Daftar sekarang`, `Muat turun`.
- Error copy explains the fix, not the failure.

---

## 10. Anti-patterns

- Purple/blue gradients, glass cards, neon, glow.
- Uniform rounded cards with heavy shadows.
- Centred marketing hero with three feature cards.
- Inter as the only voice.
- Emoji as icons.
- More than one accent colour per screen.
- Animating `width`, `height`, `top`, `left`.
- A loading screen that fakes progress.
- A login page with marketing copy.
- Autoplaying video with sound.
- Charts with 3D, gradients or more than 6 colours.

---

## 11. Quality gate

Before any section is accepted:

- [ ] Screenshot at 1440×900, 1280×800, 390×844.
- [ ] No horizontal scroll at any width.
- [ ] Contrast passes AA.
- [ ] Keyboard reaches every control; focus is visible.
- [ ] Reduced motion leaves the content intact.
- [ ] No layout shift when images load.
- [ ] No console errors.
- [ ] Copy has no unverified claim.
