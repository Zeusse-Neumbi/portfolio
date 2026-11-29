# 0001 — Zero-dependency static build

**Date:** 2026-11-29
**Status:** Accepted

## Context

The site is a portfolio with eight static routes, four data files, and no user
state. The original plan used Astro, which is a good fit for that shape.

In this environment, installing the dependency tree failed repeatedly. The npm
registry was reachable at 1–12 KiB/s, and `pnpm install` aborted on a metadata
timeout after downloading a fraction of the tree. A framework that cannot be
installed cannot be built, reviewed, or deployed.

Two constraints follow from the project's own principles:

1. The site must build from a clean clone on an unreliable connection.
2. The build must be reproducible and the supply-chain surface must be small.

## Decision

Build the site with a single Node ESM script (`scripts/build.mjs`) and no runtime
or build dependencies. Content lives in JSON under `src/data/`. Page templates
are template literals in the build script. Styles are two hand-written CSS files.

```bash
node scripts/build.mjs     # ~50 ms
node scripts/serve.mjs     # local preview
```

## Consequences

**Positive**

- `git clone && node scripts/build.mjs` always works; no registry, no lockfile,
  no postinstall scripts.
- Zero third-party code executes during the build.
- Output is plain HTML and CSS. First-load JavaScript is one inline
  `IntersectionObserver` block.
- The verification scripts (`verify-numbers`, `verify-links`, `verify-claims`,
  `verify-a11y`) operate on the built output and are independent of the builder.

**Negative**

- No component framework, no content collections, no MDX. Adding an interactive
  island later means writing it by hand or introducing a deliberate dependency.
- No automatic image pipeline. Images are pre-optimised to WebP before commit;
  the build copies them as-is.
- The template layer is bespoke. It is small, but it is code that must be read.
- Fonts currently fall back to system stacks. Self-hosted variable fonts are
  deferred until a reliable download is possible; this costs some typographic
  refinement, not correctness.

## Revisit when

- The site exceeds roughly 30 routes, or
- More than one person edits content regularly, or
- A page genuinely needs client-side state beyond a few hundred lines.

At that point, migrate to Astro with the same data files and CSS tokens. The
data layer and the verification scripts are deliberately framework-agnostic so
that migration is mechanical.
