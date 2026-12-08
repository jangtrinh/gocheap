# Hướng dẫn Vận hành Toàn diện GOCheap Design System (Từ Step 0 → Step 9)

> Tài liệu này dành cho **Owner, PM, Designer và Kỹ sư của GOCheap** — đi từng bước từ cài đặt lần đầu cho tới quy trình thiết kế, code giao diện, kiểm định tuân thủ Brand Book 3.0 · BCT · BCA và giao việc cho AI.
>
> Nếu bạn là **AI Coding/Design Agent**, hãy đọc [`CLAUDE.md`](../CLAUDE.md) và [`docs/AI-AGENT-GUIDE.md`](./AI-AGENT-GUIDE.md).

---

## Step 0 · Bức tranh tổng thể (3 phút)

Hệ thống Design System của GOCheap vận hành theo mô hình **hai đầu đồng bộ (Dual-Head SSOT)**:

1. **Đầu Figma (Visual SSOT):** [`GOCheap - Audit by JANG`](https://www.figma.com/design/QarTNDdfB5mXzRYE4JfKbY/GOCheap---Audit-by-JANG) (`fileKey: QarTNDdfB5mXzRYE4JfKbY`) — nơi Designer thiết kế component và màn hình.
2. **Đầu Repo này (`design:os` SSOT):** Kho tri thức máy đọc được để Developer và AI **tra cứu token, component, luồng nghiệp vụ, quy tắc pháp lý và kiểm định tự động** trước khi xuất code.

### Quy mô hiện tại đã niêm phong trên `main`

| Lớp dữ liệu | Số lượng thực tế | Tệp nguồn chân lý |
|---|---:|---|
| **Màn hình Figma Brand 3.0** | **124** (`T3.2025`: 13 · `Design`: 111, gồm `20` màn `Đăng nhập`) | [`design/knowledge/screens.meta.json`](../design/knowledge/screens.meta.json) |
| **Ứng dụng & Miền tính năng** | **2 apps** (`customer`: 116 · `driver`: 8) · **15 features** | [`docs/ontology-map.md`](./ontology-map.md) |
| **IA Flow màn hình** | **12** flow screens · **3** entry points (ánh xạ 1:1 đủ 124 màn) | [`design/flow.json`](../design/flow.json), [`design/knowledge/flow-screen-map.json`](../design/knowledge/flow-screen-map.json) |
| **Component đã đăng ký** | **60** components (`52` gắn variable tokens) + **2** icon masters (`Icon`, `Icon fill`) | [`design/component-registry.json`](../design/component-registry.json), [`docs/components.md`](./components.md) |
| **Design Tokens (DTCG)** | **117** tokens (`44` semantic roles, `0` role gaps) | [`design/design.tokens.json`](../design/design.tokens.json) |
| **Ontology Graph** | **377** nodes · **1,061** links (`0` unresolved trên 5 cạnh hoạt động) | [`design/knowledge/ontology.json`](../design/knowledge/ontology.json) |
| **Quản trị & Quy tắc** | **1** Soul · **7** Principles · **9** Rulings · **5** Patterns · **14** Terms | [`design/soul.md`](../design/soul.md), [`design/principles.md`](../design/principles.md), [`design/knowledge/rulings.json`](../design/knowledge/rulings.json) |

### 6 Quy tắc sống còn (Brand Book 3.0 + Luật BCT · BCA)

- **Dịch vụ chính thức (chỉ 3):** `Lái xe hộ`, `Xe sân bay`, `Xe hợp đồng` với khung thời gian đặt trước chuẩn **`Đặt trước 30–60 phút`**. Cấm tuyệt đối dùng `Taxi`, `Xe ghép`, `DriverX`, `Lorem ipsum`.
- **Phông chữ duy nhất:** `100% Be Vietnam Pro` (cấm `Plus Jakarta Sans`, `Gopher Display`, `DM Serif Display`, `SF Pro` trên copy sản phẩm).
- **Hệ màu & Tương phản WCAG AA/AAA:**
  - `GO Yellow Gold` (`#F9A11B`) + chữ ĐEN `#000000` (`10.1:1`) — CTA chính & dịch vụ `Lái xe hộ`. **Tuyệt đối không đặt chữ trắng trên nền vàng.**
  - `GO Royal Indigo` (`#47118D`) + chữ TRẮNG `#FFFFFF` (`12.1:1`) — bề mặt tin cậy, CTA phụ quan trọng & `Xe hợp đồng`.
  - `GO Blue-Violet` (`#9968D8`) — điểm nhấn dịch vụ `Xe sân bay`.
  - Chữ phụ tối thiểu dùng `#5E5E5E` (`6.5:1`), không dùng `#7F7F7F`.
- **Pháp nhân & Liên hệ (Luật TMĐT 122/2025, NĐ 248/2026 - BCT):** `CÔNG TY CỔ PHẦN GOCHEAP · MSDN: 0110738576 · Hotline: 024 7300 0636 · Email: hotro@gocheap.vn · gocheap.vn`, huy hiệu `Đã xác minh GPLX & Lý lịch tư pháp`, chính sách `Hủy chuyến (Miễn phí)`.
- **Bảo vệ dữ liệu cá nhân (Luật BVDLCN 91/2025, NĐ 356/2025 - BCA):** Checkbox đồng ý **không bao giờ tích sẵn** (`Checked=False`), hiển thị thông báo **dữ liệu GPS thô tự động xóa sau 90 ngày**, và che số điện thoại dạng `09xx xxx 141`.

---

## Step 1 · Cài đặt môi trường từ con số 0 (5 phút)

Thực hiện trên macOS / Linux (yêu cầu Node.js `>= 20`, Git đã cấu hình):

```bash
# 1. Clone repo về máy
git clone https://github.com/jangtrinh/gocheap.git
cd gocheap

# 2. Cài design:os CLI (gói npm `ease-design`, cung cấp lệnh `ui`)
npm install -g ease-design
ui --version   # bản tham chiếu: 0.8.0

# 3. Đồng bộ đường dẫn runtime cho AI tools trên máy của bạn
ui init --all
```

> **Lưu ý khi chạy `ui init --all`:** Lệnh này sẽ cập nhật đường dẫn cài đặt cục bộ của `ease-design` bên trong `AGENTS.md`, `.claude/`, `.agent/` khớp với máy của bạn (không cần commit nếu chỉ khác đường dẫn thư mục cài npm global).

### Kiểm tra sức khỏe toàn hệ thống (30 giây)

```bash
ui onboard --cwd .
ui ds status --dir .
ui ds a11y --dir .
ui ds soul check --dir .
ui ontology lint --dir .
```

Kết quả mong đợi: tất cả exit `0`, `onboard` báo `ready: true`, `ds status` hiện `117 tokens · 60 components`, `ds a11y` báo `11 pairs + 1 state pair PASS`.

---

## Step 2 · Làm chủ File Figma `GOCheap - Audit by JANG`

Mở file Figma: [`GOCheap - Audit by JANG`](https://www.figma.com/design/QarTNDdfB5mXzRYE4JfKbY/GOCheap---Audit-by-JANG)

### Cấu trúc các Page trong Figma

| Page Figma | Node ID | Nội dung & Quy tắc sử dụng |
|---|---:|---|
| **`Design System`** | `42:31292` | **Trang DS duy nhất** chứa toàn bộ `62` masters (`60` components đã đăng ký + `2` icon masters `Icon`, `Icon fill`) chia thành 6 section (`00` → `05`) |
| `T3.2025` | `410:16684` | `13` màn hình luồng mới (đã migrate sang Brand 3.0 & `Be Vietnam Pro`) |
| `Design` | `0:1` | `111` màn hình chính của Customer & Driver App (đã migrate sang Brand 3.0, gồm `20` màn `Đăng nhập` component-driven) |
| `Archive` | `22:12497` | `22` màn hình lưu trữ tham khảo lịch sử (không dùng làm nguồn thiết kế mới) |
| `Cover` | `58:33893` | Ảnh bìa tài liệu Figma |

### 6 Section bên trong trang `Design System` (`42:31292`)

1. **`00 · Cover & AI Manifest`**: Thẻ `_AI MANIFEST` (`5009:16568`) ghi quy tắc Brand 3.0 + BCT/BCA ngay trên canvas để cả Designer lẫn AI đọc tức thì.
2. **`01 · Foundations (Tokens & Typography)`**: Swatch màu gắn Variable, 14 Text Styles `100% Be Vietnam Pro`, thang Spacing (`4px`) & Radius (`4` bước).
3. **`02 · Brand 3.0 & Compliance UI Kit`**: Component chuẩn mới — `Brand 3.0 / Button` (`9` variants), `Brand 3.0 / Consent Checkbox` (`5` variants, mặc định `Checked=False`), `Brand 3.0 / Text Field` (`10` variants), nhóm `Auth/*` (`Language Switcher`, `Back Bar`, `Benefit Row`, `OTP Digit Box`, `OTP Input Group`, `Gender Option`, `Illustration`, `Feedback Banner`, `Modal Dialog`), nhóm `System/*` (`Home Indicator iOS`, `iOS Numeric Keyboard`), `Compliance/Sensitive Data Banner`, `Compliance/Verified Driver Badge`, `Compliance/Legal Entity Strip`, `Nav/*`.
4. **`03 · Icons`**: Bộ icon (`Icons`, `Icons / T3.2025`, `Icon`, `Icon fill`, `Back`, `Menu icon`).
5. **`04 · Core Components (Active Library)`**: `29` active components/sets (`Dịch vụ`, `Loại dịch vụ`, `Pick up location`, `Airport`, `Finding-Driver`, `Driver`, `Method`, `Method logo`, `Status`, `History`, `Popup`, v.v.).
6. **`05 · Legacy & Archive (Reference Only)`**: Các master cũ (`Color`, `Typography`, `Kit Header`, `Membership`, `Component 1/Mess`) giữ lại để tham chiếu không làm gãy lịch sử.

### Variables & Styles đã gắn trên Figma

- **Collections:** `Primitives` (`43` variables: `30` color, `9` spacing `4..48`, `4` radius `4/8/12/9999`) và `Semantic` (`39` aliased color variables).
- **Text Styles:** `14` styles — `100% Be Vietnam Pro` (`Light`, `Regular`, `Medium`, `SemiBold`, `Bold`), line-height theo bội `4px`.
- **Paint Styles:** `32` styles (`16` legacy styles đã bind variable + `16` `Brand 3.0/*` styles bind variable).

---

## Step 3 · Kết nối `figma-agent` Plugin (khi cần AI đọc hoặc sửa Figma trực tiếp)

Chỉ cần bước này nếu bạn muốn cho AI agent thao tác trực tiếp lên canvas Figma qua bridge:

1. Clone & build CLI + Figma plugin từ repo [`design-os-figma-plugin`](https://github.com/jangtrinh/design-os-figma-plugin) (cung cấp lệnh `figma-agent`; lưu ý cài từ GitHub source chứ không qua npm — xem chi tiết tại [`docs/TOOLCHAIN-AND-SKILLS.md`](./TOOLCHAIN-AND-SKILLS.md#step-a--cài-đặt-đủ-cả-hai-cli-trên-máy-mới-macos--linux)).
2. Mở Figma Desktop → mở file `GOCheap - Audit by JANG` → chạy plugin kết nối broker.
3. Kiểm tra kết nối:
   ```bash
   figma-agent status --peek
   ```

### 3 Quy tắc an toàn bắt buộc khi chạy `figma-agent`

1. **Luôn truyền cờ `--file`:** `figma-agent <command> --file "GOCheap - Audit by JANG" ...` để không bao giờ bắn nhầm lệnh sang tab Figma khác đang mở cùng broker.
2. **Bảo vệ đầu script `exec-js`:** Mọi script JS chạy qua `figma-agent exec-js` phải bắt đầu bằng:
   ```js
   if (figma.root.name !== "GOCheap - Audit by JANG") throw new Error("Wrong file: " + figma.root.name);
   ```
3. **Chạy tuần tự (Sequential):** Không chạy 2 lệnh `figma-agent` song song cùng lúc; luôn export PNG hậu kiểm sau khi sửa canvas.

---

## Step 4 · Tra cứu Ontology & Kiến trúc trước khi thiết kế hoặc code

Trước khi làm bất kỳ tính năng nào (ví dụ `Lái xe hộ`, `Xe sân bay`, `Thanh toán`, `Tài xế - Nhận chuyến`), hãy hỏi **Ontology** để nhận trọn gói ngữ cảnh chuẩn xác chỉ trong 1 giây:

```bash
# Lấy toàn bộ rules, patterns, components, tokens, rulings và danh sách màn hình liên quan
ui ontology query "Lái xe hộ" --dir .
ui ontology query "Thanh toán" --dir .

# Liệt kê hoặc tra cứu chi tiết từng component trong registry
ui registry list --json
ui registry lookup "Brand 3.0 / Button" --json
ui registry lookup "Compliance/Consent Checkbox (Unchecked)" --json

# Lấy ngữ cảnh đầy đủ gồm token CSS/theme & soul cho code UI
ui ds context --strict --with-theme --dir .
```

### Đọc nhanh bản đồ tri thức theo đúng vai trò

| Nếu bạn đang làm việc với... | Hãy mở tài liệu tương ứng |
|---|---|
| Bức tranh tổng thể liên kết App ↔ Feature ↔ Flow ↔ Screen ↔ Component ↔ Token | [`docs/ontology-map.md`](./ontology-map.md) |
| Danh sách đủ 124 màn hình (Figma ID, Page, App, Feature, trạng thái tuân thủ) | [`design/knowledge/screens.meta.json`](../design/knowledge/screens.meta.json) |
| Luồng chuyển màn & entry point của Customer/Driver app | [`design/flow.json`](../design/flow.json) & [`design/knowledge/flow-screen-map.json`](../design/knowledge/flow-screen-map.json) |
| Mẫu thiết kế tái sử dụng (Booking, Service Card, Payment Picker, Compliance Consent, Driver Trip Lifecycle) | [`design/patterns/`](../design/patterns/) |
| 7 Nguyên tắc kiểm chứng được (`P1..P7`) & 9 Quyết định chủ sở hữu (`R-001..R-009`) | [`design/principles.md`](../design/principles.md) & [`design/knowledge/rulings.json`](../design/knowledge/rulings.json) |
| Bảng thuật ngữ miền GOCheap (14 khái niệm chuẩn + từ cần tránh) | [`CONTEXT.md`](../CONTEXT.md) |
| Quy ước đo được trực tiếp từ 11 section canvas (`CONVENTIONS.md`) | [`CONVENTIONS.md`](../CONVENTIONS.md) |

---

## Step 5 · 4 Quy trình Vận hành Hàng ngày (Daily Workflows)

### 5A · Khi muốn thêm hoặc sửa Design Token

> **Nguyên tắc vàng:** KHÔNG sửa tay `design/design.tokens.json`. Luôn sửa nguồn sinh token và cho CLI niêm phong lại.

```bash
# 1. Sửa scripts/build_gocheap_ds.mjs (hoặc design/tokens.source.json) rồi sinh lại source
node scripts/build_gocheap_ds.mjs

# 2. Import & niêm phong token + giữ nguyên component registry hiện hành
ui ds import design/tokens.source.json --dir . --name gocheap \
  --registry design/component-registry.json --force --json

# 3. Kiểm tra tương phản & cập nhật tài liệu + đồ thị
ui ds a11y --dir .
ui ds docs --dir . --out design/DESIGN.md && cp design/DESIGN.md docs/components.md
ui ds guidelines build --dir . --json
ui ontology build --dir . --json
```

### 5B · Khi Designer sửa hoặc thêm màn hình trên Figma → Đồng bộ về Repo

1. **Thiết kế đúng chuẩn trên Figma:** Chỉ dùng components trong section `02 · Brand 3.0 & Compliance UI Kit` / `03` / `04` của trang `Design System`, gắn Fill/Radius bằng Variables (`Primitives`/`Semantic`), Font `Be Vietnam Pro`, không đặt chữ trắng lên nền vàng, checkbox DLCN mặc định chưa tích.
2. **Nếu thêm component master mới:** Đặt vào đúng section `02` hoặc `04` trên trang `Design System` và cập nhật [`docs/figma-component-registry.md`](./figma-component-registry.md).
3. **Nếu thêm frame màn hình mới trên `Design` hoặc `T3.2025`:** Khai báo screen mới vào [`design/knowledge/screens.meta.json`](../design/knowledge/screens.meta.json) và ánh xạ sang `flowScreenId` trong [`design/knowledge/flow-screen-map.json`](../design/knowledge/flow-screen-map.json).
4. **Chạy pipeline đồng bộ về repo local:**

```bash
# Quét DS thô từ Figma (read-only)
figma-agent scan-design-system --read-only --file "GOCheap - Audit by JANG" --out design/ds.raw.json

# Thu thập bindings & instance trên 124 frames màn hình (cập nhật script 19 nếu đổi trang)
figma-agent exec-js plans/02-screen-migration/scripts/19-sense-post-migration.js --file "GOCheap - Audit by JANG" > plans/02-screen-migration/sensed-raw.json

# Làm giàu design/ds.json (boundVariables là mảng VariableID, frames sạch unresolved)
node scripts/enrich_ds_ontology.mjs

# Ingest → sửa primitive token paths → xóa thư mục registry phụ → niêm phong DS
rm -rf plans/02-screen-migration/ingest-sensed
ui ingest-figma-ds design/ds.json --out plans/02-screen-migration/ingest-sensed --name gocheap --json
rm -rf plans/02-screen-migration/ingest-sensed/registry
node scripts/enrich_ds_ontology.mjs --patch-registry plans/02-screen-migration/ingest-sensed/component-registry.json
ui ds import design/tokens.source.json --dir . --name gocheap \
  --registry plans/02-screen-migration/ingest-sensed/component-registry.json --force --reset-registry --json

# Tổng hợp conventions & rebuild lại toàn bộ đồ thị Ontology + Docs
ui synthesize-conventions design/usage-dna.json --ds design/design.tokens.json --out . --json
ui ontology build --dir . --json
ui ds docs --dir . --out design/DESIGN.md && cp design/DESIGN.md docs/components.md
ui ds guidelines build --dir . --json
```

### 5C · Khi Developer / AI code giao diện mới (Mobile hoặc Web)

1. Xác định App (`customer` hay `driver`), Feature và `flowScreenId` trong `design/knowledge/flow-screen-map.json`.
2. Chạy `ui ontology query "<tên feature>" --dir .` và đọc file pattern tương ứng trong `design/patterns/*.md`.
3. Chạy `ui ds context --strict --with-theme --dir .` để lấy bảng màu WCAG, font, spacing `4px`, radius `4` bậc.
4. Kiểm tra checklist trước khi mở PR:
   - Không hardcoded hex ngoài `design/design.tokens.json`.
   - Font duy nhất `Be Vietnam Pro`.
   - Đủ 4 trạng thái (`default`, `loading`, `error`, `success`) theo `P7`.
   - Đủ yếu tố BCT/BCA (`Checked=False`, che SĐT `09xx xxx 141`, nhắc xóa GPS sau 90 ngày, `Hủy chuyến (Miễn phí)`, `024 7300 0636` / `hotro@gocheap.vn`).

### 5D · Bước hoàn thiện dành riêng cho Owner: Chốt `9` Open Questions trong Guidelines

Hiện có **9 slot câu hỏi mở** được sinh tự động tại:
- [`design/guidelines/anti-patterns.md`](../design/guidelines/anti-patterns.md) (`7` câu: `R-001`, `R-002`, `Layout`, `Color token binding`, `Spacing grid`, `Radius scale`, `Typography`).
- [`design/guidelines/components.md`](../design/guidelines/components.md) (dòng 122 & 124: phân biệt `Brand 3.0 / Button` vs `Button`, và `Icons / T3.2025` vs `News / T3.2025`).

Để điền, dưới mỗi dòng `> QUESTION(...)`, Owner (hoặc AI soạn theo ý Owner) viết 3 dòng **bằng tên token/component thật trong DS**:
```markdown
- **Do:** Dùng `component:Brand 3.0 / Button` với `token:color.primary` cho mọi CTA chính mới.
- **Don't:** Không dùng lại `component:Button` cũ hay đặt chữ trắng lên `token:color.primary`.
- **Why:** Đảm bảo tương phản `10.1:1` (WCAG AAA) và đồng bộ Figma Variables.
```
Sau đó chạy `ui ds guidelines check --dir .` — khi trả lời đủ 9 câu, `openQuestions` sẽ về `0`.

---

## Step 6 · Bộ Cổng Kiểm Định Trước Khi Commit / Merge

Chạy chuỗi lệnh sau ở thư mục gốc repo sau lần chỉnh sửa cuối cùng:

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

### Bảng đối chiếu trạng thái chuẩn (Baseline sau khi bàn giao)

| Cổng kiểm tra | Kết quả kỳ vọng | Ghi chú baseline hiện tại (không chặn release) |
|---|---|---|
| `ui ontology lint --dir .` | `errors: 0`, `0` unresolved trên `belongs-to`, `uses-component`, `consumes-token`, `governs`, `constrains` | Có `6` cảnh báo `orphan`: `2` legacy components (`Component 1/Mess`, `Membership`), `14` terms trong `CONTEXT.md` (cố ý tránh trùng tên node), `74` tokens hệ thống/spacing/typography chưa bind trực tiếp qua biến màu |
| `ui flow lint design/flow.json` | `errorCount: 0, warningCount: 0` | `12` flow screens gắn đủ `artifact` & `source` |
| `ui design principles-index --check` | `status: in-sync`, `principles: 7` | Khớp `P1..P7` |
| `ui knowledge lint rulings.json` | `errorCount: 0, warningCount: 0` | `9` rulings `R-001..R-009` |
| `ui onboard --cwd .` | `ready: true`, `rulings.pending: 0` | `rulings.recorded: 4` |
| `ui ds status` / `a11y` / `soul check` | Exit `0`, `11 pairs + 1 state PASS`, soul `0` lỗi | `color.ring` chỉ xuất hiện trên swatch preview không phải cặp chữ |
| `ui ds guidelines check` | Exit `0`, `errorCount: 0` | Còn `9` cảnh báo `OPEN_QUESTION` chờ Owner chốt ở Step 5D |
| `ui design lint .` | `errorCount: 7` (baseline repo layout) | Báo thiếu `design/tokens.json` (repo dùng `tokens.source.json` -> `design.tokens.json`) + `3` bản chụp `plans/*/tokens.json` lịch sử + cấu hình git log |

---

## Step 7 · Hồ sơ Audit & Migration Lịch sử (`plans/`)

Mọi thay đổi trên Figma đều có script idempotent chạy lại được và ảnh PNG trước/sau làm bằng chứng:

- **Giai đoạn 1 — [`plans/01-figma-ds-onboard/`](../plans/01-figma-ds-onboard/):**
  - `scripts/01..09`: backup Figma, dựng `Primitives`/`Semantic` variables, gom `50` masters về 1 trang `Design System`, dựng `00 · Cover & AI Manifest` & Foundations, thêm biến thể `Brand 3.0 / Button` & `Consent Checkbox`.
  - `verify-pngs/`: `baseline-*.png` và `after-00-manifest.png` → `after-05-legacy.png`.
- **Giai đoạn 2 — [`plans/02-screen-migration/`](../plans/02-screen-migration/):**
  - `scripts/10..19`: kiểm kê `111` màn hình (`screen-inventory.json`), migrate `50` masters, `13` màn `T3.2025`, `98` màn `Design` (theo 3 batch), xác minh `nonBvp: 0`, `whiteOnYellow: 0`, `forbiddenHits: 0`, `brokenInstances: 0`.
  - `verify-pngs/`: 7 ảnh chụp hậu kiểm cho cả `T3.2025` và `Design` (`after-t3-*.png`, `after-design-*.png`).
- **Giai đoạn 3 — [`plans/03-auth-component-rebuild/`](../plans/03-auth-component-rebuild/):**
  - `scripts/20..26`: backup 7 màn `Đăng nhập` gốc lên Version History & `Archive`, nâng cấp `Brand 3.0 / Button` (`4 → 9` variants) & `Consent Checkbox` (`4 → 5` variants), đúc mới `12` local masters (`System/*`, `Brand 3.0 / Text Field`, `Auth/*`), dựng lại toàn bộ `20` màn `Đăng nhập` qua 5 family với đầy đủ happy path & edge cases (`226/226` local instances, `0` tràn khung).
  - `verify-pngs/`: `21` ảnh chụp PNG kiểm chứng DS components & 20 màn `Đăng nhập`.

---

## Step 8 · 5 Prompt Mẫu Copy-Paste Giao Việc Cho AI Của Owner

### Prompt 1 · Khởi động AI mới vào repo (Session Bootstrap)
```text
Hãy đọc CLAUDE.md, .project-agent.md, docs/AI-AGENT-GUIDE.md và design/soul.md.
Sau đó chạy:
- ui ds status --dir .
- ui ontology query "<tên tính năng tôi sắp làm>" --dir .
Tóm tắt ngắn gọn các token, component, pattern, principle và ruling áp dụng cho tính năng này trước khi đề xuất phương án.
```

### Prompt 2 · Code một màn hình mới chuẩn Design System GOCheap
```text
Đọc docs/AI-AGENT-GUIDE.md và chạy `ui ontology query "Xe sân bay" --dir .` + `ui ds context --strict --with-theme --dir .`.
Dựa trên flow screen `service-xesanbay` (Figma node 42:39623), pattern `service-selector-card` và `booking-flow`, hãy implement màn chọn dịch vụ Xe sân bay.
Ràng buộc: chỉ dùng token trong `design/design.tokens.json`, font `Be Vietnam Pro`, accent `#9968D8`, giữ khung đặt trước `Đặt trước 30–60 phút`, hiển thị đủ 4 trạng thái (default/loading/error/success), không dùng từ cấm (`Taxi`, `Xe ghép`, `DriverX`).
```

### Prompt 3 · Kiểm toán PR / UI hiện tại theo Brand 3.0 + BCT · BCA
```text
Đọc `design/soul.md`, `design/principles.md`, `design/knowledge/rulings.json` và chạy `ui ds a11y --dir .`.
Audit toàn bộ code/UI trong `<đường dẫn>` theo đúng 7 principles P1..P7 và 9 rulings R-001..R-009:
1) Màu & WCAG contrast (chống chữ trắng trên nền vàng `#F9A11B`/`#FFC630`/`#FFFD6D`, chữ phụ >= `#5E5E5E`).
2) Font (`100% Be Vietnam Pro`).
3) Tuân thủ BCT (chỉ 3 dịch vụ chính thức, `Hủy chuyến (Miễn phí)`, `024 7300 0636` / `hotro@gocheap.vn`, badge xác minh).
4) Tuân thủ BCA PDPL (checkbox không tick sẵn, che SĐT `09xx xxx 141`, nhắc xóa GPS sau 90 ngày).
Liệt kê từng vi phạm kèm vị trí file/dòng và đề xuất sửa tối thiểu.
```

### Prompt 4 · Điền 9 Open Questions trong `design/guidelines/`
```text
Đọc `design/guidelines/anti-patterns.md`, `design/guidelines/components.md`, `CONVENTIONS.md` và `design/knowledge/rulings.json`.
Hãy dự thảo câu trả lời Do / Don't / Why bằng tiếng Việt cho 9 `> QUESTION(...)` dựa trên các ruling `R-001..R-009` và số liệu đo được trong `CONVENTIONS.md`, chỉ dùng đúng tên `token:` và `component:` có thật trong registry. Đưa tôi duyệt trước khi ghi vào file rồi chạy `ui ds guidelines check --dir .`.
```

### Prompt 5 · Đồng bộ sau khi Designer sửa màn hình trên Figma
```text
Designer vừa cập nhật Figma file `GOCheap - Audit by JANG`. Hãy làm đúng Playbook B & D trong `docs/AI-AGENT-GUIDE.md`:
1) Chạy `figma-agent status --peek` để kiểm tra bridge và tuân thủ rule `--file "GOCheap - Audit by JANG"` + script guard.
2) Quét DS + sense frames/bindings + cập nhật `screens.meta.json` và `flow-screen-map.json` nếu có màn mới.
3) Chạy `scripts/enrich_ds_ontology.mjs` -> `ui ingest-figma-ds` -> `--patch-registry` -> `ui ds import --force --reset-registry` -> `ui ontology build --dir .`.
4) Chạy toàn bộ cổng verification ở Step 6 và báo cáo diff trước/sau.
```

---

## Step 9 · Tái hiện Toolchain `design:os` & Hệ sinh thái `gstack` + Mobile Skills

Nếu Owner muốn **tự cài lại toàn bộ toolchain đã tạo nên repo này** hoặc **trang bị thêm workflow review/QA/mobile cho đội Product & Engineering**, xem tài liệu chuyên đề [`docs/TOOLCHAIN-AND-SKILLS.md`](./TOOLCHAIN-AND-SKILLS.md):

1. **Tái hiện toàn bộ hệ thống `design:os` từ con số 0:** `ease-design` (`ui` CLI `0.8.0`), `design-os-figma-plugin` (`figma-agent` CLI `0.1.0` + Figma Desktop plugin cài từ GitHub source), `scripts/build_gocheap_ds.mjs`, `scripts/enrich_ds_ontology.mjs`, `plans/01` → `03`, kèm bộ companion [`design-os-vietnamese`](https://github.com/jangtrinh/design-os-vietnamese) & [`design-os-apple`](https://github.com/jangtrinh/design-os-apple).
2. **Gợi ý Repo & Skills mở rộng cho team Mobile GOCheap:**
   - **[`garrytan/gstack`](https://github.com/garrytan/gstack)** (`--pack design,ios,release`): `/office-hours`, `/plan-ceo-review`, `/plan-design-review`, `/design-review`, `/ios-design-review`, `/ios-qa`, `/ios-fix`, `/review`, `/gstack-ship`.
   - **Mobile Design & Stack Skills:** [`pbakaus/impeccable`](https://github.com/pbakaus/impeccable), [`nextlevelbuilder/ui-ux-pro-max-skill`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), [`awesome-skills/mobile-app-design`](https://github.com/awesome-skills/mobile-app-design), [`expo/skills`](https://github.com/expo/skills), [`software-mansion-labs/skills`](https://github.com/software-mansion-labs/skills), [`callstackincubator/agent-skills`](https://github.com/callstackincubator/agent-skills), [`Dimillian/Skills`](https://github.com/Dimillian/Skills), [`flutter/skills`](https://github.com/flutter/skills), [`obra/superpowers`](https://github.com/obra/superpowers) — kèm quy tắc thứ tự ưu tiên để mọi skill ngoài luôn tuân thủ Brand 3.0 & BCT · BCA.
