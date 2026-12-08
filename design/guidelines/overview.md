# Design guidelines

<!-- ds-guidelines:generated id=overview.identity sha=d3ea3126247a -->
- Design system: gocheap (generation 1)
- Persona: imported / imported
- Files:
  - anti-patterns.md — scenario slots (Do/Don't/Why) and measured gaps with the knowledge that answers them
  - apps/customer.md — owner rulings that bind one app only
  - apps/driver.md — owner rulings that bind one app only
  - components.md — registered components by category with variants and states, confusable names
  - grammar.md — measured house style: DO/DON'T lines with counts
  - rulings.md — owner rulings that bind the whole library
  - vocabulary.md — colour roles mapped to this project's own token names, forbidden colour pairs, scales
<!-- /ds-guidelines:generated -->

## Design stance

<!-- ds-guidelines:generated id=overview.soul sha=5a244f504cfb -->
Status: ratified

## Never

- Never use off-brand fonts (`Plus Jakarta Sans`, `Gopher Display`, `DM Serif Display`, `SF Pro` on product UI copy); every text style and layer uses `Be Vietnam Pro`.
- Never place white `#FFFFFF` text on `GO Yellow Gold` (`#F9A11B`) or `GO Yellow` (`#FFC630`) / `GO Lime` (`#FFFD6D`) surfaces; use `#000000` (`>= 10.1:1` WCAG AAA).
- Never use muted text darker-than-minimum failure `#7F7F7F` (`4.0:1`) for readable body/caption copy on white; use `color.muted-foreground` (`#5E5E5E`, `6.5:1`).
- Never use banned service names (`Taxi`, `Xe ghép`, `DriverX`) or invent unapproved hotline/email contacts.
- Never pre-check personal data consent checkboxes (`Luật BVDLCN 91/2025`, `NĐ 356/2025`), expose unmasked customer/driver phone numbers in shared cards, or show cancellation fees (`Hủy chuyến (Miễn phí)`).
- Never use raw inline hex colors, off-grid spacing, or > 4 distinct non-zero border radii.

## Never (proposed)

- NS-01 monospace on UI controls or tables — 0 hits in 22 file(s) read under ./; 0 file(s) not read (skipped: unreadable, oversized or symlink); other template/style files met and not read: none
- NS-03 uppercase micro-tags on badges and chips — 0 hits in 19 file(s) read under ./; 0 file(s) not read (skipped: unreadable, oversized or symlink); other template/style files met and not read: none
- NS-04 a header bar inside the card that wraps its title and description — 0 hits in 19 file(s) read under ./; 0 file(s) not read (skipped: unreadable, oversized or symlink); other template/style files met and not read: none
- NS-05 a subtitle under the page title — 0 hits in 19 file(s) read under ./; 0 file(s) not read (skipped: unreadable, oversized or symlink); other template/style files met and not read: none
- NS-06 row descriptions over 40 characters — 0 hits in 19 file(s) read under ./; 0 file(s) not read (skipped: unreadable, oversized or symlink); other template/style files met and not read: none
- NS-07 solid brand-filled action buttons inside rows — 0 hits in 19 file(s) read under ./; 0 file(s) not read (skipped: unreadable, oversized or symlink); other template/style files met and not read: none
- NS-08 KPI stat-card grids with delta badges — 0 hits in 19 file(s) read under ./; 0 file(s) not read (skipped: unreadable, oversized or symlink); other template/style files met and not read: none
- NS-09 tinted icon tiles — 0 hits in 19 file(s) read under ./; 0 file(s) not read (skipped: unreadable, oversized or symlink); other template/style files met and not read: none
- NS-10 gradient surfaces or call-to-action buttons — 0 hits in 22 file(s) read under ./; 0 file(s) not read (skipped: unreadable, oversized or symlink); other template/style files met and not read: none
- NS-11 glow shadows and decorative rings around avatars or icons — 0 hits in 19 file(s) read under ./; 0 file(s) not read (skipped: unreadable, oversized or symlink); other template/style files met and not read: none
- NS-12 billing, credit, upgrade or referral chrome — 0 hits in 19 file(s) read under ./; 0 file(s) not read (skipped: unreadable, oversized or symlink); other template/style files met and not read: none

## Always

- Enforce Brand Book 3.0 hierarchy: `GO Yellow Gold` (`#F9A11B`, ink `#000000`) for primary CTAs & `Lái xe hộ`; `GO Royal Indigo` (`#47118D`, ink `#FFFFFF`) for trust surfaces & `Xe hợp đồng`; `GO Blue-Violet` (`#9968D8`) for `Xe sân bay`.
- Use only the 3 official GOCheap services: `Lái xe hộ`, `Xe sân bay`, `Xe hợp đồng`, with booking lead time `Đặt trước 30–60 phút`.
- Display mandatory compliance cues where applicable: sensitive GPS data retention notice (raw GPS auto-deleted after 90 days), un-checked consent control, masked phone format (`09xx xxx 141`), verified driver badge (`Đã xác minh GPLX & Lý lịch tư pháp`), and legal entity strip (`CÔNG TY CỔ PHẦN GOCHEAP · MSDN: 0110738576 · Hotline: 024 7300 0636 · Email: hotro@gocheap.vn · gocheap.vn`).
- Build responsive Auto Layout frames on a `4px` spacing grid with explicit touch targets (`>= 44×44pt`) and semantic tokens bound to Figma Variables.

## Voice

- Direct, transparent, trustworthy Vietnamese with full diacritics; clear pricing, zero hidden fees, and concise regulatory clarity.

Full stance: design/soul.md
<!-- /ds-guidelines:generated -->

## How to read this pack

<!-- ds-guidelines:generated id=overview.how-to-read sha=dbde6095282b -->
Every name written in backticks with a token:, component: or term: prefix is a literal name in this design system.
Use it exactly as written and never invent one; the linter rejects a name that does not exist.
Text between the generated-block markers is a fact compiled from the design system: do not edit it, rebuild instead.
A line starting with > QUESTION( is an open slot: answer it with Do, Don't and Why lines, in your own words, using only real names.
<!-- /ds-guidelines:generated -->
