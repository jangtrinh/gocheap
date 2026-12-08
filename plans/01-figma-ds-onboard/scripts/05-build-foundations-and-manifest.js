if (figma.root.name !== "GOCheap - Audit by JANG") {
  throw new Error("Wrong file: " + figma.root.name);
}

const dsPage = figma.root.children.find((p) => p.name === "Design System");
if (!dsPage) throw new Error("Missing Design System page");
await dsPage.loadAsync();
await figma.setCurrentPageAsync(dsPage);

for (const st of ["Light", "Regular", "Medium", "SemiBold", "Bold"]) {
  await figma.loadFontAsync({ family: "Be Vietnam Pro", style: st });
}

const cols = await figma.variables.getLocalVariableCollectionsAsync();
const vars = await figma.variables.getLocalVariablesAsync();
const primCol = cols.find((c) => c.name === "Primitives");
const semCol = cols.find((c) => c.name === "Semantic");
if (!primCol || !semCol) throw new Error("Missing Primitives or Semantic collection");

const primByName = new Map(vars.filter((v) => v.variableCollectionId === primCol.id).map((v) => [v.name, v]));
const semByName = new Map(vars.filter((v) => v.variableCollectionId === semCol.id).map((v) => [v.name, v]));

function resolveHex(v) {
  const modeId = v.variableCollectionId === semCol.id ? semCol.modes[0].modeId : primCol.modes[0].modeId;
  let val = v.valuesByMode[modeId];
  if (val && val.type === "VARIABLE_ALIAS") {
    const target = vars.find((x) => x.id === val.id);
    if (target) val = target.valuesByMode[primCol.modes[0].modeId];
  }
  return val;
}

function rgbHex(c) {
  return "#" + [c.r, c.g, c.b].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
}

function boundSolid(varObj) {
  const rgba = resolveHex(varObj);
  const solid = { type: "SOLID", color: { r: rgba.r, g: rgba.g, b: rgba.b }, opacity: 1 };
  return figma.variables.setBoundVariableForPaint(solid, "color", varObj);
}

function bindRadius(node, radiusVarName) {
  const v = primByName.get(radiusVarName);
  if (!v) throw new Error("Missing radius var: " + radiusVarName);
  const num = v.valuesByMode[primCol.modes[0].modeId];
  node.cornerRadius = num;
  node.setBoundVariable("topLeftRadius", v);
  node.setBoundVariable("topRightRadius", v);
  node.setBoundVariable("bottomLeftRadius", v);
  node.setBoundVariable("bottomRightRadius", v);
}

function mkText(chars, size, style, colorVarName, opts = {}) {
  const t = figma.createText();
  t.fontName = { family: "Be Vietnam Pro", style };
  t.fontSize = size;
  t.lineHeight = { unit: "PIXELS", value: opts.lh ?? Math.round(size * 1.45) };
  t.characters = chars;
  const v = semByName.get(colorVarName) || primByName.get(colorVarName);
  if (!v) throw new Error("Missing color var for text: " + colorVarName);
  t.fills = [boundSolid(v)];
  if (opts.autoResize) t.textAutoResize = opts.autoResize;
  return t;
}

function mkVStack(name, w, pad, gap, fillVarName, strokeVarName, radiusVarName) {
  const f = figma.createFrame();
  f.name = name;
  f.layoutMode = "VERTICAL";
  f.primaryAxisSizingMode = "AUTO";
  f.counterAxisSizingMode = "FIXED";
  f.resize(w, 100);
  f.paddingTop = pad;
  f.paddingBottom = pad;
  f.paddingLeft = pad;
  f.paddingRight = pad;
  f.itemSpacing = gap;
  f.clipsContent = false;
  if (fillVarName) {
    const fv = semByName.get(fillVarName) || primByName.get(fillVarName);
    f.fills = [boundSolid(fv)];
  } else {
    f.fills = [];
  }
  if (strokeVarName) {
    const sv = semByName.get(strokeVarName) || primByName.get(strokeVarName);
    f.strokes = [boundSolid(sv)];
    f.strokeWeight = 1;
  }
  if (radiusVarName) bindRadius(f, radiusVarName);
  return f;
}

