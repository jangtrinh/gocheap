# gocheap — Design System

Ingested from an existing Figma design system via `ui ingest-figma-ds`.
This is the portable, AI-readable spec — tokens compile with `ui tokens compile`,
components load with `ui registry list --file component-registry.json`.

- **Source:** figma scan-design-system (ds.json)
- **Inventory:** 82 variables · 60 components · 2 icons · 46 styles

## Tokens

Two tiers (see knowledge/token-taxonomy.md): **primitives** are literal values;
**semantic** tokens alias a primitive and are what UI should consume.

### Primitives

| Token | Type | Value (· mode overrides) |
|---|---|---|
| `color.amber-100` | color | #FEF3C7 |
| `color.amber-700` | color | #B45309 |
| `color.blue-100` | color | #DBEAFE |
| `color.blue-700` | color | #1D4ED8 |
| `color.brand-gold` | color | #F9A11B |
| `color.brand-gold-hover` | color | #E5900F |
| `color.brand-gold-tint` | color | #FEECD1 |
| `color.brand-indigo` | color | #47118D |
| `color.brand-indigo-tint` | color | #EDE7F4 |
| `color.brand-lime` | color | #FFFD6D |
| `color.brand-violet` | color | #9968D8 |
| `color.brand-yellow` | color | #FFC630 |
| `color.green-100` | color | #DCFCE7 |
| `color.green-700` | color | #15803D |
| `color.neutral-0` | color | #FFFFFF |
| `color.neutral-100` | color | #F4F4F4 |
| `color.neutral-150` | color | #F5F5F5 |
| `color.neutral-200` | color | #E3E6E8 |
| `color.neutral-300` | color | #D2D2D7 |
| `color.neutral-400` | color | #B3BBBF |
| `color.neutral-50` | color | #F8F9FA |
| `color.neutral-500` | color | #A0A0A0 |
| `color.neutral-600` | color | #8A8A8A |
| `color.neutral-650` | color | #7F7F7F |
| `color.neutral-700` | color | #5E5E5E |
| `color.neutral-800` | color | #4A4A4A |
| `color.neutral-900` | color | #1A1A1A |
| `color.neutral-950` | color | #000000 |
| `color.red-100` | color | #FEE2E2 |
| `color.red-600` | color | #DC2626 |
| `radius.lg` | dimension | 12px |
| `radius.md` | dimension | 8px |
| `radius.pill` | dimension | 9999px |
| `radius.sm` | dimension | 4px |
| `spacing.1` | dimension | 4px |
| `spacing.2` | dimension | 8px |
| `spacing.3` | dimension | 12px |
| `spacing.4` | dimension | 16px |
| `spacing.5` | dimension | 20px |
| `spacing.6` | dimension | 24px |
| `spacing.8` | dimension | 32px |
| `spacing.10` | dimension | 40px |
| `spacing.12` | dimension | 48px |

### Semantic tokens

| Token | Type | Value (· mode overrides) |
|---|---|---|
| `color.accent` | color | {color.brand-yellow} |
| `color.accent-foreground` | color | {color.neutral-950} |
| `color.background` | color | {color.neutral-0} |
| `color.background-subtle` | color | {color.neutral-100} |
| `color.border` | color | {color.neutral-300} |
| `color.border-strong` | color | {color.neutral-400} |
| `color.border-subtle` | color | {color.neutral-150} |
| `color.card` | color | {color.neutral-0} |
| `color.card-foreground` | color | {color.neutral-900} |
| `color.destructive` | color | {color.red-600} |
| `color.destructive-foreground` | color | {color.neutral-0} |
| `color.destructive-surface` | color | {color.red-100} |
| `color.foreground` | color | {color.neutral-900} |
| `color.foreground-strong` | color | {color.neutral-950} |
| `color.info` | color | {color.blue-700} |
| `color.info-foreground` | color | {color.neutral-0} |
| `color.info-surface` | color | {color.blue-100} |
| `color.input` | color | {color.neutral-200} |
| `color.muted` | color | {color.neutral-100} |
| `color.muted-foreground` | color | {color.neutral-700} |
| `color.neutral` | color | {color.neutral-800} |
| `color.popover` | color | {color.neutral-0} |
| `color.popover-foreground` | color | {color.neutral-900} |
| `color.primary` | color | {color.brand-gold} |
| `color.primary-foreground` | color | {color.neutral-950} |
| `color.primary-hover` | color | {color.brand-gold-hover} |
| `color.ring` | color | {color.brand-indigo} |
| `color.secondary` | color | {color.brand-indigo} |
| `color.secondary-foreground` | color | {color.neutral-0} |
| `color.service-airport` | color | {color.brand-violet} |
| `color.service-promo` | color | {color.brand-lime} |
| `color.success` | color | {color.green-700} |
| `color.success-foreground` | color | {color.neutral-0} |
| `color.success-surface` | color | {color.green-100} |
| `color.surface-gold-tint` | color | {color.brand-gold-tint} |
| `color.surface-indigo-tint` | color | {color.brand-indigo-tint} |
| `color.warning` | color | {color.amber-700} |
| `color.warning-foreground` | color | {color.neutral-0} |
| `color.warning-surface` | color | {color.amber-100} |

