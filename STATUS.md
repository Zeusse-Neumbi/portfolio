# STATUS

**Project:** zeusse-neumbi.me portfolio
**Phase:** Design v2 shipped; portrait pending
**Last updated:** 2026-12-02

## Done

- Zero-dependency static builder (`scripts/build.mjs`, ~50 ms, no install)
- **Design v2 — The Living Document**
  - asymmetric hero: portrait frame, overlapping evidence card, 8° pointer tilt
  - H1 word-by-word reveal (transform only, LCP-safe)
  - exact-metric ledger, sticky case-study rail, pull quotes
  - four inline SVG architecture diagrams that draw once on entry
  - work page preview rail (hover/focus crossfade)
  - interactive citation widget with `aria-live`
  - page transitions, reduced-motion paths, content visible without JS
- Verification: numerals, links, case-study structure, static a11y, SEO
- SEO: unique metadata, canonical, OG image, JSON-LD (Person, WebSite,
  CollectionPage, CreativeWork, BreadcrumbList, ProfilePage), sitemap, robots,
  `llms.txt`
- One-page CV PDF, EN
- CI workflow and Cloudflare deploy configuration (Actions currently blocked by
  account billing; Cloudflare can build without it)

## Verified

```
build: 9 pages → dist/
verify-numbers: OK — all numerals traced to data.
verify-links: OK — 21 unique internal targets resolve.
verify-claims: OK — 4 case studies, structured and honest.
verify-a11y: OK — landmarks, lang, single h1, alt text, unique ids.
verify-seo: OK — unique metadata, valid JSON-LD, sitemap complete.
```

Lighthouse (mobile preset, local build):

| Page | Perf | A11y | BP | SEO | LCP | TBT |
|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 0.9 s | 0 ms |
| `/work/` | 100 | 100 | 100 | 100 | 1.2 s | 0 ms |
| `/work/zearn-ai/` | 100 | 100 | 100 | 100 | 0.8 s | 0 ms |
| `/about/` | 100 | 100 | 100 | 100 | 0.9 s | 0 ms |

Evidence: `docs/gates/G6/`.

## Pending

- **H-06 portrait** — replace `public/images/portrait-placeholder.svg` with a
  4:5 photograph under 120 KB, update alt text, then sign G6.
- Git history note: the repository is public; the domain is still deferred.
- GitHub Actions billing block (account-level) before CI can run.
- French pages, writing section, CV FR, citation-trace Space.
- Public Preps documentation link repair (S0-01, needs H-09).

## Next

1. Install the portrait and run the G6 before/after review.
2. Deploy to a Cloudflare Pages staging URL.
3. Seed the remaining plan sprints and start S1 content tasks.
4. Fix the Preps docs links, then link the case study to them.