function mkHStack(name, pad, gap, fillVarName, strokeVarName, radiusVarName) {
  const f = figma.createFrame();
  f.name = name;
  f.layoutMode = "HORIZONTAL";
  f.primaryAxisSizingMode = "AUTO";
  f.counterAxisSizingMode = "AUTO";
  f.paddingTop = pad;
  f.paddingBottom = pad;
  f.paddingLeft = pad;
  f.paddingRight = pad;
  f.itemSpacing = gap;
  f.clipsContent = false;
  f.fills = fillVarName ? [boundSolid(semByName.get(fillVarName) || primByName.get(fillVarName))] : [];
  if (strokeVarName) {
    f.strokes = [boundSolid(semByName.get(strokeVarName) || primByName.get(strokeVarName))];
    f.strokeWeight = 1;
  }
  if (radiusVarName) bindRadius(f, radiusVarName);
  return f;
}

function clearGenerated(section) {
  for (const child of [...section.children]) {
    if (child.getSharedPluginData("gocheapDs", "generated") === "1") {
      child.remove();
    }
  }
}

const sec00 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "00 · Cover & AI Manifest");
const sec01 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "01 · Foundations (Tokens & Typography)");
const sec02 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "02 · Brand 3.0 & Compliance UI Kit");
const sec03 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "03 · Icons");
const sec04 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "04 · Core Components (Active Library)");
const sec05 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "05 · Legacy & Archive (Reference Only)");
if (!sec00 || !sec01 || !sec02 || !sec03 || !sec04 || !sec05) {
  throw new Error("Missing one of sections 00..05 on Design System page");
}

clearGenerated(sec00);
clearGenerated(sec01);
clearGenerated(sec02);

// ==================== 00 · COVER & AI MANIFEST ====================
sec00.resizeWithoutConstraints(2200, 3000);
const coverContainer = mkVStack("Cover & Manifest Board", 2104, 0, 24, null, null, null);
sec00.appendChild(coverContainer);
coverContainer.x = 48;
coverContainer.y = 48;
coverContainer.setSharedPluginData("gocheapDs", "generated", "1");

// Hero Banner
const hero = mkVStack("Brand 3.0 Hero Banner", 2104, 32, 12, "color/secondary", null, "radius/lg");
coverContainer.appendChild(hero);
hero.layoutSizingHorizontal = "FILL";

const badge = mkHStack("Status Pill", 8, 8, "color/primary", null, "radius/pill");
badge.paddingLeft = 14;
badge.paddingRight = 14;
hero.appendChild(badge);
const badgeTxt = mkText("DESIGN:OS SSOT · BRAND BOOK 3.0 · BCT & BCA COMPLIANCE", 12, "Bold", "color/primary-foreground", { lh: 16, autoResize: "WIDTH_AND_HEIGHT" });
badge.appendChild(badgeTxt);

const heroTitle = mkText("GO'CHEAP — DESIGN SYSTEM 3.0 (UNIFIED SINGLE-PAGE SSOT)", 24, "Bold", "color/secondary-foreground", { lh: 32 });
hero.appendChild(heroTitle);
heroTitle.layoutSizingHorizontal = "FILL";
heroTitle.textAutoResize = "HEIGHT";

const heroSub = mkText(
  "Figma File: GOCheap - Audit by JANG (QarTNDdfB5mXzRYE4JfKbY) · Local Store: /Users/jangtrinh/Products/gocheap/design · Font: 100% Be Vietnam Pro",
  14,
  "Regular",
  "color/surface-indigo-tint",
  { lh: 20 }
);
hero.appendChild(heroSub);
heroSub.layoutSizingHorizontal = "FILL";
heroSub.textAutoResize = "HEIGHT";

// 2-Column Info Row
const infoRow = mkHStack("Manifest Columns", 0, 24, null, null, null);
coverContainer.appendChild(infoRow);
infoRow.counterAxisSizingMode = "AUTO";
infoRow.primaryAxisSizingMode = "FIXED";
infoRow.resize(2104, 100);
infoRow.layoutSizingHorizontal = "FILL";

