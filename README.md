# GOCheap Design System (`design:os`)

Unified design system workspace onboarded from Figma [`GOCheap - Audit by JANG`](https://www.figma.com/design/QarTNDdfB5mXzRYE4JfKbY/GOCheap---Audit-by-JANG) (`QarTNDdfB5mXzRYE4JfKbY`).

## Structure
- `design/design.tokens.json` — Sealed W3C DTCG tokens (117 tokens: Brand 3.0 colors, WCAG AA semantic pairs, 100% `Be Vietnam Pro` typography, 4px spacing grid, 4 radius steps).
- `design/component-registry.json` — Sealed component registry (48 components + 2 icon sets).
- `design/soul.md` — Ratified Brand 3.0 & BCT/BCA compliance rules.
- `design/flow.json` — Customer & Driver IA flow graph.
- `design/knowledge/ontology.json` — Project design ontology graph.
- `design/patch-bridge/` — `es:figma-patch-bridge` catalog & conventions for programmatic Figma updates.
- `CONVENTIONS.md` — Measured canvas conventions (`usage-dna.json`).
- `scripts/build_gocheap_ds.mjs` — Deterministic token source generator.
- `plans/01-figma-ds-onboard/` — Idempotent Figma Plugin-API scripts (`01..09`) and before/after PNG proofs.

## Quick Verification
```bash
ui onboard --cwd .
ui ds status --dir .
ui ds a11y --dir .
ui ds soul check --dir .
ui flow lint design/flow.json
ui ontology lint --dir .
figma-agent status --peek
```
