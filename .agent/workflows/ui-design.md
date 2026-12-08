---
description: "ease-design ui-design — Design something NEW from a requirement, on the Figma canvas — a whole screen or a single component. Detects the scope and runs the matching discipline, driven by an understand-until-decision-ready loop. Use when the Figma canvas is named as the target AND the thing is still to be decided — only then: 'design a screen/page in Figma', 'I want a new <X> on the canvas', 'add a variant to <component> on the canvas'. Otherwise route per G2 in knowledge/need-routing.md (no canvas named → generate; formed intent to construct → to-figma)."
---

# ui-design

Follow the runtime-neutral workflow step-by-step at:
`/opt/homebrew/lib/node_modules/ease-design/templates/workflows/design.md`
The workflow reads files under `knowledge/`. Resolve every such path against this absolute base: `/opt/homebrew/lib/node_modules/ease-design/knowledge` (e.g. `knowledge/persona-index.md` → `/opt/homebrew/lib/node_modules/ease-design/knowledge/persona-index.md`).

### Workflow routing and design entry

- When handling a natural-language request, read `/opt/homebrew/lib/node_modules/ease-design/knowledge/need-routing.md` before selecting a workflow; an explicitly requested workflow remains authoritative.
- Skip design workflows only for pure nonvisual tasks (pure logic, data, configuration, test, or meta with no rendered UI change).
- For mixed tasks (e.g. backend data or SQL paired with visual chart rendering, layout flicker, or typography and spacing adjustments), split the task and activate the design workflow and skill for the visual surface. No System One classifier authority or confidence threshold in ui overrides explicit visual intent.
- For any work creating, changing, or reviewing a rendered UI, load the `design-os-designer` skill (the installed skill of that name, or read `/opt/homebrew/lib/node_modules/ease-design/skills/design-os-designer/SKILL.md` end to end) before implementation or review. If the live skill catalog also exposes `es:designer` (or `es-designer`), prefer it and keep `design-os-designer` as the fallback. Include this requirement in generated instructions for delegated UI work as well.
- Project brief, design tokens, and project context take precedence. Specialist native and Figma rules own their respective platforms, and existing design skill providers are respected. Do not force generic UI defaults on native or canvas surfaces.
- Before authoring or repairing an onboarded design, verify `ui ds context --strict --with-theme`, read the full `ui registry list --json`, and look up every exact task component/pattern with `ui registry lookup '<name>' --json`. Include complete definitions and referenced token values, even when the DS preview omits them. The starter inventory is a floor, never a component cap.
- Then load `ui memory context --for generate --json --max-bytes 16384`, adding `--components '<exact names as CSV or JSON string array>'` and/or `--patterns '<exact names as CSV or JSON string array>'` for the task. Use JSON to preserve commas or significant whitespace in names. Accepted lessons apply only to their current verified DS revision and matching evidence; no semantic rank file is required. Legacy observations remain unapproved. Re-read when targets or the DS change, and ask the owner to resolve conflicting authoritative instructions.
- A failed or incomplete lesson context is not an empty rule set. On `CONTEXT_OVERFLOW`, increase the budget or resolve explicit task scope before authoring. During independent critique, use `--for critique`; owner lessons never score the craft rubric.
- For Figma DS onboarding, default to the design:os Figma plugin on every seat. Read `/opt/homebrew/lib/node_modules/ease-design/knowledge/figma-ds-onboarding.md` and guide the owner through the entire installation, connection, exact-file verification and inventory capture. It is a separate install; do not silently switch the read path because of seat detection.
- `design-os-designer` ships with ease-design and needs no install: its build, validate and look scripts check the page, and the build-loop at `/opt/homebrew/lib/node_modules/ease-design/knowledge/build-loop.md` is its method. Do not attempt to install skills, reference private machine paths, emit missing skill errors, or block execution.
When the workflow instructs it, invoke skill `design-os-figma-craft`.
When the workflow instructs it, invoke skill `design-os-pick-persona`.
When the workflow instructs it, invoke skill `design-os-score-taste`.
When the workflow instructs it, invoke skill `design-os-check-consistency`.

A workflow label is not a binary subcommand. Before running any `ui` commands called for by the workflow, inspect the real binary schema:

// turbo
```bash
ui schema --json
```