const rulesCard = mkVStack("Quy tắc Brand 3.0 & Tuân thủ Pháp luật", 1220, 24, 12, "color/card", "color/border", "radius/lg");
infoRow.appendChild(rulesCard);
rulesCard.layoutSizingHorizontal = "FIXED";
rulesCard.resize(1220, 100);

const rulesHeading = mkText("Quy tắc bắt buộc trên mọi màn hình (Brand Book 3.0 + BCT · BCA)", 18, "Bold", "color/foreground", { lh: 26 });
rulesCard.appendChild(rulesHeading);
rulesHeading.layoutSizingHorizontal = "FILL";
rulesHeading.textAutoResize = "HEIGHT";

const rulesBody = mkText(
  [
    "• Font duy nhất: Be Vietnam Pro (100% đồng bộ tiếng Việt đủ dấu; cấm Plus Jakarta Sans, Gopher Display, DM Serif Display).",
    "• Màu chính & WCAG: GO Yellow Gold #F9A11B + chữ ĐEN #000000 (10.1:1) · GO Royal Indigo #47118D + chữ TRẮNG #FFFFFF (12.1:1) · GO Blue-Violet #9968D8 (Xe sân bay).",
    "• Dịch vụ chính thức: Lái xe hộ · Xe sân bay · Xe hợp đồng (cấm dùng Taxi, Xe ghép, DriverX) · Đặt trước 30–60 phút.",
    "• Pháp lý & Liên hệ: CÔNG TY CỔ PHẦN GOCHEAP · MSDN: 0110738576 · Hotline duy nhất: 024 7300 0636 · Email: hotro@gocheap.vn · gocheap.vn.",
    "• Tuân thủ BCT (Luật TMĐT 122/2025, NĐ 248/2026) & BCA (Luật BVDLCN 91/2025, NĐ 356/2025): Checkbox đồng ý DLCN KHÔNG tick sẵn · Che SĐT (09xx xxx 141) · Xóa GPS thô sau 90 ngày · Hủy chuyến miễn phí."
  ].join("\n"),
  14,
  "Regular",
  "color/neutral",
  { lh: 22 }
);
rulesCard.appendChild(rulesBody);
rulesBody.layoutSizingHorizontal = "FILL";
rulesBody.textAutoResize = "HEIGHT";

const manifestCard = mkVStack("_AI MANIFEST", 860, 24, 12, "color/card", "color/border", "radius/lg");
infoRow.appendChild(manifestCard);
manifestCard.layoutSizingHorizontal = "FIXED";
manifestCard.resize(860, 100);

const manifestTitle = mkText("_AI MANIFEST (design:os / figma-agent SSOT)", 18, "Bold", "color/secondary", { lh: 26 });
manifestCard.appendChild(manifestTitle);
manifestTitle.layoutSizingHorizontal = "FILL";
manifestTitle.textAutoResize = "HEIGHT";

const localTextStyles = await figma.getLocalTextStylesAsync();
const localPaintStyles = await figma.getLocalPaintStylesAsync();
const manifestBody = mkText(
  [
    "schema: design-os-figma-manifest/1",
    "file: GOCheap - Audit by JANG (key: QarTNDdfB5mXzRYE4JfKbY)",
    "unified_page: Design System (42:31292)",
    `variable_collections: Primitives (${primByName.size} vars), Semantic (${semByName.size} vars)`,
    `styles: ${localTextStyles.length} Text Styles (100% Be Vietnam Pro), ${localPaintStyles.length} Paint Styles`,
    "sections: 00 Manifest | 01 Foundations | 02 Brand 3.0 & Compliance | 03 Icons | 04 Core | 05 Legacy",
    "guard: figma.root.name === 'GOCheap - Audit by JANG'",
    "local_ssot: /Users/jangtrinh/Products/gocheap/design/"
  ].join("\n"),
  13,
  "Medium",
  "color/muted-foreground",
  { lh: 20 }
);
manifestCard.appendChild(manifestBody);
manifestBody.layoutSizingHorizontal = "FILL";
manifestBody.textAutoResize = "HEIGHT";

sec00.resizeWithoutConstraints(2200, Math.round(coverContainer.height) + 96);

