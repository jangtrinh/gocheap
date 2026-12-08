if (figma.root.name !== "GOCheap - Audit by JANG") {
  throw new Error("Wrong file: " + figma.root.name);
}

// 1. Version snapshot backup before mutations
let backupOk = false;
let backupNote = "skipped";
try {
  if (typeof figma.saveVersionHistoryAsync === "function") {
    await figma.saveVersionHistoryAsync("Pre design:os DS 3.0 onboarding backup");
    backupOk = true;
    backupNote = "saved";
  }
} catch (e) {
  backupNote = "tolerated: " + String(e && e.message ? e.message : e);
}

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.slice(0, 2), 16) / 255,
    g: parseInt(h.slice(2, 4), 16) / 255,
    b: parseInt(h.slice(4, 6), 16) / 255,
  };
}

// 2. Load fonts upfront
const bvpStylesToLoad = ["Light", "Regular", "Medium", "SemiBold", "Bold"];
for (const st of bvpStylesToLoad) {
  await figma.loadFontAsync({ family: "Be Vietnam Pro", style: st });
}
for (const st of ["Regular", "Medium", "SemiBold", "Bold"]) {
  try {
    await figma.loadFontAsync({ family: "Plus Jakarta Sans", style: st });
  } catch (_) {}
}

// 3. Upsert Variable Collections: Primitives & Semantic
const existingCols = await figma.variables.getLocalVariableCollectionsAsync();
const existingVars = await figma.variables.getLocalVariablesAsync();

function findOrCreateCollection(name) {
  let col = existingCols.find((c) => c.name === name);
  if (!col) {
    col = figma.variables.createVariableCollection(name);
  }
  const modeId = col.modes[0].modeId;
  if (col.modes[0].name !== "Light") {
    col.renameMode(modeId, "Light");
  }
  return { col, modeId };
}

const prim = findOrCreateCollection("Primitives");
const sem = findOrCreateCollection("Semantic");

function upsertVariable(colInfo, name, resolvedType) {
  const existing = existingVars.find(
    (v) => v.variableCollectionId === colInfo.col.id && v.name === name
  );
  if (existing) return existing;
  const created = figma.variables.createVariable(name, colInfo.col, resolvedType);
  existingVars.push(created);
  return created;
}

const PRIMITIVE_COLORS = {
  "primitive/brand-gold": "#F9A11B",
  "primitive/brand-gold-hover": "#E5900F",
  "primitive/brand-yellow": "#FFC630",
  "primitive/brand-lime": "#FFFD6D",
  "primitive/brand-indigo": "#47118D",
  "primitive/brand-violet": "#9968D8",
  "primitive/brand-gold-tint": "#FEECD1",
  "primitive/brand-indigo-tint": "#EDE7F4",
  "primitive/neutral-0": "#FFFFFF",
  "primitive/neutral-50": "#F8F9FA",
  "primitive/neutral-100": "#F4F4F4",
  "primitive/neutral-150": "#F5F5F5",
  "primitive/neutral-200": "#E3E6E8",
  "primitive/neutral-300": "#D2D2D7",
  "primitive/neutral-400": "#B3BBBF",
  "primitive/neutral-500": "#A0A0A0",
  "primitive/neutral-600": "#8A8A8A",
  "primitive/neutral-650": "#7F7F7F",
  "primitive/neutral-700": "#5E5E5E",
  "primitive/neutral-800": "#4A4A4A",
  "primitive/neutral-900": "#1A1A1A",
  "primitive/neutral-950": "#000000",
  "primitive/green-700": "#15803D",
  "primitive/green-100": "#DCFCE7",
  "primitive/amber-700": "#B45309",
  "primitive/amber-100": "#FEF3C7",
  "primitive/red-600": "#DC2626",
  "primitive/red-100": "#FEE2E2",
  "primitive/blue-700": "#1D4ED8",
  "primitive/blue-100": "#DBEAFE",
};

const SPACING_FLOATS = {
  "spacing/1": 4,
  "spacing/2": 8,
  "spacing/3": 12,
  "spacing/4": 16,
  "spacing/5": 20,
  "spacing/6": 24,
  "spacing/8": 32,
  "spacing/10": 40,
  "spacing/12": 48,
};

