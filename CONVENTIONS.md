# Applied Conventions — learned from real screens

The applied *grammar* of this product: how its screens actually use the design
system (measured DO/DON'T with counts). Companion to `DESIGN.md` (the DS
*vocabulary* from `ui ingest-figma-ds`). The DON'Ts below feed `/ui:audit` as
convention rules and ground new generation in the product's house style.

## Layout

- **DO** — auto-layout frames: **1922** (59%). Auto-layout is the house default.
- **DON'T** — raw / absolute (NONE-layout) frames: **1341** (41%). Prefer auto-layout unless a deliberate overlay.

## Color token binding

- **DO** — token-bound solid fills: **249** (2%).
- **DON'T** — raw / unbound solid fills: **15586** (98%) — real deviation: bind to a color token.

## Spacing (grid)

**DO — on-scale values (match the DS):**

| Value | Uses |
|---|---|
| 8px | 570 |
| 4px | 301 |
| 16px | 208 |
| 12px | 74 |
| 32px | 36 |
| 24px | 20 |

**DON'T — off-scale values (real deviations):**

| Value | Uses |
|---|---|
| 10px | 267 |
| 0px | 41 |
| 15px | 39 |
| 158px | 39 |
| 145px | 30 |
| 14px | 21 |
| 11px | 17 |
| 161px | 14 |
| 41px | 10 |
| 52px | 10 |
| 64px | 10 |
| 129px | 10 |
| 109px | 9 |
| 5px | 8 |
| 37px | 8 |
| 2px | 7 |
| 208px | 7 |
| 42px | 5 |
| 61px | 5 |
| 67px | 4 |
| 101px | 4 |
| 134px | 4 |
| 176px | 4 |
| 1px | 3 |
| 224px | 3 |
| 26px | 2 |
| 36px | 2 |
| 25px | 1 |
| 44px | 1 |

## Radius (scale)

**DO — on-scale values (match the DS):**

| Value | Uses |
|---|---|
| 8px | 286 |
| 4px | 110 |
| 12px | 74 |

**DON'T — off-scale values (real deviations):**

| Value | Uses |
|---|---|
| 0px | 16514 |
| 5px | 526 |
| 16px | 141 |
| 100px | 123 |
| 3px | 95 |
| 80px | 84 |
| 60px | 41 |
| 36px | 18 |
| 1px | 14 |
| 24px | 9 |
| 10px | 1 |
| 18px | 1 |
| 20px | 1 |
| 26px | 1 |
| 690px | 1 |

## Typography

**DO — DS font families in use:**

| Family | Uses |
|---|---|

**DON'T — stray fonts (not a DS token):**

| Family | Uses |
|---|---|
| Be Vietnam Pro | 1402 |
| Plus Jakarta Sans | 214 |
| SF Pro | 81 |
| Gopher Display | 20 |
| DM Serif Display | 8 |

## Component grammar

**DO — the house component vocabulary (most-used first):**

| Component | Instances |
|---|---|
| Icons | 453 |
| Icon | 137 |
| System | 104 |
| System / iOS / Status Bar | 81 |
| Button | 65 |
| Text Fields | 56 |
| Back | 51 |
| Finding-Driver | 40 |
| Voucher | 35 |
| Driver | 31 |
| Iconly/Bulk/Show | 31 |
| Complete info | 30 |
| Dịch vụ  | 30 |
| Pick up location | 30 |
| Icon fill | 27 |
| GOCheap Point | 24 |
| Loại dịch vụ | 20 |
| News | 19 |
| country_flag | 16 |
| iOS Keyboards | 13 |
| Services icon | 13 |
| Overlay | 12 |
| Name/Package | 10 |
| Tab | 10 |
| trang chủ DG | 10 |
| Package | 9 |
| Vehicle | 9 |
| Button Bottom | 7 |
| Button Small | 7 |
| Input | 6 |
| Noti | 6 |
| Avatars | 5 |
| Bottom navigation | 5 |
| Status | 5 |
| History | 4 |
| Language | 1 |
| logo | 1 |

## Per-section summary

| Section | Screens | Nodes walked | Truncated | Token-bound fills | Auto-layout |
|---|---|---|---|---|---|
| Lái xe hộ | 19 | 5929 | no | 1% | 66% |
| Xe sân bay | 11 | 2166 | no | 1% | 64% |
| Xe hợp đồng | 10 | 1777 | no | 1% | 67% |
| Đăng nhập | 7 | 1381 | no | 0% | 55% |
| Trang chủ | 4 | 1573 | no | 3% | 43% |
| Chuyến đi | 3 | 1172 | no | 0% | 74% |
| Thông báo | 3 | 818 | no | 0% | 58% |
| Tài khoản | 10 | 1461 | no | 1% | 66% |
| Nhập địa điểm/Chung cho 3 dịch vụ | 6 | 1675 | no | 0% | 37% |
| Khuyến mãi | 7 | 5929 | no | 6% | 42% |
| Gói Hội viên | 15 | 4170 | no | 3% | 69% |
| 00. Brand 3.0 & Compliance UI Kit | 2 | 38 | no | 0% | 100% |

## Provenance

- **Source:** usage-dna.json (`figma-agent scan-conventions` usage-dna)
- **Design system:** cross-referenced (spacing 9 · radius 4 · fonts 2 token values)
- **Sections:** 12 walked · 0 missing (none)
- **Screens:** 97 · **nodes walked:** 28089
- **Truncated sections:** none (a truncated walk hit the node budget — re-scan with a higher --budget for full coverage)
- **Real deviations:** 35466 (off-scale values + raw fills, counted only when --ds is given)

_Generated deterministically by `ui synthesize-conventions` — no model, no network._