// ==================== 01 · FOUNDATIONS (TOKENS & TYPOGRAPHY) ====================
sec01.resizeWithoutConstraints(2200, 6000);
const fWrap = mkVStack("Foundations Master Board", 2104, 0, 32, null, null, null);
sec01.appendChild(fWrap);
fWrap.x = 48;
fWrap.y = 48;
fWrap.setSharedPluginData("gocheapDs", "generated", "1");

// A. Color Palette Board
const colorBoard = mkVStack("Color Tokens & Contrast Board", 2104, 28, 24, "color/card", "color/border", "radius/lg");
fWrap.appendChild(colorBoard);
colorBoard.layoutSizingHorizontal = "FILL";

const colorTitle = mkText("01 · Bảng màu Brand 3.0 & Semantic Variables (100% Variable-Bound · Zero Literal Drift)", 18, "Bold", "color/foreground", { lh: 26 });
colorBoard.appendChild(colorTitle);
colorTitle.layoutSizingHorizontal = "FILL";
colorTitle.textAutoResize = "HEIGHT";

const COLOR_GROUPS = [
  {
    title: "Brand 3.0 & Services",
    items: [
      { varName: "color/primary", inkVar: "color/primary-foreground", role: "Primary CTA · Lái xe hộ", wcag: "10.1:1 AAA" },
      { varName: "color/primary-hover", inkVar: "color/primary-foreground", role: "Primary Hover State", wcag: "8.3:1 AAA" },
      { varName: "color/secondary", inkVar: "color/secondary-foreground", role: "Trust · Xe hợp đồng", wcag: "12.1:1 AAA" },
      { varName: "color/service-airport", inkVar: "color/foreground-strong", role: "Service · Xe sân bay", wcag: "6.4:1 AA" },
      { varName: "color/accent", inkVar: "color/accent-foreground", role: "Highlight · GO Yellow", wcag: "13.4:1 AAA" },
      { varName: "color/service-promo", inkVar: "color/foreground-strong", role: "Promo Badge · GO Lime", wcag: "19.2:1 AAA" },
    ],
  },
  {
    title: "Surfaces, Ink & Borders (WCAG Verified)",
    items: [
      { varName: "color/background", inkVar: "color/foreground", role: "Canvas / Card Surface", wcag: "17.4:1 AAA" },
      { varName: "color/background-subtle", inkVar: "color/foreground", role: "Subtle Grouped Surface", wcag: "15.8:1 AAA" },
      { varName: "color/input", inkVar: "color/foreground", role: "Button Muted / Input Bg", wcag: "13.9:1 AAA" },
      { varName: "color/surface-gold-tint", inkVar: "color/foreground", role: "Gold Tint Surface", wcag: "15.2:1 AAA" },
      { varName: "color/surface-indigo-tint", inkVar: "color/secondary", role: "Indigo / Compliance Tint", wcag: "10.0:1 AAA" },
      { varName: "color/foreground", inkVar: "color/background", role: "Ink Primary (#1A1A1A)", wcag: "17.4:1 AAA" },
      { varName: "color/neutral", inkVar: "color/background", role: "Ink Secondary (#4A4A4A)", wcag: "8.9:1 AAA" },
      { varName: "color/muted-foreground", inkVar: "color/background", role: "Ink Muted AA (#5E5E5E)", wcag: "6.5:1 AA" },
      { varName: "color/border", inkVar: "color/foreground", role: "Border Default (#D2D2D7)", wcag: "Border" },
    ],
  },
  {
    title: "Semantic Status (AA >= 4.5:1)",
    items: [
      { varName: "color/success", inkVar: "color/success-foreground", role: "Verified / Active", wcag: "5.0:1 AA" },
      { varName: "color/success-surface", inkVar: "color/success", role: "Success Soft Surface", wcag: "4.6:1 AA" },
      { varName: "color/warning", inkVar: "color/warning-foreground", role: "Attention / SLA", wcag: "5.0:1 AA" },
      { varName: "color/warning-surface", inkVar: "color/warning", role: "Warning Soft Surface", wcag: "4.6:1 AA" },
      { varName: "color/destructive", inkVar: "color/destructive-foreground", role: "Error / Cancel", wcag: "4.8:1 AA" },
      { varName: "color/destructive-surface", inkVar: "color/destructive", role: "Error Soft Surface", wcag: "4.5:1 AA" },
      { varName: "color/info", inkVar: "color/info-foreground", role: "Info / BCA Notice", wcag: "6.7:1 AA" },
      { varName: "color/info-surface", inkVar: "color/info", role: "Info Soft Surface", wcag: "5.9:1 AA" },
    ],
  },
];

