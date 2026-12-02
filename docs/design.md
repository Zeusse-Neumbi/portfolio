# Design — The Living Document

A printed technical dossier that behaves like software. The page is paper, but
the paper can compose, draw, connect and respond.

The site is **not** a motion demo. It is an evidence surface with one cinematic
moment per page. The constraint that governs every decision: a recruiter must be
able to read it on a mid-range phone, and a crawler must see every word.

Sources of authority, all local:

- OpenDesign's **kami** design system — parchment, serif, hairline structure.
- OpenDesign's **animate** and **emilkowalski-motion** skills, copied into
  `.opencode/skills/` — motion rules.
- `docs/design/craft/animation-discipline.md` — durations, reduced motion, gates.
- `docs/design/craft/typography-hierarchy-editorial.md` — scale, whitespace,
  pull quotes, asymmetric rhythm.
- `docs/design/craft/anti-ai-slop.md` — banned patterns.

---

## 1. Principles

1. **One idea, made visible:** a claim and its evidence, joined by a thin teal
   rule. It appears in the hero, the diagrams, the preview rail and the citation
   widget.
2. **Editorial composition, not SaaS stacking.** Asymmetric grid, dramatic scale
   jumps, one pull quote per case study, alternating density.
3. **Motion is progressive.** Content is visible by default. JavaScript only
   arms a reveal it can finish, with a 2.2 s failsafe.
4. **Numbers are evidence, not decoration.** No count-up animation. A metric is
   either exact or absent.
5. **The portrait is printed, not pasted.** 4:5 frame, warm treatment, caption,
   overlapped by the evidence card.

---

## 2. Tokens

`src/styles/tokens.css`.

| Token | Value | Role |
|---|---|---|
| `--bg` | `#F5F1E8` | parchment canvas |
| `--surface` | `#FAF9F5` | cards, panels |
| `--surface-warm` | `#E8E6DC` | portrait frame, secondary surfaces |
| `--fg` | `#141413` | headings |
| `--fg-2` | `#3D3D3A` | body |
| `--muted` | `#6B6A64` | secondary text (4.8:1) |
| `--meta` | `#726C60` | metadata (4.6:1) |
| `--border` | `#DED8C9` | hairlines |
| `--accent` | `#0E5C57` | links, rules, one CTA |
| `--paper` | `0 18px 44px -28px rgba(20,20,19,.32)` | the only card shadow |

Motion tokens:

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
--dur-press: 120ms;
--dur-hover: 180ms;
--dur-state: 220ms;
--dur-enter: 500ms;
--rise: 12px;
--stagger: 60ms;
```

Never pure black or white. No gradients, glass, neon or looping decoration.

---

## 3. Typography

System stacks until the portrait and font budget are finalised. Hierarchy is
carried by scale and space, not weight.

| Role | Size | Weight | Line height | Tracking |
|---|---|---|---|---|
| Display / H1 | `clamp(2.9rem, 6.6vw, 5.9rem)` | 400 | 1.02 | -0.03em |
| H2 | `clamp(1.8rem, 3.1vw, 2.7rem)` | 400 | 1.10 | -0.025em |
| Pull quote | `clamp(1.6rem, 3vw, 2.25rem)` | 400 italic | 1.18 | -0.02em |
| Lede | 1.1875rem | 400 | 1.55 | 0 |
| Body | 1.0625rem | 400 | 1.65 | 0 |
| Label / meta | 0.6875rem mono | 500 | 1.4 | 0.16em uppercase |
| Metric | 2.35rem serif | 400 | 1.0 | tabular |

Body measure 68ch. Display never bolder than 500.

---

## 4. Composition

- 12-column grid, 1200px, 32px gutters.
- Hero: `7fr / 5fr`. Copy left, portrait + evidence card right.
- Case study: `170px / fluid` with a sticky section rail.
- Work: `7fr / 5fr` with a sticky preview rail.
- About: `4fr / 8fr` portrait and narrative.
- Section rhythm alternates: 64px / 96px, dense then spacious.
- Rules, not cards. Cards exist only for the evidence object and the citation
  widget.

### Hero

```
eyebrow
H1 (3 lines, words rise in)
role line
lede
actions
                    portrait 4:5
                    evidence card overlapping bottom-left
ledger of 4 exact metrics
```

The H1 animates `transform` only. It never starts at `opacity: 0`, because that
delays LCP and hides the most important words.

### Case study

Header → full-bleed SVG diagram → six numbered sections → one pull quote →
limits callout → next case. The diagram is inline SVG, drawn once on entry.

### Work

Rows left, preview right. Hover or focus a row to crossfade the preview. On
mobile, each row carries a 16:9 thumbnail and the preview rail is hidden.

---

## 5. Motion

| Moment | Spec | Purpose |
|---|---|---|
| H1 words | transform 520 ms, 70 ms stagger | entry, no LCP cost |
| Scroll reveal | 12 px + fade, 500 ms, 60 ms stagger | reading order |
| Evidence card tilt | ≤ 8°, 220 ms, pointer only | feedback |
| Work preview | 220 ms crossfade + 8 px | comparison |
| Diagram draw | 1.2 s dashoffset, once | explain the system |
| Case rail | active marker, 180 ms | orientation |
| Button press | scale 0.98, 120 ms | feedback |
| Page transition | View Transition, 250 ms | navigation |

Rules:

- Only `transform` and `opacity`. Never layout properties.
- Hover motion gated by `(hover: hover) and (pointer: fine)`.
- Reduced motion strips axis motion, keeps opacity and colour.
- No counters, no parallax, no custom cursor, no infinite loops except the
  availability pulse (which respects reduced motion).
- The failsafe reveals all content after 2.2 s if the observer stalls.

---

## 6. Performance and SEO as design constraints

- First-load JS ≤ 20 KB gzip. Current: one inline script, no framework.
- No text in canvas or SVG-only labels; every headline and paragraph is DOM text.
- Every page: one H1, unique title and description, canonical, OG image, JSON-LD.
- The portrait is `fetchpriority="high"` once it is a photograph; the current
  placeholder is a 1.4 KB SVG.
- Lighthouse target: 100 / 100 / 100 / 100 on `/`, `/work/`, one case study,
  `/about/`.

Verified 2026-12-02:

| Page | Perf | A11y | BP | SEO | LCP |
|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 0.9 s |
| `/work/` | 100 | 100 | 100 | 100 | 1.2 s |
| `/work/zearn-ai/` | 100 | 100 | 100 | 100 | 0.8 s |
| `/about/` | 100 | 100 | 100 | 100 | 0.9 s |

TBT is 0 ms on all four routes after making reveals transform-only and removing
the SVG dot pattern from the portrait placeholder.

---

## 7. Pre-flight

- [ ] Serif display, grotesque body, mono metadata
- [ ] Parchment canvas, warm near-black text, neither pure
- [ ] Accent ≤ 5% of any screen
- [ ] One pull quote per case study, maximum
- [ ] Section rhythm alternates
- [ ] H1 never starts hidden
- [ ] Every motion has a reduced-motion path
- [ ] No counter animation on evidence numbers
- [ ] `npm run verify` passes (numbers, links, claims, a11y, SEO)
- [ ] Lighthouse 100/100/100/100 on the four audited routes
