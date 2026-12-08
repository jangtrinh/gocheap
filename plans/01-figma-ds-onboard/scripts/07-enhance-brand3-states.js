if (figma.root.name !== "GOCheap - Audit by JANG") {
  throw new Error("Wrong file: " + figma.root.name);
}

const dsPage = figma.root.children.find((p) => p.name === "Design System");
if (!dsPage) throw new Error("Missing Design System page");
await dsPage.loadAsync();
await figma.setCurrentPageAsync(dsPage);

for (const st of ["Regular", "Medium", "SemiBold", "Bold"]) {
  await figma.loadFontAsync({ family: "Be Vietnam Pro", style: st });
}

const cols = await figma.variables.getLocalVariableCollectionsAsync();
const vars = await figma.variables.getLocalVariablesAsync();
const primCol = cols.find((c) => c.name === "Primitives");
const semCol = cols.find((c) => c.name === "Semantic");
const primByName = new Map(vars.filter((v) => v.variableCollectionId === primCol.id).map((v) => [v.name, v]));
const semByName = new Map(vars.filter((v) => v.variableCollectionId === semCol.id).map((v) => [v.name, v]));

function resolveHex(v) {
  const modeId = v.variableCollectionId === semCol.id ? semCol.modes[0].modeId : primCol.modes[0].modeId;
  let val = v.valuesByMode[modeId];
  if (val && val.type === "VARIABLE_ALIAS") {
    const t = vars.find((x) => x.id === val.id);
    if (t) val = t.valuesByMode[primCol.modes[0].modeId];
  }
  return val;
}

function boundSolid(varName) {
  const v = semByName.get(varName) || primByName.get(varName);
  if (!v) throw new Error("Missing var: " + varName);
  const rgba = resolveHex(v);
  const solid = { type: "SOLID", color: { r: rgba.r, g: rgba.g, b: rgba.b }, opacity: 1 };
  return figma.variables.setBoundVariableForPaint(solid, "color", v);
}

function bindRadius(node, radiusVarName) {
  const v = primByName.get(radiusVarName);
  const num = v.valuesByMode[primCol.modes[0].modeId];
  node.cornerRadius = num;
  node.setBoundVariable("topLeftRadius", v);
  node.setBoundVariable("topRightRadius", v);
  node.setBoundVariable("bottomLeftRadius", v);
  node.setBoundVariable("bottomRightRadius", v);
}

const sec00 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "00 · Cover & AI Manifest");
const sec01 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "01 · Foundations (Tokens & Typography)");
const sec02 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "02 · Brand 3.0 & Compliance UI Kit");
const sec03 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "03 · Icons");
const sec04 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "04 · Core Components (Active Library)");
const sec05 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "05 · Legacy & Archive (Reference Only)");
if (!sec00 || !sec01 || !sec02 || !sec03 || !sec04 || !sec05) throw new Error("Missing sections");

// Remove prior generated variant sets if re-running
for (const c of [...sec02.children]) {
  if ((c.name === "Brand 3.0 / Button" || c.name === "Brand 3.0 / Consent Checkbox") && c.getSharedPluginData("gocheapDs", "generatedSet") === "1") {
    c.remove();
  }
}

// Expand sec02 first
sec02.resizeWithoutConstraints(2200, 2000);

// Find bottom below non-set items in sec02
const darkLogoCard = sec02.children.find((c) => c.name.startsWith("Logo Dark Surface Preview"));
const anchorY = darkLogoCard ? Math.round(darkLogoCard.y) : 340;
const startXBtn = darkLogoCard ? Math.round(darkLogoCard.x + darkLogoCard.width + 48) : 48;

// 1. Build Brand 3.0 / Button (Tone=Primary|Secondary, State=Default|Disabled)
const btnVariants = [];
const btnSpecs = [
  { tone: "Primary", state: "Default", fill: "color/primary", fg: "color/primary-foreground", label: "Xác nhận đặt lịch" },
  { tone: "Primary", state: "Disabled", fill: "color/input", fg: "color/muted-foreground", label: "Xác nhận đặt lịch" },
  { tone: "Secondary", state: "Default", fill: "color/secondary", fg: "color/secondary-foreground", label: "Đặt xe hợp đồng" },
  { tone: "Secondary", state: "Disabled", fill: "color/input", fg: "color/muted-foreground", label: "Đặt xe hợp đồng" },
];