for (const grp of COLOR_GROUPS) {
  const grpBox = mkVStack(`Group · ${grp.title}`, 2048, 0, 12, null, null, null);
  colorBoard.appendChild(grpBox);
  grpBox.layoutSizingHorizontal = "FILL";

  const grpLabel = mkText(grp.title, 14, "SemiBold", "color/neutral", { lh: 20 });
  grpBox.appendChild(grpLabel);
  grpLabel.layoutSizingHorizontal = "FILL";
  grpLabel.textAutoResize = "HEIGHT";

  const row = figma.createFrame();
  row.name = `Row · ${grp.title}`;
  row.layoutMode = "HORIZONTAL";
  row.layoutWrap = "WRAP";
  row.primaryAxisSizingMode = "FIXED";
  row.counterAxisSizingMode = "AUTO";
  row.resize(2048, 100);
  row.itemSpacing = 16;
  row.counterAxisSpacing = 16;
  row.fills = [];
  grpBox.appendChild(row);
  row.layoutSizingHorizontal = "FILL";

  for (const item of grp.items) {
    const v = semByName.get(item.varName);
    if (!v) throw new Error("Missing semantic color var: " + item.varName);
    const hex = rgbHex(resolveHex(v));

    const card = mkVStack(item.varName, 214, 12, 8, "color/background-subtle", "color/border", "radius/md");
    row.appendChild(card);
    card.layoutSizingHorizontal = "FIXED";
    card.resize(214, 100);

    const swatch = figma.createFrame();
    swatch.name = "Swatch";
    swatch.layoutMode = "HORIZONTAL";
    swatch.primaryAxisAlignItems = "SPACE_BETWEEN";
    swatch.counterAxisAlignItems = "CENTER";
    swatch.primaryAxisSizingMode = "FIXED";
    swatch.counterAxisSizingMode = "FIXED";
    swatch.paddingLeft = 12;
    swatch.paddingRight = 12;
    swatch.fills = [boundSolid(v)];
    swatch.strokes = [boundSolid(semByName.get("color/border"))];
    swatch.strokeWeight = 1;
    bindRadius(swatch, "radius/sm");
    card.appendChild(swatch);
    swatch.resize(190, 52);
    swatch.layoutSizingHorizontal = "FILL";

    const aa = mkText("Aa", 16, "Bold", item.inkVar, { lh: 24, autoResize: "WIDTH_AND_HEIGHT" });
    swatch.appendChild(aa);
    const wcagBadge = mkText(item.wcag, 11, "SemiBold", item.inkVar, { lh: 14, autoResize: "WIDTH_AND_HEIGHT" });
    swatch.appendChild(wcagBadge);

    const nameTxt = mkText(item.varName, 12, "Bold", "color/foreground", { lh: 16 });
    card.appendChild(nameTxt);
    nameTxt.layoutSizingHorizontal = "FILL";
    nameTxt.textAutoResize = "HEIGHT";

    const metaTxt = mkText(`${hex} · ${item.role}`, 11, "Regular", "color/muted-foreground", { lh: 14 });
    card.appendChild(metaTxt);
    metaTxt.layoutSizingHorizontal = "FILL";
    metaTxt.textAutoResize = "HEIGHT";
  }
}

// B. Lower Row: Typography Ramp + Spacing & Radius Scales
const lowerRow = mkHStack("Type & Scale Row", 0, 24, null, null, null);
fWrap.appendChild(lowerRow);
lowerRow.counterAxisSizingMode = "AUTO";
lowerRow.primaryAxisSizingMode = "FIXED";
lowerRow.resize(2104, 100);
lowerRow.layoutSizingHorizontal = "FILL";

