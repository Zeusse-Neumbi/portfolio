# 0002 — Motion as progressive enhancement

**Date:** 2026-12-02
**Status:** Accepted

## Context

The first version of the site was deliberately static. An earlier attempt at
scroll reveals hid content when JavaScript did not run, so the fix at the time
was to remove motion entirely. That solved robustness and created a different
problem: the site read as a well-typeset document, with no focal point, no state
feedback, and no way to show the "evidence" idea in the interface.

The brief changed: a portrait, an evidence card, a showcase on every main page,
and a "living" quality, while keeping 100 Lighthouse and strong SEO.

## Decision

Add a motion layer with four rules:

1. **Content is visible by default.** CSS never hides a reveal. JavaScript adds
   an arming class only when `IntersectionObserver` exists and reduced motion is
   not requested, then observes elements. A 2.2 s timeout reveals everything if
   the observer stalls.
2. **The H1 animates transform only.** No opacity, no clip-path, no typewriter.
   Lighthouse measures LCP on the headline; starting it at `opacity: 0` cost 5
   performance points (100 → 95) and delayed LCP.
3. **Evidence numbers never animate.** A count-up shows 292 while the true value
   is 460. On a site whose thesis is "every number is evidence", that is a lie
   for half a second. Numbers are static.
4. **One motion vocabulary.** Tokens come from OpenDesign's `animate` skill:
   `--ease-out: cubic-bezier(0.23,1,0.32,1)`, 120/180/220/500 ms, 12 px rise,
   60 ms stagger. Only `transform` and `opacity`.

## Consequences

**Positive**

- The home page has a focal point: portrait, evidence card, and a headline that
  composes word by word without delaying paint.
- Reduced-motion users get the same content, instantly.
- The page remains readable with JavaScript disabled.
- Lighthouse stays 100/100/100/100 and CLS stays 0.

**Negative**

- The "written live" effect is a word-by-word rise, not a typewriter. A
  typewriter on the H1 was rejected for LCP and robustness; it can return on a
  secondary line if it ever earns its place.
- The portrait is a placeholder until H-06 supplies a photograph. The frame,
  aspect ratio, and treatment are final.
- Motion is restrained by design. The site will never feel like a WebGL
  portfolio; that is the correct trade for a backend/AI hiring surface.

## Revisit

- If the portrait becomes the LCP element, re-check `fetchpriority` and image
  format before adding any new hero motion.
- If a future page needs a cinematic sequence, cap it at one per page and keep
  it out of the reading path.