const RADIUS_FLOATS = {
  "radius/sm": 4,
  "radius/md": 8,
  "radius/lg": 12,
  "radius/pill": 9999,
};

const primVarMap = {};
for (const [name, hex] of Object.entries(PRIMITIVE_COLORS)) {
  const v = upsertVariable(prim, name, "COLOR");
  const rgb = hexToRgb(hex);
  v.setValueForMode(prim.modeId, { r: rgb.r, g: rgb.g, b: rgb.b, a: 1 });
  primVarMap[name] = v;
}
for (const [name, num] of Object.entries(SPACING_FLOATS)) {
  const v = upsertVariable(prim, name, "FLOAT");
  v.setValueForMode(prim.modeId, num);
  v.scopes = ["GAP", "WIDTH_HEIGHT"];
  primVarMap[name] = v;
}
for (const [name, num] of Object.entries(RADIUS_FLOATS)) {
  const v = upsertVariable(prim, name, "FLOAT");
  v.setValueForMode(prim.modeId, num);
  v.scopes = ["CORNER_RADIUS"];
  primVarMap[name] = v;
}

const SEMANTIC_MAP = {
  "color/background": "primitive/neutral-0",
  "color/foreground": "primitive/neutral-900",
  "color/background-subtle": "primitive/neutral-100",
  "color/foreground-strong": "primitive/neutral-950",
  "color/card": "primitive/neutral-0",
  "color/card-foreground": "primitive/neutral-900",
  "color/popover": "primitive/neutral-0",
  "color/popover-foreground": "primitive/neutral-900",
  "color/primary": "primitive/brand-gold",
  "color/primary-hover": "primitive/brand-gold-hover",
  "color/primary-foreground": "primitive/neutral-950",
  "color/secondary": "primitive/brand-indigo",
  "color/secondary-foreground": "primitive/neutral-0",
  "color/muted": "primitive/neutral-100",
  "color/muted-foreground": "primitive/neutral-700",
  "color/accent": "primitive/brand-yellow",
  "color/accent-foreground": "primitive/neutral-950",
  "color/border": "primitive/neutral-300",
  "color/border-subtle": "primitive/neutral-150",
  "color/border-strong": "primitive/neutral-400",
  "color/input": "primitive/neutral-200",
  "color/ring": "primitive/brand-indigo",
  "color/destructive": "primitive/red-600",
  "color/destructive-foreground": "primitive/neutral-0",
  "color/destructive-surface": "primitive/red-100",
  "color/success": "primitive/green-700",
  "color/success-foreground": "primitive/neutral-0",
  "color/success-surface": "primitive/green-100",
  "color/warning": "primitive/amber-700",
  "color/warning-foreground": "primitive/neutral-0",
  "color/warning-surface": "primitive/amber-100",
  "color/info": "primitive/blue-700",
  "color/info-foreground": "primitive/neutral-0",
  "color/info-surface": "primitive/blue-100",
  "color/neutral": "primitive/neutral-800",
  "color/surface-gold-tint": "primitive/brand-gold-tint",
  "color/surface-indigo-tint": "primitive/brand-indigo-tint",
  "color/service-airport": "primitive/brand-violet",
  "color/service-promo": "primitive/brand-lime",
};

const semVarMap = {};
for (const [semName, primName] of Object.entries(SEMANTIC_MAP)) {
  const targetPrim = primVarMap[primName];
  if (!targetPrim) throw new Error("Missing primitive var: " + primName);
  const v = upsertVariable(sem, semName, "COLOR");
  v.setValueForMode(sem.modeId, figma.variables.createVariableAlias(targetPrim));
  semVarMap[semName] = v;
}

// 4. Standardize ALL 14 local Text Styles to Be Vietnam Pro + 4px-rhythm line heights
const lineHeightsBySize = {
  24: 32,
  20: 28,
  18: 26,
  16: 24,
  14: 20,
  12: 16,
  11: 14,
};

