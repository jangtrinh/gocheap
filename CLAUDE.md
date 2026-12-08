# CLAUDE.md — GOCheap Design System & Ontology

You are working in the **GOCheap (`design:os`)** repository — the single local source of truth paired with Figma file [`GOCheap - Audit by JANG`](https://www.figma.com/design/QarTNDdfB5mXzRYE4JfKbY/GOCheap---Audit-by-JANG) (`QarTNDdfB5mXzRYE4JfKbY`).

## Mandatory Session Boot (Read First)
1. Read [`.project-agent.md`](.project-agent.md), [`design/soul.md`](design/soul.md), [`docs/ontology-map.md`](docs/ontology-map.md), and [`docs/AI-AGENT-GUIDE.md`](docs/AI-AGENT-GUIDE.md).
2. Also follow the `ease-design` routing instructions in [`AGENTS.md`](AGENTS.md), Figma rules in [`.claude/skills/figma-gocheap/SKILL.md`](.claude/skills/figma-gocheap/SKILL.md), and toolchain / external skill precedence in [`docs/TOOLCHAIN-AND-SKILLS.md`](docs/TOOLCHAIN-AND-SKILLS.md) (`design/soul.md` always overrides generic defaults from `gstack` or mobile skill packs).
3. Load task context dynamically via CLI before proposing or writing UI code:
   ```bash
   ui ds status --dir .
   ui ds context --strict --with-theme --dir .
   ui ontology query "<feature-or-topic>" --dir .
   ui registry lookup "<exact-component-name>" --json
   ```

## Hard Brand 3.0 & Legal Rules (`design/soul.md`)
- **Official services ONLY:** `Lái xe hộ`, `Xe sân bay`, `Xe hợp đồng` · Booking window: `Đặt trước 30–60 phút`.
- **Banned copy:** `Taxi`, `Xe ghép`, `DriverX`, `Lorem ipsum`, off-brand fonts (`Plus Jakarta Sans`, `Gopher Display`, `DM Serif Display`, `SF Pro` on product UI copy).
- **Typography:** `100% Be Vietnam Pro`.
- **Contrast & Palette:**
  - `GO Yellow Gold` `#F9A11B` (`color.primary`) + `#000000` ink (`10.14:1` AAA) — NEVER `#FFFFFF` text on yellow/gold/lime (`#F9A11B`, `#FFC630`, `#FFFD6D`).
  - `GO Royal Indigo` `#47118D` (`color.secondary`) + `#FFFFFF` ink (`12.12:1` AAA).
  - `GO Blue-Violet` `#9968D8` (`color.service-airport`) for `Xe sân bay`.
  - Minimum muted ink on white/light surfaces: `#5E5E5E` (`color.muted-foreground`, `>= 5.9:1`); ban `#7F7F7F`.
- **BCT · BCA Compliance (TMĐT 122/2025, NĐ 248/2026; BVDLCN 91/2025, NĐ 356/2025):**
  - `CÔNG TY CỔ PHẦN GOCHEAP · MSDN: 0110738576 · Hotline: 024 7300 0636 · Email: hotro@gocheap.vn · gocheap.vn`
  - DLCN consent checkboxes **MUST default to `Checked=False`** (never pre-checked).
  - Mask phone numbers (`09xx xxx 141`), disclose 90-day raw GPS auto-deletion, show `Đã xác minh GPLX & Lý lịch tư pháp` and `Hủy chuyến (Miễn phí)`.

## Source vs Derived Integrity
- **NEVER hand-edit** `design/design.tokens.json`, `design/ds.json`, `design/knowledge/ontology.json`, `design/principles.json`, or `<!-- ds-guidelines:generated ... -->` blocks. Edit upstream sources (`scripts/build_gocheap_ds.mjs`, `design/principles.md`, `design/knowledge/screens.meta.json`, `design/knowledge/rulings.json`, `design/patterns/*.md`) and rebuild with `ui`.
- **Figma guard (if using `figma-agent`):** Always pass `--file "GOCheap - Audit by JANG"`, run sequentially (never parallel), and start every `exec-js` script with:
  `if (figma.root.name !== "GOCheap - Audit by JANG") throw new Error("Wrong file: " + figma.root.name);`

## Required Verification After Edits
```bash
ui ontology lint --dir . --json
ui flow lint design/flow.json --json
ui design principles-index design/principles.md --check --out design/principles.json --json
ui knowledge lint design/knowledge/rulings.json --root . --json
ui ds a11y --dir . --json
ui ds soul check --dir . --json
ui ds guidelines check --dir . --json
```