const typoBoard = mkVStack("02 · Typography Ramp (14 Local Text Styles · 100% Be Vietnam Pro)", 1340, 28, 16, "color/card", "color/border", "radius/lg");
lowerRow.appendChild(typoBoard);
typoBoard.layoutSizingHorizontal = "FIXED";
typoBoard.resize(1340, 100);

const typoTitle = mkText("02 · Typography Ramp — 14 Local Text Styles (100% Be Vietnam Pro)", 18, "Bold", "color/foreground", { lh: 26 });
typoBoard.appendChild(typoTitle);
typoTitle.layoutSizingHorizontal = "FILL";
typoTitle.textAutoResize = "HEIGHT";

const sortedStyles = [...localTextStyles].sort((a, b) => b.fontSize - a.fontSize || a.name.localeCompare(b.name));
for (const ts of sortedStyles) {
  const row = mkHStack(ts.name, 10, 16, "color/background-subtle", "color/border-subtle", "radius/sm");
  row.counterAxisAlignItems = "CENTER";
  row.primaryAxisSizingMode = "FIXED";
  row.counterAxisSizingMode = "AUTO";
  typoBoard.appendChild(row);
  row.resize(1284, 44);
  row.layoutSizingHorizontal = "FILL";

  const metaCol = mkVStack("Meta", 340, 0, 2, null, null, null);
  row.appendChild(metaCol);
  metaCol.layoutSizingHorizontal = "FIXED";
  metaCol.resize(340, 40);

  const stName = mkText(ts.name, 13, "Bold", "color/secondary", { lh: 18 });
  metaCol.appendChild(stName);
  stName.layoutSizingHorizontal = "FILL";
  stName.textAutoResize = "HEIGHT";

  const lhVal = ts.lineHeight && ts.lineHeight.unit === "PIXELS" ? `${ts.lineHeight.value}px` : "AUTO";
  const stSpec = mkText(`${ts.fontName.family} · ${ts.fontName.style} · ${ts.fontSize}px / ${lhVal}`, 11, "Regular", "color/muted-foreground", { lh: 14 });
  metaCol.appendChild(stSpec);
  stSpec.layoutSizingHorizontal = "FILL";
  stSpec.textAutoResize = "HEIGHT";

  const sample = figma.createText();
  sample.fontName = { family: "Be Vietnam Pro", style: ts.fontName.style };
  sample.characters = "Lái xe hộ · Xe sân bay · Xe hợp đồng — 024 7300 0636";
  await sample.setTextStyleIdAsync(ts.id);
  sample.fills = [boundSolid(semByName.get("color/foreground"))];
  row.appendChild(sample);
  sample.layoutSizingHorizontal = "FILL";
  sample.textAutoResize = "HEIGHT";
}

// C. Spacing & Radius Board
const scaleBoard = mkVStack("03 · Spacing (4px Grid) & Border Radius (4 Steps)", 740, 28, 20, "color/card", "color/border", "radius/lg");
lowerRow.appendChild(scaleBoard);
scaleBoard.layoutSizingHorizontal = "FIXED";
scaleBoard.resize(740, 100);

const spTitle = mkText("03 · Spacing (4px Grid) & Radius (<= 4 Steps)", 18, "Bold", "color/foreground", { lh: 26 });
scaleBoard.appendChild(spTitle);
spTitle.layoutSizingHorizontal = "FILL";
spTitle.textAutoResize = "HEIGHT";

const spacingList = [
  "spacing/1", "spacing/2", "spacing/3", "spacing/4",
  "spacing/5", "spacing/6", "spacing/8", "spacing/10", "spacing/12",
];
for (const spName of spacingList) {
  const v = primByName.get(spName);
  const px = v.valuesByMode[primCol.modes[0].modeId];
  const r = mkHStack(spName, 8, 12, "color/background-subtle", null, "radius/sm");
  r.counterAxisAlignItems = "CENTER";
  r.primaryAxisSizingMode = "FIXED";
  r.counterAxisSizingMode = "AUTO";
  scaleBoard.appendChild(r);
  r.resize(684, 32);
  r.layoutSizingHorizontal = "FILL";

  const lbl = mkText(`${spName} (${px}px)`, 12, "SemiBold", "color/foreground", { lh: 16 });
  r.appendChild(lbl);
  lbl.layoutSizingHorizontal = "FIXED";
  lbl.resize(150, 16);

  const bar = figma.createRectangle();
  bar.name = "Spacing Bar";
  bar.fills = [boundSolid(semByName.get("color/primary"))];
  bar.cornerRadius = 2;
  r.appendChild(bar);
  bar.resize(Math.max(4, px * 4), 14);
}

