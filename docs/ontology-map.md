# GOCheap Design Ontology Map

Kiến trúc đồ thị tri thức thiết kế (`design-os-ontology/1`) kết nối toàn bộ hệ thống Brand Book 3.0, tuân thủ BCT (`Luật TMĐT 122/2025`, `NĐ 248/2026`) và BCA PDPL (`Luật BVDLCN 91/2025`, `NĐ 356/2025`) cho 124 màn hình Figma của GOCheap.

## Tổng quan thực thể & Nguồn chân lý

| Lớp đồ thị | Nguồn dữ liệu (SSOT) | Số lượng | Vai trò |
|---|---|---:|---|
| **Project** | `design/soul.md` + `CONVENTIONS.md` | 1 | Gốc dự án (`project:root`) |
| **Apps** | `design/knowledge/screens.meta.json` | 2 | `customer` (116 màn hình) · `driver` (8 màn hình) |
| **Features** | `design/knowledge/screens.meta.json` | 15 | 12 miền Khách hàng · 3 miền Tài xế |
| **IA Flow** | `design/flow.json` + `design/knowledge/flow-screen-map.json` | 12 flow screens | 3 entry points · 124 màn hình ánh xạ 1:1 |
| **Screens** | `design/ds.json` (`sensed-raw.json`) | 124 | `T3.2025` (13) · `Design` (111, gồm `Đăng nhập` 20 màn component-driven) |
| **Patterns** | `design/patterns/*.md` | 5 | Mẫu luồng đặt chuyến, tuân thủ, thanh toán, dịch vụ, tài xế |
| **Principles** | `design/principles.md` -> `design/principles.json` | 7 | `P1..P7` với `Yields when` và `Test` có thể kiểm chứng |
| **Rulings** | `design/knowledge/rulings.json` | 9 | `R-001..R-009` (`global`, theo `app` và theo `feature`) |
| **Domain Glossary** | `CONTEXT.md` | 14 | Thuật ngữ nghiệp vụ không trùng tên node |
| **Components** | `design/component-registry.json` | 60 | Thành phần Figma đã niêm phong (`52` gắn biến trực tiếp) |
| **Tokens** | `design/design.tokens.json` | 117 | DTCG tokens (màu, chữ `Be Vietnam Pro`, lưới `4px`, bo góc) |
| **Rules** | `design/soul.md` + `design/conventions.json` | 16 | 10 quy tắc Brand/Compliance đã phê chuẩn + 6 quy tắc đo từ canvas (`tokenizedPct: 23%`, `autoPct: 59%`) |
| **Gates** | `design:os` kernel gates | 7 | 7 họ cổng kiểm định hệ thống |

## Ảnh chụp niêm phong (`design/knowledge/ontology.json`)

- **Tổng thực thể:** `377` nodes (`1` project · `2` apps · `15` features · `124` screens · `60` components · `117` tokens · `16` rules · `7` principles · `9` rulings · `5` patterns · `14` terms · `7` gates)
- **Tổng liên kết:** `1,061` edges (`0` unresolved trên toàn bộ 5 loại cạnh hoạt động)

| Loại cạnh (`link`) | Số lượng | Unresolved | Nghĩa |
|---|---:|---:|---|
| `uses-component` | 489 | 0 | `124` màn hình Figma tham chiếu instance tới `60` components niêm phong |
| `consumes-token` | 283 | 0 | Components dùng variables thuộc `Primitives` & `Semantic` (`design.tokens.json`) |
| `belongs-to` | 141 | 0 | Phân cấp `Project <- Apps <- Features <- 124 Screens` |
| `governs` | 132 | 0 | `9` rulings + `7` principles + `5` patterns chi phối app/feature/component/token |
| `constrains` | 16 | 0 | `16` rules từ `soul.md` & `conventions.json` ràng buộc thiết kế |

> Lưu ý tồn đọng nhỏ không chặn gate: `2` legacy component chưa gắn màn (`Component 1/Mess`, `Membership`), `14` thuật ngữ `CONTEXT.md` chủ ý tránh trùng tên node (`defines: 0`), và `74` token hệ thống/spacing/type thuần chưa bind trực tiếp qua Figma color/radius variables (`orphan`).

## Đồ thị liên kết Ontology