const textStyles = await figma.getLocalTextStylesAsync();
const updatedTextStyles = [];
for (const ts of textStyles) {
  const prevFont = ts.fontName ? `${ts.fontName.family}/${ts.fontName.style}` : "unknown";
  const weightStyle = bvpStylesToLoad.includes(ts.fontName?.style) ? ts.fontName.style : "Regular";
  if (ts.fontName.family !== "Be Vietnam Pro" || ts.fontName.style !== weightStyle) {
    ts.fontName = { family: "Be Vietnam Pro", style: weightStyle };
  }
  const targetLh = lineHeightsBySize[ts.fontSize];
  if (targetLh) {
    ts.lineHeight = { unit: "PIXELS", value: targetLh };
  }
  updatedTextStyles.push({
    id: ts.id,
    name: ts.name,
    prevFont,
    newFont: `${ts.fontName.family}/${ts.fontName.style}`,
    size: ts.fontSize,
    lh: ts.lineHeight,
  });
}

// 5. Upsert Brand 3.0 Semantic Paint Styles (keeping legacy 16 styles intact)
const PAINT_STYLE_SPECS = [
  { name: "Brand 3.0/Primary Gold", semVar: "color/primary", primHex: "#F9A11B" },
  { name: "Brand 3.0/Royal Indigo", semVar: "color/secondary", primHex: "#47118D" },
  { name: "Brand 3.0/Blue Violet", semVar: "color/service-airport", primHex: "#9968D8" },
  { name: "Brand 3.0/Accent Yellow", semVar: "color/accent", primHex: "#FFC630" },
  { name: "Brand 3.0/Ink Primary", semVar: "color/foreground", primHex: "#1A1A1A" },
  { name: "Brand 3.0/Ink Secondary", semVar: "color/neutral", primHex: "#4A4A4A" },
  { name: "Brand 3.0/Ink Muted", semVar: "color/muted-foreground", primHex: "#5E5E5E" },
  { name: "Brand 3.0/Surface Canvas", semVar: "color/background", primHex: "#FFFFFF" },
  { name: "Brand 3.0/Surface Subtle", semVar: "color/background-subtle", primHex: "#F4F4F4" },
  { name: "Brand 3.0/Tint Gold", semVar: "color/surface-gold-tint", primHex: "#FEECD1" },
  { name: "Brand 3.0/Tint Indigo", semVar: "color/surface-indigo-tint", primHex: "#EDE7F4" },
  { name: "Brand 3.0/Border Default", semVar: "color/border", primHex: "#D2D2D7" },
  { name: "Brand 3.0/Status Success", semVar: "color/success", primHex: "#15803D" },
  { name: "Brand 3.0/Status Warning", semVar: "color/warning", primHex: "#B45309" },
  { name: "Brand 3.0/Status Error", semVar: "color/destructive", primHex: "#DC2626" },
  { name: "Brand 3.0/Status Info", semVar: "color/info", primHex: "#1D4ED8" },
];

const localPaintStyles = await figma.getLocalPaintStylesAsync();
const upsertedPaintStyles = [];
for (const spec of PAINT_STYLE_SPECS) {
  let ps = localPaintStyles.find((s) => s.name === spec.name);
  if (!ps) {
    ps = figma.createPaintStyle();
    ps.name = spec.name;
    localPaintStyles.push(ps);
  }
  const semVar = semVarMap[spec.semVar];
  const rgb = hexToRgb(spec.primHex);
  const solid = { type: "SOLID", color: rgb, opacity: 1 };
  const boundPaint = figma.variables.setBoundVariableForPaint(solid, "color", semVar);
  ps.paints = [boundPaint];
  upsertedPaintStyles.push({ id: ps.id, name: ps.name, varId: semVar.id });
}

return {
  backupOk,
  backupNote,
  primitivesCount: Object.keys(primVarMap).length,
  semanticCount: Object.keys(semVarMap).length,
  updatedTextStylesCount: updatedTextStyles.length,
  updatedTextStyles,
  upsertedPaintStylesCount: upsertedPaintStyles.length,
};
