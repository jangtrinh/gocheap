# Bộ công cụ `design:os` (Tái hiện hệ thống) & Gợi ý Skills cho Team Mobile GOCheap

> Tài liệu này tổng hợp **hai nội dung thực chiến** dành cho Owner, Product Lead, Designer và Tech Lead của **GOCheap**:
> 1. **Phần 1 — Toàn bộ Toolchain `design:os` đã đóng góp vào repo này:** Bảng kiểm kê mọi CLI, plugin Figma, skill tích hợp, script tự động hóa và chuỗi lệnh từng bước để Owner hoặc bất kỳ kỹ sư nào có thể **tái hiện (reproduce) toàn bộ repo GOCheap Design System & Ontology từ con số 0**.
> 2. **Phần 2 — Gợi ý hệ sinh thái Repo & Skills mở rộng (`gstack` + Mobile Design Skills):** Các bộ skill mã nguồn mở đã xác minh công khai giúp nâng chất lượng thiết kế/review/QA/ship cho app Mobile GOCheap (React Native / Expo, SwiftUI, Flutter) mà **vẫn giữ nguyên kỷ luật Brand 3.0 & BCT · BCA**.

---

## Phần 1 · Toàn bộ Toolchain `design:os` đã tạo nên Repo GOCheap

### 1.1 Kiến trúc Toolchain (4 lớp kết nối)

```mermaid
flowchart LR
  subgraph L1["1. Cầu nối Figma (design-os-figma-plugin)"]
    FA["figma-agent CLI v0.1.0 + Figma Plugin"]
    FA_CMD["scan-design-system · scan-conventions\nexec-js · export-png · status"]
  end

  subgraph L2["2. Script tái hiện theo pha (repo gocheap)"]
    P1["plans/01-figma-ds-onboard/scripts/01..09\nGom DS về 1 trang + Variables"]
    P2["plans/02-screen-migration/scripts/10..19\nMigrate 111 màn + sense bindings"]
    P3["plans/03-auth-component-rebuild/scripts/20..26\nRebuild 20 màn Đăng nhập + 12 masters"]
    SCR["scripts/build_gocheap_ds.mjs\nscripts/enrich_ds_ontology.mjs"]
  end

  subgraph L3["3. Bộ biên dịch & Kiểm định (ease-design / ui CLI v0.8.0)"]
    UI_IN["ingest-figma-ds · ds import\nsynthesize-conventions · ontology build"]
    UI_GATE["9 Gates: ontology lint · flow lint\nprinciples-index · knowledge lint · onboard\nds status/a11y/soul/guidelines"]
  end

  subgraph L4["4. Tài sản SSOT niêm phong trong Git"]
    OUT["design/design.tokens.json (117)\ndesign/component-registry.json (60)\ndesign/knowledge/ontology.json (377/1,061)\nCONVENTIONS.md · docs/* · .claude/*"]
  end

  FA --> FA_CMD --> P1 --> P2 --> P3 --> SCR --> UI_IN --> OUT
  UI_IN --> UI_GATE
```

---

### 1.2 Bảng kiểm kê chi tiết các Công cụ & Skills của `design:os`

