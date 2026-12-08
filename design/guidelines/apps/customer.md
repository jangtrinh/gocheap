# Rulings — customer

Owner rulings that bind this app only.

## forms-inputs

<!-- ds-guidelines:generated id=rulings.forms-inputs sha=2552f4f6459d -->
- **R-005** — Data-collection and authentication forms require `component:Brand 3.0 / Consent Checkbox` (`Checked=False` default) or `component:Compliance/Consent Checkbox (Unchecked)` alongside `component:Compliance/Sensitive Data Banner` (`token:color.info-surface`, `token:color.info`) and `component:Text Fields` / `component:Input`, following `pattern:compliance-consent-notice` under BCA PDPL (`Luật BVDLCN 91/2025`, `NĐ 356/2025`). (since 2026-12-08; source: design/soul.md)
<!-- /ds-guidelines:generated -->

## screen-composition

<!-- ds-guidelines:generated id=rulings.screen-composition sha=db74f374e688 -->
- **R-006** — Service booking flows follow `pattern:booking-flow` and `pattern:service-selector-card`, composing `component:Pick up location`, `component:Airport`, `component:Finding-Driver`, `component:Driver`, `component:Compliance/Verified Driver Badge`, and masked phone numbers (`09xx xxx 141`), with `token:color.service-airport` (`#9968D8`) reserved for `Xe sân bay`. (since 2026-12-08; source: design/soul.md)
<!-- /ds-guidelines:generated -->

## shell-chrome

<!-- ds-guidelines:generated id=rulings.shell-chrome sha=0b517859efa4 -->
- **R-003** — Customer app top-level destinations use `component:System/StatusBar iOS`, `component:Nav/App Header`, `component:Brand/Logo GOCheap`, and `component:Nav/Bottom Customer` over `token:color.background`, replacing unstandardized `component:Bottom navigation` instances. (since 2026-12-08; source: design/component-registry.json)
<!-- /ds-guidelines:generated -->

## status-vocabulary

<!-- ds-guidelines:generated id=rulings.status-vocabulary sha=07fc3c12ff7d -->
- **R-007** — Checkout, receipts, and trip history use `component:Status`, `component:History`, `component:Complete info`, `component:Method`, `component:Method logo`, and `pattern:payment-method-picker` with semantic feedback (`token:color.success`, `token:color.warning`, `token:color.destructive`), free cancellation label `Hủy chuyến (Miễn phí)`, and `component:Compliance/Legal Entity Strip`. (since 2026-12-08; source: design/soul.md)
<!-- /ds-guidelines:generated -->
