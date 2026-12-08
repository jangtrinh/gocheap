# GOCheap Design System (`design:os`)

Unified design system workspace onboarded from Figma [`GOCheap - Audit by JANG`](https://www.figma.com/design/QarTNDdfB5mXzRYE4JfKbY/GOCheap---Audit-by-JANG) (`QarTNDdfB5mXzRYE4JfKbY`).

## Structure
- `design/design.tokens.json` — Sealed W3C DTCG tokens (117 tokens: Brand 3.0 colors, WCAG AA semantic pairs, 100% `Be Vietnam Pro` typography, 4px spacing grid, 4 radius steps).
- `design/component-registry.json` — Sealed component registry (48 components + 2 icon sets).
- `design/soul.md` — Ratified Brand 3.0 & BCT/BCA compliance rules.
- `design/flow.json` & `design/knowledge/flow-screen-map.json` — Customer & Driver IA flow graph (12 flow screens, 1:1 mapping for all 111 Figma screens).
- `design/knowledge/ontology.json` — Connected project design ontology (`352` nodes, `797` links, `0` unresolved edges; documented in `docs/ontology-map.md`).
- `design/knowledge/screens.meta.json`, `design/patterns/`, `design/principles.md`, `design/knowledge/rulings.json`, `CONTEXT.md` — Domain ontology sources (2 apps, 15 features, 5 patterns, 7 principles, 9 rulings, 14 domain terms).
- `design/patch-bridge/` — `es:figma-patch-bridge` catalog & conventions for programmatic Figma updates.
- `CONVENTIONS.md` — Measured canvas conventions (`usage-dna.json`, `23%` tokenized fills across 11 Design sections).
- `scripts/build_gocheap_ds.mjs` & `scripts/enrich_ds_ontology.mjs` — Deterministic token source generator and Figma-to-ontology enrichment script.
- `plans/01-figma-ds-onboard/` — Idempotent Figma Plugin-API DS onboard scripts (`01..09`) and before/after PNG proofs.
- `plans/02-screen-migration/` — Full 111-screen migration scripts (`10..19`, `T3.2025` 13 + `Design` 98) and before/after PNG proofs.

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