| Thành phần | Nguồn / Phiên bản | Vai trò thực tế trong repo GOCheap | Đầu ra đóng góp trực tiếp |
|---|---|---|---|
| **`ease-design` (`ui` CLI)** | [`jangtrinh/design-os`](https://github.com/jangtrinh/design-os) · npm `ease-design@0.8.0` · Node `>= 20` · PolyForm Shield 1.0.0 | Bộ não biên dịch tokens, registry, conventions, guidelines, đồ thị ontology & chạy bộ cổng kiểm định xác định (deterministic, không gọi model ra ngoài) | `design/design.tokens.json` (`117` tokens, `44` roles), `design/component-registry.json` (`60` components), `design/ds.manifest.json`, `design/knowledge/ontology.json` (`377` nodes / `1,061` links), `CONVENTIONS.md`, `design/DESIGN.md`, `design/guidelines/*` |
| **Runtime Adapters & Built-in Skills (`ui init --all`)** | Sinh bởi `ui init --all` từ `ease-design@0.8.0` | Cài đặt sẵn bộ slash-command `/ui/*`, luật định tuyến AI và **21 skill hệ thống** trong repo | `AGENTS.md`, `.claude/ease-design.json`, `.claude/rules/design-os-routing.md`, `.claude/commands/ui/*.md` (25 lệnh), `.claude/skills/design-os-*` (`design-os-designer`, `design-os-figma-craft`, `design-os-native-ios-craft`, `design-os-token-model`, `design-os-onboard`, `design-os-score-taste`, `design-os-verify-canvas`, `design-os-check-consistency`, `design-os-color-decision`, ...) |
| **`design-os-figma-plugin` (`figma-agent` CLI + Figma Plugin)** | [`jangtrinh/design-os-figma-plugin`](https://github.com/jangtrinh/design-os-figma-plugin) · `v0.1.0` · Node `22` · MIT (**cài từ GitHub source, không có trên npm**) | Cầu nối đọc/ghi trực tiếp file Figma đang mở qua WebSocket broker nội bộ (`127.0.0.1`, port `9410–9419`) bằng Figma Public Plugin API (**chạy được trên Figma Free**, 1 bước undo `⌘Z`/lệnh, có kill-switch `mutation-gate pause`) | Thao tác toàn bộ Figma: tạo `Primitives` (43) & `Semantic` (39) variables, `14` Text Styles `Be Vietnam Pro`, `32` Paint Styles, gom master về `Design System` (`42:31292`), migrate 111 màn, dựng lại 20 màn `Đăng nhập`, quét `design/ds.raw.json` & `design/usage-dna.json`, chụp PNG kiểm chứng |
| **Figma Craft Skill (`figma-agent install-skill`)** | Kèm trong `design-os-figma-plugin` (`figma-agent install-skill --with-craft`) | Đóng gói kỷ luật kỹ thuật canvas Figma (bắt buộc guard `--file`, pre-flight lint, không chạy ghi song song, verification PNG hậu kiểm) | Quy tắc an toàn khi chạy mọi script `plans/*/scripts/*.js` & `.claude/skills/design-os-figma-craft/SKILL.md` |
| **Project Figma Adapter (`figma-gocheap`)** | Lưu sẵn trong repo tại [`.claude/skills/figma-gocheap/SKILL.md`](../.claude/skills/figma-gocheap/SKILL.md) | Adapter riêng cho GOCheap: khóa danh tính file `GOCheap - Audit by JANG` (`QarTNDdfB5mXzRYE4JfKbY`), cấu trúc 6 section `00..05`, luật Brand 3.0 & BCT/BCA | Giữ mọi agent tuân thủ đúng địa chỉ page/section, không lẫn sang file Figma khác |
| **Repo-local Generator & Bridge Scripts** | [`scripts/build_gocheap_ds.mjs`](../scripts/build_gocheap_ds.mjs) & [`scripts/enrich_ds_ontology.mjs`](../scripts/enrich_ds_ontology.mjs) | 1) Sinh `design/tokens.source.json` chuẩn DTCG.<br>2) Làm giàu `design/ds.raw.json` + `sensed-raw.json` thành `design/ds.json` (gắn `boundVariables` dạng mảng VariableID, tách `Icon`/`Icon fill`) & chuẩn hóa path `primitive.*` (`--patch-registry`) | Cầu nối khép kín khiến `ui ingest-figma-ds` & `ui ontology build` nối thông `consumes-token: 283` và `uses-component: 489` với `0` unresolved |
| **3 Bộ Script Lịch sử có thể chạy lại (`plans/`)** | [`plans/01-figma-ds-onboard/`](../plans/01-figma-ds-onboard/), [`plans/02-screen-migration/`](../plans/02-screen-migration/), [`plans/03-auth-component-rebuild/`](../plans/03-auth-component-rebuild/) | Lưu toàn bộ 27 script JS idempotent có guard đầu file (`01..09`, `10..19`, `20..26`) cùng `verify-pngs/` chụp trước/sau từng pha | Bằng chứng tái hiện được 100% quá trình dựng Figma DS, migrate 111 màn và rebuild 20 màn `Đăng nhập` |