for (const sp of btnSpecs) {
  const comp = figma.createComponent();
  comp.name = `Tone=${sp.tone}, State=${sp.state}`;
  sec02.appendChild(comp);
  comp.layoutMode = "HORIZONTAL";
  comp.primaryAxisAlignItems = "CENTER";
  comp.counterAxisAlignItems = "CENTER";
  comp.primaryAxisSizingMode = "FIXED";
  comp.counterAxisSizingMode = "FIXED";
  comp.resize(343, 48);
  comp.layoutSizingHorizontal = "FIXED";
  comp.layoutSizingVertical = "FIXED";
  comp.paddingLeft = 16;
  comp.paddingRight = 16;
  comp.itemSpacing = 8;
  comp.fills = [boundSolid(sp.fill)];
  bindRadius(comp, "radius/md");

  const txt = figma.createText();
  txt.fontName = { family: "Be Vietnam Pro", style: "SemiBold" };
  txt.fontSize = 16;
  txt.lineHeight = { unit: "PIXELS", value: 24 };
  txt.characters = sp.label;
  txt.fills = [boundSolid(sp.fg)];
  txt.textAutoResize = "WIDTH_AND_HEIGHT";
  comp.appendChild(txt);
  btnVariants.push(comp);
}

const btnSet = figma.combineAsVariants(btnVariants, sec02);
btnSet.name = "Brand 3.0 / Button";
btnSet.setSharedPluginData("gocheapDs", "generatedSet", "1");
btnSet.setSharedPluginData("gocheapDs", "status", "canonical");
btnSet.setSharedPluginData("gocheapDs", "section", sec02.name);
btnSet.fills = [];
btnSet.strokes = [boundSolid("color/service-airport")];
btnSet.strokeWeight = 1;
btnSet.dashPattern = [6, 4];
bindRadius(btnSet, "radius/md");

// Grid the 4 variants cleanly (2 cols x 2 rows)
const pad = 20;
const gX = 20;
const gY = 16;
btnVariants[0].x = pad;
btnVariants[0].y = pad;
btnVariants[1].x = pad + 343 + gX;
btnVariants[1].y = pad;
btnVariants[2].x = pad;
btnVariants[2].y = pad + 48 + gY;
btnVariants[3].x = pad + 343 + gX;
btnVariants[3].y = pad + 48 + gY;
btnSet.resize(pad * 2 + 343 * 2 + gX, pad * 2 + 48 * 2 + gY);
btnSet.x = startXBtn;
btnSet.y = anchorY;

// 2. Build Brand 3.0 / Consent Checkbox (Checked=False|True, State=Default|Disabled)
const chkVariants = [];
const chkSpecs = [
  { checked: "False", state: "Default", boxFill: "color/background", boxStroke: "color/secondary", fg: "color/foreground", showTick: false },
  { checked: "True", state: "Default", boxFill: "color/secondary", boxStroke: "color/secondary", fg: "color/foreground", showTick: true },
  { checked: "False", state: "Disabled", boxFill: "color/input", boxStroke: "color/border", fg: "color/muted-foreground", showTick: false },
  { checked: "True", state: "Disabled", boxFill: "color/border-strong", boxStroke: "color/border-strong", fg: "color/muted-foreground", showTick: true },
];

