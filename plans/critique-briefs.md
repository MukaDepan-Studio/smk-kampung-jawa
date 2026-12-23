# Final Critique — Briefs

**When:** after Wave 2 + Wave 3 are merged and the build is green.
**Model:** `opencode/deepseek-v4.1-flash-free#max` (free, max reasoning).
**Mode:** read-only. Critics **do not edit code**. They return findings; the orchestrator writes the plan.

---

## Evidence every critic must use

1. `scripts/audit.mjs` output — computed font families, sizes, contrast ratios, small text, missing alt, unlabelled controls, overflow.
2. The screenshots in `.shots/` (landing desktop/mobile/dark, dashboard, datafilter, spdk, admin).
3. The code in `src/` and the rules in `plans/design-system.md`.

No finding without evidence. "Looks nice" and "feels off" are not findings.

---

## Critic 1 — School product fit

**Question:** Is this good for a Malaysian secondary school?

Judge:
- Does it serve the four real audiences: parent, student, teacher, admin?
- Is the tone right for a school (trust, calm, not startup-y)?
- Are the four jobs (landing, dashboard, datafilter, SPDK) discoverable in one navigation?
- Does the landing answer: what school is this, what does it offer, how do I contact it?
- Is anything embarrassing to show a Pengetua or PPD officer?
- What is missing that a school actually needs (calendar, announcements, PIBG, contact, privacy)?

Output: 5 strengths, 8 problems ranked by severity, 5 concrete fixes.

---

## Critic 2 — Typography and scale

**Question:** Are the fonts and sizes right?

Judge:
- The three-family system (Barlow Condensed / Fraunces / Inter): does each earn its place?
- Display sizes at 1440 and 390: too big, too small, or right?
- Body copy: 16px/1.6, 19px editorial. Readable for a 55-year-old teacher?
- Micro-labels: anything below 12px that a user must read.
- Line length, line height, tracking on condensed caps.
- BM diacritics and long words: any clipping or awkward wrapping?
- Does the mixed-size headline trick work on mobile, or does it break?

Use the audit JSON for actual px values. Output: a size table with recommended changes, and the 5 worst offenders.

---

## Critic 3 — Data legibility

**Question:** When reading data, is it clear?

Judge:
- Dashboard KPI numbers: bold black, large enough, unit attached?
- Chart labels: axis, data values, legends — black for data, muted for chrome?
- Tables (admin, SPDK, datafilter): alignment, tabular numerals, row density, truncation.
- Does a teacher understand a number without reading the paragraph?
- Are percentages, counts and periods always labelled?
- Is `Data demo` impossible to miss?
- On mobile, do tables become readable cards or a cramped scroll?

Output: a table of data surfaces with pass/fail and the exact fix.

---

## Critic 4 — Colour and surface

**Question:** Is the colour smooth, and does it hold together?

Judge:
- The cream / green / gold / red system: is it coherent or muddy?
- Is gold used as an accent or overused?
- Is red confined to the logo and destructive actions?
- Contrast: audit failures, especially muted text on cream.
- Dark mode: does it feel designed, or just inverted?
- Are shadows, borders and radii consistent?
- Does the hero scrim let the school photograph breathe?

Output: 5 colour problems, a token-level fix for each, and a verdict on "smooth".

---

## Critic 5 — Accessibility, motion and trust

**Question:** Can everyone use it, and does it feel trustworthy?

Judge:
- Keyboard: every control reachable, focus visible, no traps.
- Reduced motion: does the page still work with animation off?
- Screen readers: heading order, labels, alt text, `aria-live`.
- Contrast failures from the audit.
- Loading gate: does it ever block or fake progress?
- The spider: delightful or distracting? Does it hurt reduced-motion users?
- Privacy claims: are they true and visible?
- Does the admin demo label itself honestly?

Output: blockers, should-fix, nice-to-have, with evidence.

---

## Report format (every critic)

```md
# <lens>

## Verdict
One paragraph. Is it good enough for a school? Score /10.

## Strengths
- ...

## Problems (ranked)
| # | Severity | Finding | Evidence | Fix |
|---|---|---|---|---|

## The five fixes that matter most
1. ...

## What I would not change
- ...
```

The orchestrator merges the five into `plans/critique-report.md` with a single ranked backlog, and does not implement anything until the user reads it.
