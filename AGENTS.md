# AGENTS.md

You are working in the **public** portfolio repository for Neumbi Kemgang Zeusse.
It is a static site built by a zero-dependency Node script. It must build with no private access.

## Before you change anything

```bash
npm run build
npm run verify
```

If `verify` fails before your change, fix that first or report it. Do not build on
a red baseline.

## Hard rules

- **Never type a number into a page.** Put it in `src/data/metrics.json`, then
  reference it. `npm run verify:numbers` must pass.
- **Never add a private reference.** No `Preps/` source paths, no client names,
  no internal issue links, no absolute local paths.
- **Never add a client-side framework** without a measured reason. First-load JS
  budget: 30 KB.
- **Never change the design tokens** (accent, canvas, fonts) without an explicit
  instruction.
- **No emoji in user-facing copy.** No banned phrases: "passionate", "excited to
  share", "seamless", "leverage", "cutting-edge".
- **Every case study** keeps the six-section order: Context, Constraints,
  Architecture, Decisions, Evidence, Limits.
- **Every decision states a cost.** A decision without a tradeoff is marketing.

## Definition of done

- `npm run build` exits 0
- `npm run verify` exits 0
- No new file outside the task's stated scope
- Screenshots updated if the UI changed
- `STATUS.md` updated

## Design authority

`docs/design.md` and `src/styles/tokens.css`. The palette is parchment `#F5F1E8`,
ink `#141413`, and a single teal accent `#0E5C57`. Hairlines are `1px`. There are
no gradients, no glass effects, and no shadows beyond `0 1px 2px`.

## Escalation

If a task needs a fact you do not have, write `TODO(fact): …` and stop. Never
invent a metric.