## Components

| Name | Category | Variants / props |
|---|---|---|
| `Action` | COMPONENT_SET | Property 1=Choose, Property 1=Icon |
| `Airport` | COMPONENT | — |
| `Auth / Back Bar` | Auth | — |
| `Auth / Benefit Row` | Auth | — |
| `Auth / Feedback Banner` | Auth | Tone=Error, Tone=Info, Tone=Success, Tone=Warning |
| `Auth / Gender Option` | Auth | Gender=Female, Gender=Male, State=Default, State=Error, State=Selected |
| `Auth / Illustration` | Auth | Topic=Location, Topic=Notification, Topic=Welcome |
| `Auth / Language Switcher` | Auth | Locale=EN, Locale=VN |
| `Auth / Modal Dialog` | Auth | Tone=Destructive, Tone=Info, Tone=Warning |
| `Auth / OTP Digit Box` | Auth | State=Active, State=Disabled, State=Empty, State=Error, State=Filled |
| `Auth / OTP Input Group` | Auth | State=Empty, State=Error, State=Expired, State=Filled, State=Typing, State=Verifying |
| `Back` | COMPONENT | — |
| `Bottom navigation` | COMPONENT | — |
| `Brand 3.0 / Button` | Brand 3.0 | State=Default, State=Disabled, State=Loading, Tone=Ghost, Tone=Primary, Tone=Secondary |
| `Brand 3.0 / Consent Checkbox` | Brand 3.0 | Checked=False, Checked=True, State=Default, State=Disabled, State=Error |
| `Brand 3.0 / Text Field` | Brand 3.0 | Kind=Input, Kind=Select, State=Default, State=Disabled, State=Error, State=Filled, State=Focused |
| `Brand/Logo GOCheap` | Brand | — |
| `Button` | COMPONENT_SET | Property 1=1, Property 1=2 |
| `Button Small` | COMPONENT_SET | Property 1=Choose, Property 1=Default |
| `Button/Primary Orange` | Button | — |
| `Button/Secondary Indigo` | Button | — |
| `Complete info` | COMPONENT_SET | Property 1=Driver, Property 1=Info, Property 1=My car, Property 1=Payment, Property 1=Rate, Property 1=Rating, Property 1=Rent Vehicle |
| `Compliance/Consent Checkbox (Unchecked)` | Compliance | — |
| `Compliance/Legal Entity Strip` | Compliance | — |
| `Compliance/Sensitive Data Banner` | Compliance | — |
| `Compliance/Verified Driver Badge` | Compliance | — |
| `Component 1/Mess` | Component 1 | — |
| `Dịch vụ` | COMPONENT_SET | Property 1=Lái xe hộ, Property 1=Xe HĐ, Property 1=Xe SB |
| `Driver` | COMPONENT_SET | Property 1=Icon, Property 1=Mpa, Property 1=Xe HĐ |
| `Finding-Driver` | COMPONENT_SET | Property 1=Button, Property 1=Code, Property 1=Driver is coming, Property 1=Fee, Property 1=Finding, Property 1=LXH, Property 1=Vehicle, Property 1=Xe HĐ, Property 1=distance |
| `History` | COMPONENT_SET | Property 1=Cancel, Property 1=Done |
| `History/Location` | History | — |
| `Icons` | COMPONENT_SET | Property 1=Back, Property 1=Banking, Property 1=Calendar, Property 1=Call, Property 1=Camera, Property 1=Card, Property 1=Change, Property 1=Check, Property 1=Check1, Property 1=Clock, Property 1=Close, Property 1=Cmt, Property 1=Copy, Property 1=Delete, Property 1=Discount, Property 1=Down, Property 1=Edit, Property 1=Email, Property 1=Female, Property 1=Filter, Property 1=Gift, Property 1=Home, Property 1=Like, Property 1=Location, Property 1=Location1, Property 1=Love, Property 1=MMenu, Property 1=Male, Property 1=Member, Property 1=Money, Property 1=My Location, Property 1=My Vehicle, Property 1=Noti, Property 1=Off, Property 1=Paper, Property 1=Play, Property 1=Plus, Property 1=Point, Property 1=Profile, Property 1=Right1, Property 1=Search, Property 1=Setting, Property 1=Star, Property 1=Support, Property 1=Tag, Property 1=Timing, Property 1=Up, Property 1=Variant40, Property 1=Variant45, Property 1=Wallet |
| `Icons / T3.2025` | Icons | Property 1=Accessories, Property 1=Clb, Property 1=Cleaning, Property 1=Health, Property 1=Insurance, Property 1=Legal, Property 1=Maintance, Property 1=Mechanic, Property 1=Mua xe cũ, Property 1=Parking, Property 1=Purchase, Property 1=Travel, Property 1=Đầu tư |
| `Input` | COMPONENT_SET | Property 1=Default, Property 1=Filled, Property 1=Pressing, Property 1=Typing |
| `Loại dịch vụ` | COMPONENT_SET | Property 1=Choose, Property 1=Default |
| `Member Voucher` | COMPONENT_SET | Property 1=Default, Property 1=Out of stock |
| `Membership` | COMPONENT_SET | Property 1=Member-Năm, Property 1=Member-Tháng, Property 1=Sắp HH-Năm2, Property 1=Sắp HH-Tháng, Property 1=Sắpp H-Năm1, Property 1=VIP Member-Năm, Property 1=VIP Member-Tháng |
| `Menu icon` | COMPONENT_SET | Property 1=Chat1, Property 1=History, Property 1=Home, Property 1=Noti, Property 1=Profile, Property 1=Promotion, Property 1=Variant10, Property 1=Variant11, Property 1=Variant12, Property 1=Variant7, Property 1=Variant8, Property 1=Variant9 |
| `Method` | COMPONENT_SET | Property 1=Choose, Property 1=Default, Property 1=Icon |
| `Method logo` | COMPONENT_SET | Property 1=Apple, Property 1=Cash, Property 1=Credit, Property 1=Credit-Add, Property 1=Momo, Property 1=VN Pay, Property 1=VVP, Property 1=Vietcom, Property 1=Zalo |
| `Nav/App Header` | Nav | — |
| `Nav/Bottom Customer` | Nav | — |
| `Nav/Bottom Driver` | Nav | — |
| `News` | COMPONENT | — |
| `News / T3.2025` | News | — |
| `Noti` | COMPONENT_SET | Property 1=Read, Property 1=Unread |
| `Package` | COMPONENT_SET | Property 1=1, Property 1=2, Property 1=3, Property 1=4 |
| `Pick up location` | COMPONENT_SET | Property 1=Default, Property 1=My Location |
| `Popup` | COMPONENT | — |
| `Result` | COMPONENT_SET | Property 1=Choose time, Property 1=Default |
| `Service` | COMPONENT_SET | Property 1=Choose, Property 1=Default |
| `Status` | COMPONENT_SET | Property 1=Cancel, Property 1=Done |
| `Switch` | COMPONENT_SET | Property 1=Off, Property 1=On |
| `System / Home Indicator iOS` | System | — |
| `System / iOS Numeric Keyboard` | System | Autofill=Code, Autofill=None |
| `System/StatusBar iOS` | System | — |
| `Tab` | COMPONENT_SET | Property 1=1, Property 1=2 |
| `Text Fields` | COMPONENT_SET | Property 1=Default, Property 1=Disable, Property 1=Filled, Property 1=Note, Property 1=Note P, Property 1=Pressing |
| `Voucher` | COMPONENT | — |