---

### 1.3 Chi tiết từng pha script đã đóng góp vào repo (`plans/`)

1. **Pha 1 · Onboard Design System về 1 trang ([`plans/01-figma-ds-onboard/`](../plans/01-figma-ds-onboard/)):**
   - `scripts/01-backup-and-variables.js` & `02-verify-variables.js`: snapshot version Figma trước khi sửa, dựng collections `Primitives` (`43` variables) & `Semantic` (`39` aliased color variables).
   - `scripts/03-consolidate-single-page.js` & `04-verify-consolidation.js`: gom toàn bộ master rải rác về duy nhất trang `Design System` (`42:31292`).
   - `scripts/05-build-foundations-and-manifest.js` & `06-verify-geometry.js`: dựng section `00 · Cover & AI Manifest` (`_AI MANIFEST` node `5009:16568`), `01 · Foundations`, `14` Text Styles `100% Be Vietnam Pro`, `32` Paint Styles.
   - `scripts/07-enhance-brand3-states.js`, `08-verify-sets.js`, `09-extract-props.js`: bổ sung biến thể đầu tiên cho `Brand 3.0 / Button` & `Brand 3.0 / Consent Checkbox`, trích xuất thuộc tính component trên canvas.
   - `verify-pngs/`: ảnh chụp baseline & hậu kiểm từng section (`after-00-manifest.png` → `after-05-legacy.png`).

2. **Pha 2 · Migrate 111 màn hình & Xây Ontology ([`plans/02-screen-migration/`](../plans/02-screen-migration/)):**
   - `scripts/10-dump-screen-inventory.js`: kiểm kê `111` màn hình (`T3.2025`: `13` · `Design`: `98`) ra `screen-inventory.json`.
   - `scripts/11-backup-and-migrate-masters.js` → `18-verify-design.js`: migrate toàn bộ masters, `13` màn `T3.2025` và `98` màn `Design` (chia 3 batch), xác minh `0` font ngoài `Be Vietnam Pro`, `0` chữ trắng trên nền vàng, `0` từ cấm, `0` instance hỏng.
   - `scripts/19-sense-post-migration.js`: quét toàn bộ frames màn hình + variable bindings trên Figma xuất ra `sensed-raw.json` để nuôi đồ thị Ontology.

3. **Pha 3 · Rebuild `Đăng nhập` chuẩn Component-Driven & Edge Cases ([`plans/03-auth-component-rebuild/`](../plans/03-auth-component-rebuild/)):**
   - `scripts/20-backup-auth-section.js`: backup 7 màn `Đăng nhập` gốc lên Figma Version History và trang `Archive`.
   - `scripts/21-enhance-existing-brand3-sets.js` & `21b-fix-sensitive-banner-bg.js`: nâng cấp `Brand 3.0 / Button` (`4 → 9` biến thể), `Brand 3.0 / Consent Checkbox` (`4 → 5` biến thể, giữ mặc định `Checked=False`), sửa nền trắng bên trong `Compliance/Sensitive Data Banner`.
   - `scripts/22-create-auth-components.js` & `23-verify-ds-components.js`: đúc mới **12 component/component-set cục bộ** (`System / Home Indicator iOS`, `System / iOS Numeric Keyboard`, `Brand 3.0 / Text Field`, `Auth / Language Switcher`, `Auth / Back Bar`, `Auth / Benefit Row`, `Auth / OTP Digit Box`, `Auth / OTP Input Group`, `Auth / Gender Option`, `Auth / Illustration`, `Auth / Feedback Banner`, `Auth / Modal Dialog`).
   - `scripts/24-rebuild-auth-families-1-to-3.js`, `25-rebuild-auth-families-4-to-5.js`, `26-verify-auth-section.js`: dựng đủ **20 màn `Đăng nhập` thuộc 5 family** với toàn bộ happy path & edge cases, kiểm chứng `226/226` instances là local (`0` remote), `0` tràn khung/chồng lấn, kèm `21` ảnh PNG hậu kiểm trong `verify-pngs/`.

