# Design

The site is an **evidence dossier**, not a project gallery. It should read like a
well-set technical report: warm paper, one accent, hairline rules, and numbers
that line up.

The visual system is adapted from OpenDesign's `kami` print system
(`~/open-design/design-systems/kami/`), with ZearnAI's teal replacing ink-blue so
the portfolio and the flagship product read as one body of work.

## 1. Principles

1. Serif carries hierarchy; the sans face carries reading; mono carries metadata.
2. One accent colour, used on no more than 5% of any screen.
3. Rules, not cards. If two pieces of content need a container, use a hairline.
4. Numbers are tabular. Columns of metrics must not shimmer.
5. Motion is 12 pixels and 600 milliseconds, or nothing.
6. Every page has one job and one primary action.

## 2. Tokens

Defined once in `src/styles/tokens.css`.

| Token | Value | Use |
|---|---|---|
| `--bg` | `#F5F1E8` | Page canvas (parchment) |
| `--surface` | `#FAF9F5` | Lifted blocks, chips |
| `--surface-warm` | `#E8E6DC` | Secondary interactive surfaces |
| `--fg` | `#141413` | Headings, primary text |
| `--fg-2` | `#3D3D3A` | Body text |
| `--muted` | `#6B6A64` | Secondary text |
| `--meta` | `#726C60` | Metadata, labels (4.6:1 on parchment) |
| `--border` | `#DED8C9` | Hairlines |
| `--border-soft` | `#EBE6DA` | Table rows |
| `--accent` | `#0E5C57` | Links, one CTA, decision rules |
| `--accent-hover` | `#0B4A46` | Hover state |

Never pure black. Never pure white. No gradients. No glass. No shadow above
`0 1px 2px rgba(20,20,19,.05)`.

## 3. Typography

Fonts currently fall back to system stacks. Self-hosted variable fonts
(Newsreader, Geist, JetBrains Mono) are deferred until a reliable download is
possible; see `docs/decisions/0001-zero-dependency-build.md`. The hierarchy and
metrics below stay the same, so swapping the families later is a one-line change.

| Role | Family | Size | Weight | Line height | Tracking |
|---|---|---|---|---|---|
| Display / H1 | Georgia / system serif | `clamp(2.75rem, 6.5vw, 5.5rem)` | 400 | 1.04 | -0.025em |
| H2 | Georgia / system serif | `clamp(1.75rem, 3vw, 2.5rem)` | 400 | 1.12 | -0.02em |
| H3 | Georgia / system serif | 1.5rem | 400 | 1.2 | -0.01em |
| Lede | system sans | 1.1875rem | 400 | 1.55 | 0 |
| Body | system sans | 1.0625rem | 400 | 1.65 | 0 |
| Label | system mono | 0.6875rem | 500 | 1.4 | 0.16em, uppercase |
| Metric | Georgia / system serif | 2.25rem | 400 | 1 | tabular-nums |

Measure: 68 characters for prose, 72 for wide blocks. Display never bolder than
500. No italic except one emphasis in the hero.

## 4. Layout

- 12-column grid, `max-width: 1200px`, 32px gutters, 20px on phones.
- Section rhythm: 64px desktop / 48px phone, separated by a 1px rule.
- Hero is top-biased, never vertically centred.
- Proof strip: four columns, hairline separators, collapses to two on tablet.
- Work rows: `48px | fluid | 132px`, collapsing to two columns on phones.

Breakpoints: 900px and 640px.

## 5. Components

| Component | File | Contract |
|---|---|---|
| Shell | `src/layouts/Base.astro` | Landmarks, skip link, SEO, JSON-LD, nav, footer |
| Case row | `src/components/CaseRow.astro` | Index, title, claim, metric, stack, year |
| Decision block | inline in `work/[slug].astro` | 2px accent rule, label, title, body, cost |
| Metric table | `.metrics-table` | Hairline rows, tabular numerals, right-aligned values |
| Figure | `.figure` | 1px border, mono caption |
| Callout | `.callout` | Hairline top and bottom only; used for limits |
| Kicker | `.kicker` | Mono, uppercase, 0.16em tracking |
| Tag | `.tag` | 1px border, no radius above 2px |

## 6. Page blueprints

### Home

```
nav
  AVAILABLE FOR REMOTE ROLES            (mono chip)
  Neumbi Kemgang Zeusse                 (serif, 2 lines)
  one-sentence positioning              (52ch)
  currently: ZearnAI
  [case study] [all work]
  ─────────────────────────────────────
  172 ms │ 460 tests │ 9 CI jobs │ 92.9%
  ─────────────────────────────────────
  Selected work                    01—04
  01 ZearnAI        [metric]        →
  ...
  How I work        three rules
  Currently         contact links
footer
```

Above the fold at 1440×900: name, positioning, availability, one CTA.

### Work index

Four editorial rows plus four supporting projects. No cards.

### Case study

```
kicker · H1 · claim · summary
meta grid: role / timeframe / status / stack
──────────────────────────────────────
Context
Constraints
Architecture        + figure
Decisions           3 × decision block
Evidence            metric table + figure
What does not work  callout
Links
next case study →
```

### About

Portrait-free narrative, dated timeline, `#impact` section, facts table, contact.

### For clients

Three services as rows, four process steps, one anonymised engagement, contact.

## 7. Motion

```css
--ease: cubic-bezier(0.16, 1, 0.3, 1);
/* hover: 200ms, transform or colour only */
/* link underline: colour shift, no movement */
```

There is **no scroll-triggered entrance animation**. Content is visible by
default; motion is never a dependency for reading the page. This is deliberate:
it protects LCP, it survives a JavaScript failure, and it respects
`prefers-reduced-motion` without a special path.

No parallax, no counters, no carousels, no scroll-jacking.

## 8. Accessibility

- Body contrast target ≥ 4.5:1. `--muted` (#6B6A64) is 4.8:1 on parchment and `--meta` (#726C60) is 4.6:1. Do not lighten either.
- Focus ring: `2px solid var(--accent)` with 2px offset, never removed.
- One `h1` per page; no heading level skipped.
- Skip link is the first focusable element.
- Images have descriptive alt text; decorative elements are hidden from AT.
- Colour is never the only carrier of meaning.

## 9. Performance budget

| Budget | Limit |
|---|---|
| First-load JS | ≤ 30 KB gzip |
| CSS | ≤ 18 KB gzip |
| Largest image | ≤ 180 KB |
| Fonts | 3 families, woff2, subset, `font-display: swap` |
| LCP | < 1.5 s on 4G |
| CLS | < 0.02 |
| Lighthouse perf / a11y | ≥ 98 / ≥ 98 |

## 10. Pre-flight

- [ ] Serif display, grotesque body, mono metadata
- [ ] Canvas is parchment, foreground is warm near-black
- [ ] All dividers are 1px
- [ ] Accent covers ≤ 5% of the screen
- [ ] At least one asymmetric layout
- [ ] Section padding ≥ 64px
- [ ] No gradient, glass, emoji, or shadow beyond 1px
- [ ] Metrics use tabular numerals
- [ ] 1440 / 768 / 390 screenshots captured
- [ ] `npm run verify:a11y` clean
- [ ] Reduced motion respected