```mermaid
flowchart TD
  PROJ["project:root (GOCheap)"]

  APP_C["app:customer (116 screens)"]
  APP_D["app:driver (8 screens)"]

  PROJ -->|belongs-to| APP_C
  PROJ -->|belongs-to| APP_D

  subgraph F_C["Customer Features (12)"]
    FC_HOME["Trang chủ (8)"]
    FC_AUTH["Đăng nhập (20)"]
    FC_LXH["Lái xe hộ (20)"]
    FC_XSB["Xe sân bay (11)"]
    FC_XHD["Xe hợp đồng (10)"]
    FC_LOC["Nhập địa điểm (7)"]
    FC_PAY["Thanh toán (2)"]
    FC_TRP["Chuyến đi (3)"]
    FC_NTF["Thông báo (3)"]
    FC_ACC["Tài khoản (10)"]
    FC_PRM["Khuyến mãi (7)"]
    FC_MEM["Gói Hội viên (15)"]
  end

  subgraph F_D["Driver Features (3)"]
    FD_HOME["Tài xế - Trang chủ (1)"]
    FD_ACC["Tài xế - Nhận chuyến (2)"]
    FD_SET["Tài xế - Xe & Cài đặt (5)"]
  end

  APP_C -->|belongs-to| F_C
  APP_D -->|belongs-to| F_D

  FLOW["IA Flow: design/flow.json (12 flow screens)"]
  MAP["flow-screen-map.json (124 screens -> 12 flowScreenId)"]
  SCR["124 Figma Screens (T3.2025: 13 + Design: 111)"]
  PAT["5 Patterns (design/patterns/*.md)"]
  CMP["60 Components (component-registry.json)"]
  TOK["117 Tokens (design.tokens.json)"]

  F_C --> MAP
  F_D --> MAP
  FLOW --> MAP
  MAP --> SCR
  SCR -->|uses-component| CMP
  PAT -->|references| CMP
  PAT -->|references| TOK
  CMP -->|consumes-token| TOK

  PRIN["7 Principles (P1..P7)"]
  RUL["9 Rulings (R-001..R-009)"]
  CTX["CONTEXT.md (14 Domain Terms)"]

  PRIN -->|governs| PAT
  PRIN -->|governs| CMP
  PRIN -->|governs| TOK
  RUL -->|governs| PROJ
  RUL -->|governs| APP_C
  RUL -->|governs| APP_D
  RUL -->|governs| F_C
  RUL -->|governs| F_D
  RUL -->|governs| CMP
  RUL -->|governs| TOK
  CTX -.->|defines domain context| PROJ
```

## Phân bổ 124 màn hình theo App & Flow

| App | Feature | Screens | Flow Screen ID chính |
|---|---|---:|---|
| `customer` | `Trang chủ` | 8 | `home-customer` |
| `customer` | `Đăng nhập` | 20 | `auth-login` |
| `customer` | `Lái xe hộ` | 20 | `service-laixeho` |
| `customer` | `Xe sân bay` | 11 | `service-xesanbay` |
| `customer` | `Xe hợp đồng` | 10 | `service-xehopdong` |
| `customer` | `Nhập địa điểm` | 7 | `service-laixeho` |
| `customer` | `Thanh toán` | 2 | `payment-checkout` |
| `customer` | `Chuyến đi` | 3 | `trips-history` |
| `customer` | `Thông báo` | 3 | `notifications-inbox` |
| `customer` | `Tài khoản` | 10 | `account-profile` |
| `customer` | `Khuyến mãi` | 7 | `payment-checkout` |
| `customer` | `Gói Hội viên` | 15 | `membership-packages` / `payment-checkout` |
| `driver` | `Tài xế - Trang chủ` | 1 | `driver-home` |
| `driver` | `Tài xế - Nhận chuyến` | 2 | `driver-accept-trip` |
| `driver` | `Tài xế - Xe & Cài đặt` | 5 | `driver-home` |

## Quy tắc quản trị & Kiểm tra tự động

1. **Tính toàn vẹn màn hình (`screens.meta.json` & `flow-screen-map.json`):** 100% ánh xạ 1:1 với 124 khung hình đang chạy trên Figma (`design/ds.json`), không trùng `figmaId`, không chứa thuật ngữ bị cấm trong `design/soul.md`.
2. **Kiểm tra luồng (`ui flow lint design/flow.json`):** `0` lỗi, `0` cảnh báo; mọi màn hình trong `flow.json` đều gắn `artifact` chính và các chuyển trạng thái chính gắn `source` từ `component-registry.json`.
3. **Kiểm tra nguyên tắc & quy tắc (`ui design principles-index` & `ui knowledge lint`):** đồng bộ `design/principles.md` ↔ `design/principles.json`; mọi tham chiếu thành phần, token, pattern và đường dẫn `source[]` đều tồn tại xác thực.
4. **Tính sạch khi dựng đồ thị (`ui ontology build`):** thuật ngữ trong `CONTEXT.md` đặt tên miền rõ ràng, không gây xung đột `inferred-links`, mọi `governs` link từ `R-001..R-009` và `P1..P7` phân giải đầy đủ (`0` unresolved).