---

### 1.4 Quy trình Tái Hiện Toàn Bộ Repo Từ Con Số 0 (Step A → Step E)

#### Step A · Cài đặt đủ cả hai CLI trên máy mới (macOS / Linux)

Yêu cầu: **Node.js `>= 20`** (`design-os-figma-plugin` CI test trên Node `22`), Git, Figma Desktop.

```bash
# 1. Cài design:os CLI (`ui`) bản 0.8.0 trở lên
npm install -g ease-design
ui --version

# 2. Cài & build cầu nối Figma (`figma-agent` + plugin Figma Desktop)
# Lưu ý: repo này không publish lên npm, cài trực tiếp từ GitHub source
git clone https://github.com/jangtrinh/design-os-figma-plugin.git
cd design-os-figma-plugin
npm ci
npm run build
npm link          # tùy chọn: đưa lệnh `figma-agent` vào PATH toàn cục
cd ..

# (Tùy chọn) Cài skill cho agent của bạn:
# - Với ease-design vào project GOCheap:
git clone https://github.com/jangtrinh/gocheap.git && cd gocheap
ui init --all     # cập nhật adapter/skills/commands cho Claude, Codex, Antigravity
# - Cài skill Figma + es-figma-craft (nếu dùng Claude Code / Agent Skills):
figma-agent install-skill --with-craft --yes
# - Hoặc cài plugin ease-design trực tiếp trong Claude Code:
#   /plugin marketplace add jangtrinh/design-os
#   /plugin install design-os@design-os
```

