# G6 evidence — Design v2 + SEO

**Date:** 2026-12-02
**Status:** Evidence complete; gate open pending the portrait (H-06).

## Lighthouse (mobile preset, local build)

| Page | Perf | A11y | BP | SEO | LCP | TBT |
|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 0.9 s | 0 ms |
| `/work/` | 100 | 100 | 100 | 100 | 1.2 s | 0 ms |
| `/work/zearn-ai/` | 100 | 100 | 100 | 100 | 0.8 s | 0 ms |
| `/about/` | 100 | 100 | 100 | 100 | 0.9 s | 0 ms |

Full summary: `lighthouse.json`.

## Verification

```
verify-numbers: OK — all numerals traced to data.
verify-links: OK — 21 unique internal targets resolve.
verify-claims: OK — 4 case studies, structured and honest.
verify-a11y: OK — landmarks, lang, single h1, alt text, unique ids.
verify-seo: OK — unique metadata, valid JSON-LD, sitemap complete.
```

## What changed

- Asymmetric hero: 4:5 portrait frame, overlapping evidence card, 8° tilt.
- H1 word reveal is **transform-only**; no opacity, clip-path, or typewriter on
  the headline. This protected LCP (100 → 95 when opacity was used).
- Reveals are transform-only. Opacity fades were dropping text contrast during
  the transition and failing axe.
- Evidence numbers are static. A count-up briefly showed 292 instead of 460,
  which contradicts the site's thesis.
- Four inline SVG architecture diagrams, drawn once on entry.
- Sticky case rail, one pull quote per study, work preview rail.
- Citation widget with `aria-live`, keyboard operable, no runtime fetch.
- Critical CSS inlined; preview server gzips. LCP fell from 1.6 s to 0.9 s.
- The portrait placeholder's SVG dot pattern was removed: it painted thousands
  of circles and produced 648 ms of style/layout.

## Pending to sign

- [ ] H-06 — replace the placeholder with a 4:5 photograph under 120 KB,
      update alt text, capture the before/after at 1440/768/390.
- [ ] Comment `GATE G6 SIGNED <date> <initials>`.

## Screens

`home-1440.png`, `home-768.png`, `home-390.png`,
`case-1440.png`, `case-768.png`, `case-390.png`.
