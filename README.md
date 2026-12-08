# GOCheap Design System & Ontology (`design:os`)

Kho lưu trữ chuẩn hóa Design System, kiến trúc luồng ứng dụng và đồ thị Ontology của **GOCheap** (`CÔNG TY CỔ PHẦN GOCHEAP` · MSDN `0110738576`), đồng bộ hai chiều với file Figma [`GOCheap - Audit by JANG`](https://www.figma.com/design/QarTNDdfB5mXzRYE4JfKbY/GOCheap---Audit-by-JANG) (`QarTNDdfB5mXzRYE4JfKbY`).

## Bắt đầu nhanh theo vai trò (Start Here)

| Vai trò | Bắt đầu tại đâu | Mục tiêu |
|---|---|---|
| **Owner · PM · Designer · Dev** | [`docs/OWNER-WALKTHROUGH.md`](docs/OWNER-WALKTHROUGH.md) | Walkthrough từng bước từ **Step 0 → Step 9**: cài đặt, đọc Figma, tra cứu Ontology, sửa token/màn hình, kiểm định, tái hiện toolchain và giao việc cho AI |
| **AI Agents (Claude · Codex · Cursor · Antigravity)** | [`CLAUDE.md`](CLAUDE.md) & [`docs/AI-AGENT-GUIDE.md`](docs/AI-AGENT-GUIDE.md) | Boot sequence bắt buộc, thứ tự ưu tiên luật Brand 3.0 + BCT/BCA, bảng Source vs Derived, Playbooks A–E và gates |
| **Kiến trúc sư Hệ thống** | [`docs/ontology-map.md`](docs/ontology-map.md) | Sơ đồ Mermaid & ảnh chụp đồ thị tri thức `377` nodes · `1,061` links (`0` unresolved) |
| **Danh mục Thành phần UI** | [`docs/components.md`](docs/components.md) & [`docs/figma-component-registry.md`](docs/figma-component-registry.md) | Đặc tả `60` Figma components đã niêm phong & đối chiếu token sử dụng |
| **Toolchain `design:os` & Skills mở rộng** | [`docs/TOOLCHAIN-AND-SKILLS.md`](docs/TOOLCHAIN-AND-SKILLS.md) | Kiểm kê toàn bộ CLI/plugin/script tái hiện repo từ con số 0, kèm gợi ý [`gstack`](https://github.com/garrytan/gstack) & Mobile Design Skills (React Native/Expo, SwiftUI, Flutter) |

## Chỉ số hệ thống đã niêm phong

- **Figma SSOT:** Trang `Design System` (`42:31292`, 6 section `00..05`), `43` Primitives + `39` Semantic Variables, `14` Text Styles `100% Be Vietnam Pro`, `32` Paint Styles.
- **Màn hình Brand 3.0 trên Figma:** `124` screens (`T3.2025`: `13` · `Design`: `111`, gồm `20` màn `Đăng nhập` component-driven) thuộc `2` apps (`customer`: `116` · `driver`: `8`) và `15` features.
- **Tokens & Registry:** `117` DTCG tokens (`44` roles, `0` gaps; `11` cặp + `1` hover WCAG PASS) · `60` registered components (`52` gắn biến trực tiếp) + `2` icon masters (`Icon`, `Icon fill`).
- **Ontology (`design/knowledge/ontology.json`):** `377` nodes · `1,061` links (`uses-component: 489`, `consumes-token: 283`, `belongs-to: 141`, `governs: 132`, `constrains: 16` — `0` unresolved).
- **Tuân thủ Brand 3.0 & Pháp lý (BCT · BCA):** Chỉ 3 dịch vụ (`Lái xe hộ`, `Xe sân bay`, `Xe hợp đồng`), `Đặt trước 30–60 phút`, checkbox DLCN mặc định `Checked=False`, che SĐT `09xx xxx 141`, nhắc xóa GPS thô sau 90 ngày, `Hủy chuyến (Miễn phí)`, hotline `024 7300 0636` / `hotro@gocheap.vn`.

## Cài đặt & Kiểm tra trong 60 giây

```bash
git clone https://github.com/jangtrinh/gocheap.git && cd gocheap
npm install -g ease-design   # cung cấp CLI `ui` (tham chiếu 0.8.0)
ui init --all                # đồng bộ adapter AI theo máy hiện tại

ui onboard --cwd .
ui ds status --dir .
ui ds a11y --dir .
ui ontology lint --dir .
ui ontology query "Lái xe hộ" --dir .
```

## Cấu trúc thư mục chính

```text
├── CLAUDE.md                        # Entry point ngắn gọn cho AI Agents
├── AGENTS.md                        # Adapter & template hashes của ease-design (`ui init`)
├── .project-agent.md                # Guard vận hành Figma & luật dự án GOCheap
├── CONTEXT.md                       # 14 thuật ngữ miền GOCheap (Domain Glossary)
├── CONVENTIONS.md                   # Quy ước đo từ Figma canvas (23% tokenized, 59% auto-layout)
├── docs/
│   ├── OWNER-WALKTHROUGH.md         # Hướng dẫn toàn tập Step 0 -> Step 9 cho người & team
│   ├── AI-AGENT-GUIDE.md            # Runbook kỹ thuật & Playbooks cho AI của Owner
│   ├── TOOLCHAIN-AND-SKILLS.md      # Tái hiện toolchain design:os & gợi ý gstack / Mobile Skills
│   ├── ontology-map.md              # Bản đồ kiến trúc Ontology (Mermaid + bảng số liệu)
│   ├── components.md                # Tài liệu 60 components (từ `ui ds docs`)
│   └── figma-component-registry.md  # Quy chuẩn phân loại master trên Figma
├── design/
│   ├── tokens.source.json           # Nguồn sinh tokens (`scripts/build_gocheap_ds.mjs`)
│   ├── design.tokens.json           # 117 DTCG tokens đã niêm phong (DERIVED)
│   ├── component-registry.json      # 60 components đã niêm phong (DERIVED)
│   ├── soul.md                      # 10 quy tắc Brand 3.0 & BCT/BCA đã phê chuẩn
│   ├── principles.md / .json        # 7 nguyên tắc kiểm định (`P1..P7`)
│   ├── flow.json                    # Đồ thị luồng 12 flow screens, 3 entry points
│   ├── patterns/                    # 5 UX patterns tái sử dụng
│   ├── guidelines/                  # Hướng dẫn chia file (còn 9 slot OPEN_QUESTION chờ Owner chốt)
│   └── knowledge/                   # `ontology.json`, `screens.meta.json`, `flow-screen-map.json`, `rulings.json`
├── scripts/
│   ├── build_gocheap_ds.mjs         # Generator DTCG token source
│   └── enrich_ds_ontology.mjs       # Bridge gắn VariableIDs & frames sạch vào `ds.json`
└── plans/
    ├── 01-figma-ds-onboard/         # Script `01..09` & PNG trước/sau gom DS về 1 trang
    ├── 02-screen-migration/         # Script `10..19` & PNG trước/sau migrate 111 màn hình
    └── 03-auth-component-rebuild/   # Script `20..26` & PNG rebuild 20 màn Đăng nhập component-driven + edge cases
```