**Nạp Plugin vào Figma Desktop:**
1. Mở Figma Desktop → menu **Plugins → Development → Import plugin from manifest…**.
2. Chọn tệp `design-os-figma-plugin/plugin/manifest.json` vừa clone ở trên.
3. Mở file [`GOCheap - Audit by JANG`](https://www.figma.com/design/QarTNDdfB5mXzRYE4JfKbY/GOCheap---Audit-by-JANG) (hoặc bản **Duplicate** nếu muốn chạy thử lại các script chỉnh sửa Figma).
4. Bật plugin vừa import trong file Figma rồi xác nhận kết nối:
   ```bash
   figma-agent status --wait --timeout 60
   figma-agent status --peek
   ```

#### Step B · Khi muốn tái hiện hoặc kiểm chứng lại các script Figma (`plans/01` → `03`)

> **Cảnh báo an toàn:** Các script `01, 03, 05, 07, 11, 13, 15, 16, 17, 20..25` **có ghi sửa trực tiếp file Figma đang mở**. Nếu chỉ muốn học/test tái hiện, **hãy Duplicate file Figma** trước (và cập nhật điều kiện `figma.root.name` nếu đổi tên bản sao). Các script `02, 04, 06, 08, 09, 10, 12, 14, 18, 19, 23, 26` chỉ đọc/xác minh.

Quy ước gọi lệnh chuẩn của `figma-agent` (`exec-js` nhận đường dẫn file ở vị trí tham số đầu tiên, kết hợp `--file` để chống bắn nhầm tab):

```bash
# Ví dụ chạy script kiểm chứng (read-only) sau khi mở đúng file Figma:
figma-agent exec-js plans/01-figma-ds-onboard/scripts/02-verify-variables.js --file "GOCheap - Audit by JANG"
figma-agent exec-js plans/02-screen-migration/scripts/18-verify-design.js --file "GOCheap - Audit by JANG"
figma-agent exec-js plans/03-auth-component-rebuild/scripts/26-verify-auth-section.js --file "GOCheap - Audit by JANG"

# Xuất ảnh PNG một frame/section bất kỳ để hậu kiểm bằng mắt:
figma-agent export-png --node "2:18593" --out plans/03-auth-component-rebuild/verify-pngs/auth-section.png --scale 2 --read-only --file "GOCheap - Audit by JANG"
```

#### Step C · Quét Figma → Làm giàu dữ liệu → Ingest → Niêm phong Token & Registry

Chạy tuần tự từ thư mục gốc repo `gocheap/` (không chạy song song các lệnh `figma-agent`):

```bash
# 1. Quét thô Design System & conventions DNA trực tiếp từ Figma
figma-agent scan-design-system --read-only --file "GOCheap - Audit by JANG" --out design/ds.raw.json
figma-agent scan-conventions --read-only --file "GOCheap - Audit by JANG" --out design/usage-dna.json

# 2. Thu thập frame màn hình & variable bindings của toàn bộ các trang hiện hành
figma-agent exec-js plans/02-screen-migration/scripts/19-sense-post-migration.js --file "GOCheap - Audit by JANG" > plans/02-screen-migration/sensed-raw.json

# 3. Sinh tokens.source.json & làm giàu design/ds.json
node scripts/build_gocheap_ds.mjs
node scripts/enrich_ds_ontology.mjs

# 4. Ingest Figma DS -> chuẩn hóa path primitive.* -> import & niêm phong store
rm -rf plans/02-screen-migration/ingest-sensed
ui ingest-figma-ds design/ds.json --out plans/02-screen-migration/ingest-sensed --name gocheap --json
rm -rf plans/02-screen-migration/ingest-sensed/registry
node scripts/enrich_ds_ontology.mjs --patch-registry plans/02-screen-migration/ingest-sensed/component-registry.json
ui ds import design/tokens.source.json --dir . --name gocheap \
  --registry plans/02-screen-migration/ingest-sensed/component-registry.json --force --reset-registry --json
```

#### Step D · Tổng hợp Conventions, Đồ thị Ontology, Docs & Guidelines

```bash
ui synthesize-conventions design/usage-dna.json --ds design/design.tokens.json --out . --json
ui ontology build --dir . --json
ui ds docs --dir . --out design/DESIGN.md && cp design/DESIGN.md docs/components.md
ui ds guidelines build --dir . --json
```

#### Step E · Chạy toàn bộ 9 cổng kiểm định & đối chiếu chỉ số chuẩn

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

**Ngưỡng đạt chuẩn đã khóa:** `124` màn hình · `60` components đã đăng ký (+ `2` icon masters `Icon`, `Icon fill`) · `117` tokens (`44` roles, `0` gaps) · `377` nodes / `1,061` links (`0` unresolved trên `belongs-to: 141`, `uses-component: 489`, `consumes-token: 283`, `governs: 132`, `constrains: 16`) · `ui ds a11y`: `11 pairs + 1 state PASS` · `ui ds soul check`: `0` lỗi · `ui onboard`: `ready: true`.

---

### 1.5 Các Repo Companion cùng hệ `design:os` nên dùng cho giai đoạn code sản phẩm

| Repo | Mục đích & Giá trị cho GOCheap | Cách cài nhanh |
|---|---|---|
| [`jangtrinh/design-os-vietnamese`](https://github.com/jangtrinh/design-os-vietnamese) | Bộ linter tiếng Việt offline + **16 skills** (`design-os-vietnamese` v5.2): bắt lỗi dịch máy (calque), sai chuẩn ngày/số/tiền Việt Nam, từ cấm pháp lý và thuật ngữ lỗi thời — rất khớp cho kiểm định copy BCT/BCA của GOCheap | `pip install git+https://github.com/jangtrinh/design-os-vietnamese` hoặc `git clone https://github.com/jangtrinh/design-os-vietnamese` |
| [`jangtrinh/design-os-apple`](https://github.com/jangtrinh/design-os-apple) | Thư viện component Swift 6.2 & SwiftUI chuẩn HIG (tương ứng luôn với skill nội bộ [`.claude/skills/design-os-native-ios-craft/SKILL.md`](../.claude/skills/design-os-native-ios-craft/SKILL.md)): semantic color adaptive, hit target `>= 44pt`, Dynamic Type, Reduce Motion, kiểm chứng simulator | Trong Claude Code:<br>`/plugin marketplace add jangtrinh/design-os-apple`<br>`/plugin install design-os-apple@design-os-apple` |
| [`jangtrinh/design-os-skills-pack`](https://github.com/jangtrinh/design-os-skills-pack) | Gói tổng hợp **32 agent skills miễn phí** của hệ `DESIGN:OS` (gồm `design-os`, `design-os-figma-agent`, và các nhóm skill tiếng Việt qua `--group all`) tương thích Claude Code, Codex, Cursor | `git clone https://github.com/jangtrinh/design-os-skills-pack.git && cd design-os-skills-pack && ./install.sh --claude --group all` (hỗ trợ `--codex`, `--cursor`, `--project`) |

---

## Phần 2 · Gợi ý Repo & Skills Mở Rộng cho Owner (`gstack` + Mobile Design)

Phần này tổng hợp các repo mã nguồn mở công khai, chất lượng cao (đã xác minh hoạt động) để team GOCheap kết hợp cùng `design:os` khi bước vào giai đoạn **thiết kế tính năng mới, code app Mobile (Customer & Driver), QA và release**.

### 2.1 Khuyến nghị số #1: `garrytan/gstack` — Quy trình Founder · Design · iOS · QA · Ship

- **Repo:** [`garrytan/gstack`](https://github.com/garrytan/gstack)
- **Vì sao rất hợp với GOCheap:** GOCheap cần đồng thời kiểm soát bài toán sản phẩm (app đặt tài xế / xe sân bay / xe hợp đồng), rà soát UI/UX có điểm số rõ ràng (0–10), kiểm thử trên **iPhone thật** và ship PR có bằng chứng chụp màn hình — đúng các pack cốt lõi của `gstack`.

**Cài đặt & kích hoạt Pack cho team Mobile:**

```bash
git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git ~/.claude/skills/gstack \
  && cd ~/.claude/skills/gstack && ./setup

# Bật thêm pack Design, iOS và Release chuyên cho app Mobile GOCheap:
~/.claude/skills/gstack/setup --pack design,ios,release
```

*(Hỗ trợ cả `--host claude` và `--host codex`; chi tiết tùy biến xem `docs/install.md` và `docs/skills.md` trong repo `gstack`.)*

**Các lệnh `gstack` giá trị nhất cho GOCheap:**

| Giai đoạn | Lệnh `gstack` | Vai trò cụ thể khi dùng cho GOCheap |
|---|---|---|
| **Chốt bài toán & Scope** | `/office-hours` · `/plan-ceo-review` · `/autoplan` | Phản biện giả định sản phẩm trước khi vẽ Figma/viết code; viết design doc chung rồi chạy chuỗi review CEO → Design → Eng trong 1 lượt |
| **Review thiết kế & Code** | `/plan-design-review` · `/plan-eng-review` · `/review` | `/plan-design-review` chấm từng chiều thiết kế 0–10 ngay lúc lập plan; `/plan-eng-review` khóa luồng dữ liệu & edge cases; `/review` soi diff tìm bug production lọt CI |
| **Audit UI thực chiến** | `/design-review` · `/design-consultation` · `/design-taste` · `/design-motion` | Audit trực quan 80 hạng mục + vòng lặp tự sửa với ảnh chụp trước/sau (hữu ích cho màn Webview/Landing/Admin và specimen UI) |
| **QA & Design Review iOS** | `/ios-design-review` · `/ios-qa` · `/ios-fix` · `/ios-sync` | `/ios-design-review` chấm Apple HIG 10 chiều trực tiếp trên iPhone thật; `/ios-qa` & `/ios-fix` tái hiện lỗi → sửa mã nguồn → build/deploy lại trên thiết bị và xác minh |
| **Ship an toàn** | `/careful` · `/freeze` · `/gstack-ship` · `/land-and-deploy` · `/canary` · `/retro` | Guard lệnh nguy hiểm, mở PR kèm test + ảnh kiểm chứng (`/gstack-ship`), theo dõi sau deploy (`/canary`) và tổng kết tuần (`/retro`) |

---

### 2.2 Bộ Skills chuyên cho Mobile Design & Kỹ thuật Mobile (Chọn đúng theo Tech Stack của GOCheap)

> Tất cả repository dưới đây đều đang public và cài được trực tiếp từ nguồn chính thức.

#### A. Nhóm Mobile UI/UX, Apple HIG & Material 3 (Dùng cho mọi Tech Stack — kể cả lúc thiết kế Figma)

| Repo | Điểm mạnh cho Mobile Design GOCheap | Lệnh cài đặt xác minh từ repo |
|---|---|---|
| [`pbakaus/impeccable`](https://github.com/pbakaus/impeccable) | Bộ từ vựng chỉ đạo thiết kế (`critique`, `audit`, `polish`, `bolder`) + bộ dò AI slop **62 rule xác định không cần LLM** (`npx impeccable detect src/`) giúp loại bỏ giao diện "AI mặc định" (lỗi khoảng trắng, chữ xám nhạt, thiếu hierarchy) | Trong thư mục gốc project:<br>`npx impeccable install`<br>Sau đó trong agent chạy `/impeccable init` (hoặc `$impeccable init` trên Codex) |
| [`nextlevelbuilder/ui-ux-pro-max-skill`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Kho tri thức UI/UX đa nền tảng (màu sắc, typographic pairing, pattern màn hình mobile/web; có cả hướng dẫn tiếng Việt `README.vi.md`) — hữu ích khi brainstorming layout mới trước khi quy đổi về token GOCheap | `npx ui-ux-pro-max-cli init --ai claude`<br>*(hoặc `npm install -g ui-ux-pro-max-cli && uipro init --ai claude`)* |
| [`awesome-skills/mobile-app-design`](https://github.com/awesome-skills/mobile-app-design) | Tập trung thẳng vào Mobile Design: `references/ios-guidelines.md` (iOS HIG), `references/android-guidelines.md` (Material Design 3), `platform-differences.md` (so sánh iOS vs Android), `accessibility-checklist.md` (WCAG 2.1 AA), `performance-patterns.md` | Clone hoặc copy thư mục skill vào `~/.claude/skills/mobile-app-design` (hoặc `.claude/skills/`) theo hướng dẫn `SKILL.md` trong repo |

#### B. Nếu app Customer / Driver dùng **React Native / Expo**

| Repo | Chuyên môn cốt lõi | Lệnh cài đặt |
|---|---|---|
| [`expo/skills`](https://github.com/expo/skills) | Skill chính chủ từ đội ngũ **Expo** để build, nâng cấp SDK, cấu hình EAS Build/Submit và debug app Expo | `npx skills@latest add expo/skills --skill '*'` |
| [`software-mansion-labs/skills`](https://github.com/software-mansion-labs/skills) | Skill chính chủ từ **Software Mansion** (tác giả `react-native-reanimated`, `gesture-handler`): animation 60/120fps, gesture, audio/video thời gian thực, on-device AI | `npx skills add software-mansion-labs/skills`<br>Hoặc trong Claude Code:<br>`/plugin marketplace add software-mansion-labs/skills`<br>`/plugin install skills@swmansion` |
| [`callstackincubator/agent-skills`](https://github.com/callstackincubator/agent-skills) | Bộ `react-native-best-practices` từ **Callstack**: kiến trúc React Native production, tối ưu list, memory, bridge/JSI và khởi động app nhanh (hỗ trợ Codex, Claude Code, Cursor, Gemini CLI) | `npx skills@latest add callstackincubator/agent-skills --skill '*'`<br>*(hoặc chọn lẻ `--skill react-native-best-practices`)* |

#### C. Nếu app GOCheap viết Native **iOS (Swift / SwiftUI)**

| Repo | Chuyên môn cốt lõi | Cách dùng / Cài đặt |
|---|---|---|
| [`jangtrinh/design-os-apple`](https://github.com/jangtrinh/design-os-apple) + skill sẵn có `.claude/skills/design-os-native-ios-craft` | Thư viện component Swift 6.2 & SwiftUI + adaptive tokens + gate kiểm định HIG (`>= 44pt`, Dynamic Type, Reduce Motion) & Simulator verification | `/plugin marketplace add jangtrinh/design-os-apple`<br>`/plugin install design-os-apple@design-os-apple` |
| [`Dimillian/Skills`](https://github.com/Dimillian/Skills) | Bộ **16 skills** thực chiến từ Thomas Ricouard (Dimillian): `swiftui-ui-patterns`, `swiftui-view-refactor`, `swiftui-performance-audit`, `swift-concurrency-expert` (Swift 6.2), `swiftui-liquid-glass`, `ios-debugger-agent`, `review-swarm` | Copy các thư mục skill cần dùng từ repo vào `$CODEX_HOME/skills` hoặc `~/.claude/skills/` |

#### D. Nếu app GOCheap viết **Flutter** hoặc muốn chuẩn hóa kỷ luật Engineering

| Repo | Chuyên môn cốt lõi | Cách dùng / Cài đặt |
|---|---|---|
| [`flutter/skills`](https://github.com/flutter/skills) | Plugin chính chủ từ **Flutter team** cho agent viết Dart/Flutter đúng chuẩn ([hướng dẫn tại `docs.flutter.dev/ai/get-started`](https://docs.flutter.dev/ai/get-started); dùng kèm [`dart-lang/skills`](https://github.com/dart-lang/skills)) | Cài theo hướng dẫn tại `docs.flutter.dev/ai/get-started` |
| [`obra/superpowers`](https://github.com/obra/superpowers) | Khung kỷ luật phát triển phần mềm cho agent (brainstorming → spec → plan → TDD → systematic debugging → verification trước khi đóng task), hỗ trợ Claude Code, Antigravity, Codex | Trong Claude Code (Official Marketplace):<br>`/plugin install superpowers@claude-plugins-official` |

---

### 2.3 Quy tắc phối hợp không xung đột (Precedence & Combined Loop)

Khi Owner cài thêm `gstack` hoặc bất kỳ bộ Mobile skill nào ở Phần 2, hãy giữ **nguyên tắc phân vai 3 tầng** để AI **không bao giờ** sinh nhầm màu mặc định (như đặt chữ trắng lên vàng hay đổi font sang Inter/SF Pro):

1. **Tầng 1 — Luật Thương hiệu, Tokens, Nghiệp vụ & Pháp lý (`design:os` trong repo `gocheap` LUÔN THẮNG):**
   - `design/soul.md` > `rulings.json` > `principles.md` > `design/design.tokens.json` > `design/component-registry.json`.
   - Ví dụ: nếu `mobile-app-design` hoặc `gstack /design-consultation` gợi ý font hệ thống hay bảng màu khác, **phải ép về** `Be Vietnam Pro`, `#F9A11B + #000000`, `#47118D + #FFFFFF`, `#9968D8`, chỉ 3 dịch vụ (`Lái xe hộ`, `Xe sân bay`, `Xe hợp đồng`), `Checked=False` cho DLCN, che SĐT `09xx xxx 141`.
2. **Tầng 2 — Kỹ thuật nền tảng Mobile & Ergonomics (`Mobile Skills`):**
   - Apple HIG (`>= 44×44pt` touch target, Safe Area, Dynamic Type, sheet/navigation ergonomics), Android Material 3 (`48×48dp`, Edge-to-Edge, Back gesture), hiệu năng list/scroll/animation 60–120fps, keyboard handling trên màn OTP & Form.
3. **Tầng 3 — Quy trình Product Review, Audit, QA & Ship (`gstack` + `impeccable` + `design-os-vietnamese`):**

```mermaid
flowchart LR
  A["1. Chốt bài toán\ngstack /office-hours\n/plan-ceo-review"] --> B["2. Nạp ngữ cảnh GOCheap\nui ontology query\nui ds context --strict"]
  B --> C["3. Duyệt thiết kế Mobile\ngstack /plan-design-review\nMobile HIG / M3 Skills"]
  C --> D["4. Implement UI & Logic\nRN/Expo · SwiftUI · Flutter Skills\n+ tokens & components thật"]
  D --> E["5. Tự kiểm định đa lớp\nui gates (9 lệnh) + impeccable\ndesign-os-vietnamese"]
  E --> F["6. QA thiết bị & Ship\ngstack /ios-design-review · /ios-qa\n/review · /gstack-ship"]
```