_Resolve components by their exact name (ids renumber on sync)._

## Icons

_2 icons (icon-set) — represented in bulk, not as individual components._

Sample: `Icon`, `Icon fill`

## Styles

### Text styles

- `Body 14px/Medium`
- `Body 14px/Regular`
- `Body 16px/Light`
- `Body 16px/Medium`
- `Body 16px/Regular`
- `Body 16px/Semibold`
- `Headline/Bold`
- `Headline1/Bold`
- `Headline1/Semibold`
- `Small text/Medium`
- `Small text/Regular`
- `Subtitle/Semibold`
- `Title1/Bold`
- `Title1/Medium`

### Paint styles

- `Bg/Button`
- `Brand 3.0/Accent Yellow`
- `Brand 3.0/Blue Violet`
- `Brand 3.0/Border Default`
- `Brand 3.0/Ink Muted`
- `Brand 3.0/Ink Primary`
- `Brand 3.0/Ink Secondary`
- `Brand 3.0/Primary Gold`
- `Brand 3.0/Royal Indigo`
- `Brand 3.0/Status Error`
- `Brand 3.0/Status Info`
- `Brand 3.0/Status Success`
- `Brand 3.0/Status Warning`
- `Brand 3.0/Surface Canvas`
- `Brand 3.0/Surface Subtle`
- `Brand 3.0/Tint Gold`
- `Brand 3.0/Tint Indigo`
- `Gradient/GO Blue-Violet`
- `Gradient/GO Yellow`
- `Gray/1`
- `Gray/2`
- `Gray/3`
- `Gray/4`
- `Gray/5`
- `Line/1`
- `Primary/Black`
- `Primary/White`
- `Primary/Yellow`
- `Secondary/P1`
- `Secondary/P2`
- `Secondary/Y1`
- `Secondary/Y2`

## Ledger

- in 144 (82 variables, 62 nodes) = written 142 (82 tokens, 60 components) + excluded 2 + pending 0
- excluded by reason: classified-icon 2
- classified by heuristic: icon-name 2, first-segment-category 29

### Existing screens (frames)

- `T3.2025`: 13 frame(s), 13 built from instances
- `Design`: 111 frame(s), 111 built from instances

### Component links

- **Component → token links:** 60 sensed, 0 not-sensed; 283 bound variable(s) linked to tokens

