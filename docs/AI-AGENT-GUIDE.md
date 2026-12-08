# AI Agent Execution Runbook — GOCheap (`design:os`)

> This is the canonical operational runbook for AI agents (Claude Code, Codex, Cursor, Antigravity) working inside the GOCheap repository.
> Pair this guide with [`.project-agent.md`](../.project-agent.md), [`design/soul.md`](../design/soul.md), [`AGENTS.md`](../AGENTS.md), and [`docs/TOOLCHAIN-AND-SKILLS.md`](./TOOLCHAIN-AND-SKILLS.md) (complete toolchain reproducibility & external skill recommendations).
> Human stakeholders should read [`docs/OWNER-WALKTHROUGH.md`](./OWNER-WALKTHROUGH.md).

---

## 1. Mandatory Cold-Start Boot Sequence (Step 0)

Before proposing UI changes, generating code, auditing screens, or editing Figma:

1. **Read core contracts:**
   - [`.project-agent.md`](../.project-agent.md) — Figma identity & safety guards
   - [`design/soul.md`](../design/soul.md) — Ratified `Never`, `Always`, `Voice` rules
   - [`docs/ontology-map.md`](./ontology-map.md) — Graph architecture (`377` nodes / `1,061` links)
2. **Load machine-verified DS & ontology context for the task:**
   ```bash
   ui ds status --dir .
   ui ds context --strict --with-theme --dir .
   ui ontology query "<feature-or-topic>" --dir .
   ui registry list --json
   ui registry lookup "<exact component name>" --json
   ```
3. **Read applicable governance files:**
   - Flows & 124-screen mapping: [`design/flow.json`](../design/flow.json), [`design/knowledge/flow-screen-map.json`](../design/knowledge/flow-screen-map.json), [`design/knowledge/screens.meta.json`](../design/knowledge/screens.meta.json)
   - Principles (`P1..P7`) & Rulings (`R-001..R-009`): [`design/principles.md`](../design/principles.md), [`design/knowledge/rulings.json`](../design/knowledge/rulings.json)
   - UX Patterns: [`design/patterns/*.md`](../design/patterns/)
   - Domain Glossary & Avoid list (`14` terms): [`CONTEXT.md`](../CONTEXT.md)
   - If touching Figma: load [`.claude/skills/figma-gocheap/SKILL.md`](../.claude/skills/figma-gocheap/SKILL.md) alongside your Figma craft skill.

---

## 2. Precedence & Non-Negotiable Law

When rules collide (including when external skills such as `gstack`, `impeccable`, Expo/RN, SwiftUI, or Flutter skill packs are installed), resolve in strict order:

`User Brief` > `design/soul.md` > `design/knowledge/rulings.json` > `design/principles.md` > `design/design.tokens.json` > `design/component-registry.json` > `CONVENTIONS.md` > external skill defaults

### Brand Book 3.0 Visual & Contrast Table

| Role / Surface | Exact Hex / Token | Required Text Ink | Measured Contrast / Rule |
|---|---|---|---|
| Primary CTA / `Lái xe hộ` | `#F9A11B` (`token:color.primary`) | `#000000` (`token:color.primary-foreground`) | `10.14:1` (**WCAG AAA**). **NEVER `#FFFFFF` on yellow/gold.** |
| Primary Hover | `#DF8906` (`token:color.primary-hover`) | `#000000` | `8.33:1` (**WCAG AAA**) |
| Trust / Secondary / `Xe hợp đồng` | `#47118D` (`token:color.secondary`) | `#FFFFFF` (`token:color.secondary-foreground`) | `12.12:1` (**WCAG AAA**) |
| Accent / Promo | `#FFC630` (`token:color.accent`), `#FFFD6D` (`token:color.service-promo`) | `#000000` (`token:color.accent-foreground`) | `13.37:1` (**WCAG AAA**). **NEVER white ink.** |
| Airport Service (`Xe sân bay`) | `#9968D8` (`token:color.service-airport`) | `#000000` (or `#FFFFFF` large display only) | Dedicated to airport service cards/accents |
| Body / Primary Copy | `#1A1A1A` (`token:color.foreground`) on `#FFFFFF` | — | `17.4:1` (**WCAG AAA**) |
| Muted / Helper Copy | `#5E5E5E` (`token:color.muted-foreground`) on `#FFFFFF` / `#F4F4F4` | — | Minimum `5.9:1–6.5:1`. **Ban `#7F7F7F` on white.** |
| Typography | `Be Vietnam Pro` (`token:font.sans`) | — | **100% Be Vietnam Pro.** Ban `Plus Jakarta Sans`, `Gopher Display`, `DM Serif Display`, `SF Pro` in UI copy. |
| Grid & Radii | `4px` spacing base (`spacing.1..6`) | `4` radii (`4px`, `8px`, `12px`, `9999px`) | Auto Layout required; interactive targets `>= 44×44pt`. |

### Domain, Legal & Compliance Hard Rules (BCT · BCA PDPL)