for (const sp of chkSpecs) {
  const comp = figma.createComponent();
  comp.name = `Checked=${sp.checked}, State=${sp.state}`;
  sec02.appendChild(comp);
  comp.layoutMode = "HORIZONTAL";
  comp.primaryAxisAlignItems = "MIN";
  comp.counterAxisAlignItems = "CENTER";
  comp.primaryAxisSizingMode = "FIXED";
  comp.counterAxisSizingMode = "FIXED";
  comp.resize(360, 44);
  comp.layoutSizingHorizontal = "FIXED";
  comp.layoutSizingVertical = "FIXED";
  comp.paddingLeft = 4;
  comp.paddingRight = 4;
  comp.itemSpacing = 12;
  comp.fills = [];

  const box = figma.createFrame();
  box.name = "Checkbox Box";
  box.layoutMode = "HORIZONTAL";
  box.primaryAxisAlignItems = "CENTER";
  box.counterAxisAlignItems = "CENTER";
  box.primaryAxisSizingMode = "FIXED";
  box.counterAxisSizingMode = "FIXED";
  box.resize(20, 20);
  box.layoutSizingHorizontal = "FIXED";
  box.layoutSizingVertical = "FIXED";
  box.fills = [boundSolid(sp.boxFill)];
  box.strokes = [boundSolid(sp.boxStroke)];
  box.strokeWeight = 1.5;
  bindRadius(box, "radius/sm");
  comp.appendChild(box);

  if (sp.showTick) {
    const tick = figma.createVector();
    tick.name = "Checkmark";
    tick.vectorPaths = [{
      windingRule: "NONE",
      data: "M 4 10 L 8 14 L 16 6",
    }];
    tick.strokes = [boundSolid("color/secondary-foreground")];
    tick.strokeWeight = 2;
    tick.strokeCap = "ROUND";
    tick.strokeJoin = "ROUND";
    tick.fills = [];
    box.appendChild(tick);
    tick.resize(12, 8);
  }

  const label = figma.createText();
  label.fontName = { family: "Be Vietnam Pro", style: "Regular" };
  label.fontSize = 12;
  label.lineHeight = { unit: "PIXELS", value: 16 };
  label.characters = "Tôi đồng ý Chính sách bảo vệ DLCN (chưa tick sẵn)";
  label.fills = [boundSolid(sp.fg)];
  comp.appendChild(label);
  label.layoutSizingHorizontal = "FILL";
  label.textAutoResize = "HEIGHT";

  chkVariants.push(comp);
}

const chkSet = figma.combineAsVariants(chkVariants, sec02);
chkSet.name = "Brand 3.0 / Consent Checkbox";
chkSet.setSharedPluginData("gocheapDs", "generatedSet", "1");
chkSet.setSharedPluginData("gocheapDs", "status", "canonical");
chkSet.setSharedPluginData("gocheapDs", "section", sec02.name);
chkSet.fills = [];
chkSet.strokes = [boundSolid("color/service-airport")];
chkSet.strokeWeight = 1;
chkSet.dashPattern = [6, 4];
bindRadius(chkSet, "radius/md");

chkVariants[0].x = pad;
chkVariants[0].y = pad;
chkVariants[1].x = pad + 360 + gX;
chkVariants[1].y = pad;
chkVariants[2].x = pad;
chkVariants[2].y = pad + 44 + gY;
chkVariants[3].x = pad + 360 + gX;
chkVariants[3].y = pad + 44 + gY;
chkSet.resize(pad * 2 + 360 * 2 + gX, pad * 2 + 44 * 2 + gY);
chkSet.x = Math.round(btnSet.x + btnSet.width + 48);
chkSet.y = anchorY;

// Resize sec02 cleanly to fit everything + 48px pad
let maxRight = 2200;
let maxBottom = 400;
for (const c of sec02.children) {
  if (c.x + c.width + 48 > maxRight) maxRight = Math.round(c.x + c.width + 48);
  if (c.y + c.height + 48 > maxBottom) maxBottom = Math.round(c.y + c.height + 48);
}
sec02.resizeWithoutConstraints(maxRight, maxBottom);

// Update _AI MANIFEST count text inside sec00 if present (48 -> 50 masters)
const manifestCard = sec00.findOne((n) => n.name === "_AI MANIFEST" && n.type === "FRAME");
if (manifestCard) {
  const txtNodes = manifestCard.findAllWithCriteria({ types: ["TEXT"] });
  for (const t of txtNodes) {
    if (t.characters.includes("sections:")) {
      t.characters = t.characters.replace(
        "sections: 00 Manifest | 01 Foundations | 02 Brand 3.0 & Compliance | 03 Icons | 04 Core | 05 Legacy",
        "masters: 50 unified on Design System (30 sets + 20 standalone) · 0 on other pages\nsections: 00 Manifest | 01 Foundations | 02 Brand 3.0 & Compliance | 03 Icons | 04 Core | 05 Legacy"
      );
    }
  }
}

// Re-stack sections top-to-bottom cleanly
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
  btnSet: { id: btnSet.id, name: btnSet.name, variants: btnSet.children.length, w: Math.round(btnSet.width), h: Math.round(btnSet.height) },
  chkSet: { id: chkSet.id, name: chkSet.name, variants: chkSet.children.length, w: Math.round(chkSet.width), h: Math.round(chkSet.height) },
  layout,
};
