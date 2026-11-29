# STATUS

**Project:** zeusse-neumbi.me portfolio
**Phase:** Site foundation — buildable and verified
**Last updated:** 2026-11-29

## Done

- Zero-dependency static builder (`scripts/build.mjs`, ~50 ms, no install)
- Print/editorial design tokens and global styles
- Layout with SEO, Open Graph, Person JSON-LD, skip link
- Pages: home, work index, four case studies, about, for-clients, 404
- Data layer: identity, metrics, case studies, supporting projects
- Verification: numerals, internal links, case-study structure, static a11y
- `robots.txt`, `llms.txt`, sitemap, favicon, Open Graph image
- Pre-optimised case-study images (WebP, 43–107 KB)

## Verified

```
build: 10 pages → dist/
verify-numbers: OK — all numerals traced to data.
verify-links: OK — 16 unique internal targets resolve.
verify-claims: OK — 4 case studies, structured and honest.
verify-a11y: OK — landmarks, lang, single h1, alt text, unique ids.
```

Lighthouse (local build, mobile preset) on `/`, `/work/`, `/work/zearn-ai/`,
`/about/`: **100 performance, 100 accessibility, 100 best practices, 100 SEO**.
LCP 1.1 s, CLS 0, TBT 0 ms. Evidence in `docs/gates/G1/`.

Visual checks at 1440, 768, and 390 for home and case study, plus 1440/390 for
work, about, clients.

## Blocked

- **GitHub Actions does not run.** The account has a billing failure / spending
  limit block. The workflow files are valid; they will run once billing is
  resolved. Cloudflare Pages can build from the repo without Actions, so this
  does not block deployment.

## Not done yet

- Custom domain and DNS — **deferred by choice** (H-16 in the plan)
- External fonts — deferred; system stacks in use (ADR 0001)
- Writing section and articles
- Citation-trace demo (Hugging Face Static Space)
- Lighthouse run on a real host (Chrome available locally, CLI not installed)
- CV PDFs
- GitHub repository, issues, and project board (done: `Zeusse-Neumbi/portfolio`, project #7)

## Next

1. Create the public GitHub repository and push this commit.
2. Seed the 45 tasks as issues and the project board (plan S0-08).
3. Add `/writing` when the first article is ready.
4. Deploy to a staging URL; attach `zeusse-neumbi.me` only when ready.
