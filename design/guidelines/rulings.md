# Rulings

Owner rulings that bind the whole library. Each one is a decision: follow it, do not re-litigate it.

## component-reuse

<!-- ds-guidelines:generated id=rulings.component-reuse sha=3af90784ef4d -->
- **R-002** — Replace legacy button variants (`component:Button`, `component:Button/Primary Orange`, `component:Button/Secondary Indigo`) with `component:Brand 3.0 / Button`, pairing `token:color.primary` (`#F9A11B`) with `token:color.primary-foreground` (`#000000`, never `#FFFFFF`) and `token:color.secondary` (`#47118D`) with `token:color.secondary-foreground` (`#FFFFFF`). (since 2026-12-08; source: design/soul.md)
<!-- /ds-guidelines:generated -->

## naming-language

<!-- ds-guidelines:generated id=rulings.naming-language sha=44de171775e1 -->
- **R-001** — Expose only the three official GOCheap services (`Lái xe hộ`, `Xe sân bay`, `Xe hợp đồng`) and standard lead time `Đặt trước 30–60 phút` using `component:Dịch vụ`, `component:Loại dịch vụ`, `component:Service`, and `pattern:service-selector-card`; never use unapproved ride-hailing or rideshare terminology prohibited in `design/soul.md`. (since 2026-12-08; source: design/soul.md)
<!-- /ds-guidelines:generated -->

## section-layout

<!-- ds-guidelines:generated id=rulings.section-layout sha=fd93eac0d859 -->
- **R-008** — Every screen frame uses Auto Layout on the 4px spacing scale (`token:spacing.1`, `token:spacing.2`, `token:spacing.3`, `token:spacing.4`, `token:spacing.6`), `token:font.sans` (`Be Vietnam Pro`), `token:color.muted-foreground` (`#5E5E5E` instead of `#7F7F7F`), and the four declared radii (`token:radius.sm`, `token:radius.md`, `token:radius.lg`, `token:radius.pill`). (since 2026-12-08; source: design/soul.md)
<!-- /ds-guidelines:generated -->