const radTitle = mkText("Border Radius Steps (Variable-Bound)", 14, "SemiBold", "color/neutral", { lh: 20 });
scaleBoard.appendChild(radTitle);
radTitle.layoutSizingHorizontal = "FILL";
radTitle.textAutoResize = "HEIGHT";

const radRow = mkHStack("Radius Chips", 0, 14, null, null, null);
scaleBoard.appendChild(radRow);
radRow.layoutSizingHorizontal = "FILL";

for (const radName of ["radius/sm", "radius/md", "radius/lg", "radius/pill"]) {
  const rv = primByName.get(radName);
  const px = rv.valuesByMode[primCol.modes[0].modeId];
  const chip = mkVStack(radName, 158, 12, 4, "color/surface-indigo-tint", "color/secondary", radName);
  radRow.appendChild(chip);
  chip.layoutSizingHorizontal = "FIXED";
  chip.resize(158, 64);

  const t1 = mkText(radName, 12, "Bold", "color/secondary", { lh: 16 });
  chip.appendChild(t1);
  t1.layoutSizingHorizontal = "FILL";
  t1.textAutoResize = "HEIGHT";

  const t2 = mkText(`${px}px`, 11, "Medium", "color/neutral", { lh: 14 });
  chip.appendChild(t2);
  t2.layoutSizingHorizontal = "FILL";
  t2.textAutoResize = "HEIGHT";
}

sec01.resizeWithoutConstraints(2200, Math.round(fWrap.height) + 96);

// ==================== DARK PREVIEW FOR WHITE LOGO IN SEC 02 ====================
const logoMaster = await figma.getNodeByIdAsync("5009:16607");
if (logoMaster && logoMaster.parent === sec02) {
  const darkLogoCard = mkVStack("Logo Dark Surface Preview (Brand/Logo GOCheap)", 260, 16, 8, "color/secondary", null, "radius/md");
  sec02.appendChild(darkLogoCard);
  darkLogoCard.setSharedPluginData("gocheapDs", "generated", "1");
  const logoInst = logoMaster.createInstance();
  darkLogoCard.appendChild(logoInst);
  const cap = mkText("Logo trên nền tối (#47118D)", 11, "Medium", "color/secondary-foreground", { lh: 14 });
  darkLogoCard.appendChild(cap);
  cap.layoutSizingHorizontal = "FILL";
  cap.textAutoResize = "HEIGHT";

  // Place below existing rows in sec02 with 48px padding
  let maxY = 48;
  for (const c of sec02.children) {
    if (c !== darkLogoCard) {
      const bottom = Math.round(c.y + c.height);
      if (bottom > maxY) maxY = bottom;
    }
  }
  darkLogoCard.x = 48;
  darkLogoCard.y = maxY + 32;
  sec02.resizeWithoutConstraints(2200, Math.round(darkLogoCard.y + darkLogoCard.height + 48));
}

// Re-stack all 6 sections cleanly top-to-bottom
const ordered = [sec00, sec01, sec02, sec03, sec04, sec05];
let stackY = 0;
const layout = [];
for (const sec of ordered) {
  sec.x = 0;
  sec.y = stackY;
  layout.push({ name: sec.name, x: Math.round(sec.x), y: Math.round(sec.y), w: Math.round(sec.width), h: Math.round(sec.height) });
  stackY += Math.round(sec.height) + 80;
}

return {
  sec00: { w: Math.round(sec00.width), h: Math.round(sec00.height) },
  sec01: { w: Math.round(sec01.width), h: Math.round(sec01.height) },
  layout,
};