- **Official services ONLY:** `Lái xe hộ`, `Xe sân bay`, `Xe hợp đồng`. **Banned words:** `Taxi`, `Xe ghép`, `DriverX`, `Lorem ipsum`.
- **Booking window:** `Đặt trước 30–60 phút`.
- **Legal Entity & Support (BCT — Luật TMĐT 122/2025, NĐ 248/2026):**
  `CÔNG TY CỔ PHẦN GOCHEAP · MSDN: 0110738576 · Hotline: 024 7300 0636 · Email: hotro@gocheap.vn · gocheap.vn`
- **Verified Driver & Transparent Cancellation:** `Đã xác minh GPLX & Lý lịch tư pháp`, `Hủy chuyến (Miễn phí)` (never show hidden cancellation fees).
- **Personal Data Protection (BCA — Luật BVDLCN 91/2025, NĐ 356/2025):**
  1. Consent checkboxes **MUST default to unchecked** (`Checked=False` via `component:Brand 3.0 / Consent Checkbox` or `component:Compliance/Consent Checkbox (Unchecked)`).
  2. Display GPS retention notice via `component:Compliance/Sensitive Data Banner`: raw GPS data is automatically deleted after 90 days.
  3. Mask phone numbers in shared cards/views using format `09xx xxx 141`.

---

## 3. Source vs Derived File Matrix (What NOT to Hand-Edit)

| Editable Source (Human/AI edits here) | Derived Artifact (Rebuilt ONLY by scripts / `ui` CLI) | Rebuild Command |
|---|---|---|
| `scripts/build_gocheap_ds.mjs`, `design/tokens.source.json` | `design/design.tokens.json`, `design/ds.manifest.json`, `design/DESIGN.md`, `docs/components.md` | `node scripts/build_gocheap_ds.mjs && ui ds import ...` |
| `design/ds.raw.json` + `plans/*/sensed-raw.json` via `scripts/enrich_ds_ontology.mjs` | `design/ds.json`, `design/component-registry.json`, `design/registry/shards/*.json` | `node scripts/enrich_ds_ontology.mjs && ui ingest-figma-ds ... && ui ds import --registry ...` |
| `design/usage-dna.json` | `CONVENTIONS.md`, `design/conventions.json` | `ui synthesize-conventions design/usage-dna.json --ds design/design.tokens.json --out .` |
| `design/principles.md` | `design/principles.json` | `ui design principles-index design/principles.md --check --out design/principles.json` |
| `design/knowledge/screens.meta.json`, `design/knowledge/rulings.json`, `design/patterns/*.md`, `CONTEXT.md`, `design/soul.md` | `design/knowledge/ontology.json` | `ui ontology build --dir .` |
| Manual answer blocks below `> QUESTION(...)` in `design/guidelines/*.md` | `<!-- ds-guidelines:generated ... -->` blocks inside `design/guidelines/*`, `guidelines.manifest.json` | `ui ds guidelines build --dir .` |
| `AGENTS.md` (only outside markers) | `<!-- BEGIN ease-design --> ... <!-- END ease-design -->` | `ui init --all` (never hand-edit generated blocks) |

---

## 4. Standard Task Playbooks (A–E)

### Playbook A · Implementing UI Screens / Components in Code

1. Locate target screen in `design/knowledge/screens.meta.json` and its `flowScreenId` in `design/knowledge/flow-screen-map.json`.
2. Run `ui ontology query "<feature>" --dir .` and read the referenced `design/patterns/*.md`.
3. Run `ui ds context --strict --with-theme --dir .` + `ui registry lookup "<Component>" --json` for every UI component used.
4. Implement using sealed tokens only, `Be Vietnam Pro`, `>= 44×44pt` touch targets, all 4 states (`default`, `loading`, `error`, `success` per `P7`), and BCT/BCA compliance cues.
5. Verify against `ui ds a11y --dir .` and `ui ontology query`.

### Playbook B · Updating Tokens or Token Source

1. Edit `scripts/build_gocheap_ds.mjs` (never edit `design/design.tokens.json` directly).
2. Run:
   ```bash
   node scripts/build_gocheap_ds.mjs
   ui ds import design/tokens.source.json --dir . --name gocheap --registry design/component-registry.json --force --json
   ui ds a11y --dir . --json
   ui ds docs --dir . --out design/DESIGN.md && cp design/DESIGN.md docs/components.md
   ui ds guidelines build --dir . --json
   ui ontology build --dir . --json
   ```

### Playbook C · Mutating Figma via `figma-agent`

1. **Mandatory precheck:** `figma-agent status --peek`
2. **Multi-file safety guard:** ALWAYS pass `--file "GOCheap - Audit by JANG"` on every `figma-agent` command, and ALWAYS start every `exec-js` script with:
   ```js
   if (figma.root.name !== "GOCheap - Audit by JANG") throw new Error("Wrong file: " + figma.root.name);
   ```
3. **Sequential execution ONLY:** NEVER execute parallel `figma-agent` calls.
4. Put scripts under `plans/<plan-slug>/scripts/` and PNG screenshots under `plans/<plan-slug>/verify-pngs/`. Inspect exported PNGs visually after mutation.
5. Re-sync Figma state to local repo using Playbook D below.

