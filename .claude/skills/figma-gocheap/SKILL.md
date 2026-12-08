---
name: figma-gocheap
description: "Figma adapter for GOCheap: file identity, unified Design System page layout, Brand 3.0 tokens, BCT/BCA conventions. Pairs with es:figma-craft (the discipline lives there)."
category: project
---

# Figma adapter — GOCheap

**Always load `es:figma-craft` alongside this file. This file = facts; that file = law.**

## File identity
- File: `GOCheap - Audit by JANG` · key `QarTNDdfB5mXzRYE4JfKbY` — THE source of truth for design.
- Mutation guard for every script: `if (figma.root.name !== "GOCheap - Audit by JANG") throw new Error("Wrong file: " + figma.root.name);`
- Bridge: `figma-agent` CLI (`--file "GOCheap - Audit by JANG"` required whenever multiple Figma files share the local broker).
- Status precheck: `figma-agent status --peek`

## Page layout
- `Design System` (`42:31292`) — unified single-page DS holding 100% of masters (`50`), tokens, and legacy reference:
  - `00 · Cover & AI Manifest` (`_AI MANIFEST` + Brand 3.0 / BCT / BCA rules)
  - `01 · Foundations (Tokens & Typography)` (variable-bound swatches, 14 `Be Vietnam Pro` text styles, spacing & radius scales)
  - `02 · Brand 3.0 & Compliance UI Kit` (Brand 3.0 components + `Brand 3.0 / Button` + `Brand 3.0 / Consent Checkbox`)
  - `03 · Icons` (`Icons`, `Icon fill`, `Icon`, `Back`, `Icons / T3.2025`, `Menu icon`)
  - `04 · Core Components (Active Library)` (29 active component sets & components)
  - `05 · Legacy & Archive (Reference Only)` (old `Color`, `Typography`, `Kit Header`, `Membership`, `Component 1/Mess`)
- Screen pages: `Design` (`0:1`, 98 screens), `T3.2025` (`410:16684`, 13 screens), `Archive` (`22:12497`, 22 screens), `Cover` (`58:33893`).

## Tokens & styles
- Variable collections: `Primitives` (`43` vars: 30 COLOR, 9 `spacing/*`, 4 `radius/*`), `Semantic` (`39` aliased COLOR vars).
- Sealed local store: `design/design.tokens.json` (`117` DTCG tokens) · `design/ds.json` (Figma scan, DERIVED — never hand-edit).
- Text styles ramp: `14` styles, **100% `Be Vietnam Pro`** (`Light`, `Regular`, `Medium`, `SemiBold`, `Bold`).
- Paint styles: `16` legacy styles + `16` variable-bound `Brand 3.0/*` styles (`32` total).

## Component registry
- `design/component-registry.json` (`48` components + `2` icon sets) & `docs/figma-component-registry.md` — single inventory. New component ⇒ register & update docs in the same change.

## Conventions (owner law — cite `5009:16568`)
- Copy/language: Vietnamese with full diacritics (`Be Vietnam Pro` only).
- Color restraint: `GO Yellow Gold` `#F9A11B` + `#000000` ink (`10.1:1`); `GO Royal Indigo` `#47118D` + `#FFFFFF` ink (`12.1:1`); `GO Blue-Violet` `#9968D8` (Xe sân bay); muted text >= `#5E5E5E` (`6.5:1`).
- Official services ONLY: `Lái xe hộ`, `Xe sân bay`, `Xe hợp đồng` (forbidden: `Taxi`, `Xe ghép`, `DriverX`).
- Legal & contact: `CÔNG TY CỔ PHẦN GOCHEAP · MSDN: 0110738576 · Hotline: 024 7300 0636 · Email: hotro@gocheap.vn · gocheap.vn`, `Đặt trước 30–60 phút`, un-checked DLCN consent checkbox, masked phone (`09xx xxx 141`), GPS deleted after 90 days, `Hủy chuyến (Miễn phí)`.

## Scripts & artifacts
- Mutation/recon/verify scripts → `plans/{plan}/scripts/` (never scratchpad). PNGs → `plans/{plan}/verify-pngs/`.