### Playbook D · Re-Syncing Figma Changes & Rebuilding Ontology

Run sequentially from repository root:

```bash
# 1. Read Figma DS & frames/bindings
figma-agent scan-design-system --read-only --file "GOCheap - Audit by JANG" --out design/ds.raw.json
figma-agent exec-js plans/02-screen-migration/scripts/19-sense-post-migration.js --file "GOCheap - Audit by JANG" > plans/02-screen-migration/sensed-raw.json

# 2. Enrich design/ds.json (emits boundVariables as array of VariableIDs, excludes Icon/Icon fill cleanly)
node scripts/enrich_ds_ontology.mjs

# 3. Ingest into temp folder, remove extra nested registry dir, align primitive paths, seal store
rm -rf plans/02-screen-migration/ingest-sensed
ui ingest-figma-ds design/ds.json --out plans/02-screen-migration/ingest-sensed --name gocheap --json
rm -rf plans/02-screen-migration/ingest-sensed/registry
node scripts/enrich_ds_ontology.mjs --patch-registry plans/02-screen-migration/ingest-sensed/component-registry.json
ui ds import design/tokens.source.json --dir . --name gocheap --registry plans/02-screen-migration/ingest-sensed/component-registry.json --force --reset-registry --json

# 4. Update Flow / Screens Meta / Rulings / Principles / Docs (if new screens/components added)
#    Ensure 1:1 coverage between sensed-raw.json (frames), screens.meta.json, and flow-screen-map.json!

# 5. Rebuild conventions, ontology, docs, guidelines
ui synthesize-conventions design/usage-dna.json --ds design/design.tokens.json --out . --json
ui ontology build --dir . --json
ui ds docs --dir . --out design/DESIGN.md && cp design/DESIGN.md docs/components.md
ui ds guidelines build --dir . --json
```

### Playbook E · Auditing or Reviewing UI / Design Specs

Check every screen or PR against:
- `design/soul.md` (`6` ratified Never + `4` ratified Always)
- `design/principles.md` (`P1..P7`)
- `design/knowledge/rulings.json` (`R-001..R-009`)
- Verify 0 occurrences of `Taxi`, `Xe ghép`, `DriverX`, `Lorem ipsum`, off-brand fonts, `#FFFFFF` on yellow/gold, or pre-checked DLCN checkboxes.

---

## 5. Machine-Checkable Definition of Done

Run ALL checks below **after your final edit** before claiming completion:

```bash
ui ontology lint --dir . --json
ui flow lint design/flow.json --json
ui design principles-index design/principles.md --check --out design/principles.json --json
ui knowledge lint design/knowledge/rulings.json --root . --json
ui onboard --cwd . --json
ui ds status --dir . --json
ui ds a11y --dir . --json
ui ds soul check --dir . --json
ui ds guidelines check --dir . --json
```

### Expected Passing Thresholds (Verified Baseline)

- `ui ontology lint`: `errors: 0`, `unresolved: 0` on `belongs-to` (`141`), `uses-component` (`489`), `consumes-token` (`283`), `governs` (`132`), `constrains` (`16`).
- `ui flow lint`: `errorCount: 0, warningCount: 0`.
- `ui design principles-index --check`: `status: "in-sync"`, `principles: 7`, exit `0`.
- `ui knowledge lint`: `errorCount: 0, warningCount: 0`.
- `ui onboard --cwd .`: `ready: true`, `rulings.pending: 0`.
- `ui ds a11y`: `failures: []`, `11` pairs + `1` hover state passing (`>= 4.83:1`).
- `ui ds soul check`: `errorCount: 0, warningCount: 0`.
- `ui ds guidelines check`: exit `0`, `errorCount: 0`.

---

## 6. Known Non-Blocking Baselines (Do Not "Fix" Destructively)

1. **`ui ontology lint` (`warnings: 6`):**
   - `component:Component 1/Mess` and `component:Membership` are legacy archive masters without screen instances — keep in `05 · Legacy & Archive` so historical integrity holds.
   - `14` `CONTEXT.md` terms intentionally use distinct Vietnamese domain phrases so they do not trigger false `inferred-links` collisions during `ui ontology build`.
   - `74` typography/spacing/utility/mode tokens are not directly bound to Figma color/radius variables on component masters (`43` variable tokens ARE bound via `283` `consumes-token` edges).
2. **`ui ds guidelines check` (`warnings: 9`):** `OPEN_QUESTION` slots in `design/guidelines/anti-patterns.md` (7) and `design/guidelines/components.md` (2) await owner wording — answer them using real `token:` and `component:` names instead of deleting the prompt blocks.
3. **`ui design lint .` (`errorCount: 7`):** Reports missing single `design/tokens.json` (project intentionally generates `design/tokens.source.json` → sealed `design/design.tokens.json`), 3 archived `plans/*/tokens.json` captures, and `jsonl` log rules — report verbatim if asked, do not delete `plans/` evidence.
