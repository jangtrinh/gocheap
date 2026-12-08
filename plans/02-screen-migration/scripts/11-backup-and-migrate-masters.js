if (figma.root.name !== "GOCheap - Audit by JANG") {
  throw new Error("Wrong file: " + figma.root.name);
}

// 1. Version snapshot backup
let backupNote = "skipped";
try {
  if (typeof figma.saveVersionHistoryAsync === "function") {
    await figma.saveVersionHistoryAsync("Pre 111-screen Brand 3.0 migration backup");
    backupNote = "saved";
  }
} catch (e) {
  backupNote = "tolerated: " + String(e && e.message ? e.message : e);
}

// 2. Load fonts upfront
const BVP_STYLES = [
  "Thin", "Thin Italic",
  "ExtraLight", "ExtraLight Italic",
  "Light", "Light Italic",
  "Regular", "Italic",
  "Medium", "Medium Italic",
  "SemiBold", "SemiBold Italic",
  "Bold", "Bold Italic",
  "ExtraBold", "ExtraBold Italic",
  "Black", "Black Italic",
];
for (const st of BVP_STYLES) {
  try { await figma.loadFontAsync({ family: "Be Vietnam Pro", style: st }); } catch (_) {}
}
for (const fam of ["Plus Jakarta Sans", "Gopher Display", "DM Serif Display", "Inter", "Roboto"]) {
  for (const st of ["Regular", "Medium", "SemiBold", "Bold"]) {
    try { await figma.loadFontAsync({ family: fam, style: st }); } catch (_) {}
  }
}

function mapStyle(style) {
  if (!style) return "Regular";
  const s = style.replace(/\s+/g, "");
  const isItalic = /italic/i.test(style);
  const map = {
    Thin: "Thin", ExtraLight: "ExtraLight", Light: "Light",
    Regular: "Regular", Medium: "Medium", SemiBold: "SemiBold",
    Bold: "Bold", ExtraBold: "ExtraBold", Black: "Black",
  };
  for (const [k, v] of Object.entries(map)) {
    if (s.toLowerCase().startsWith(k.toLowerCase())) {
      return isItalic ? `${v} Italic` : v;
    }
  }
  return isItalic ? "Italic" : "Regular";
}

// 3. Load variable lookup
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const vars = await figma.variables.getLocalVariablesAsync();
const primCol = cols.find((c) => c.name === "Primitives");
const semCol = cols.find((c) => c.name === "Semantic");
if (!primCol || !semCol) throw new Error("Missing Primitives or Semantic collection");

const varByName = new Map();
for (const v of vars) {
  if (v.variableCollectionId === primCol.id || v.variableCollectionId === semCol.id) {
    varByName.set(v.name, v);
  }
}
const varById = new Map(vars.map((v) => [v.id, v]));

function resolveVarRgba(v) {
  const modeId = v.variableCollectionId === semCol.id ? semCol.modes[0].modeId : primCol.modes[0].modeId;
  let val = v.valuesByMode[modeId];
  if (val && val.type === "VARIABLE_ALIAS") {
    const t = varById.get(val.id);
    if (t) val = t.valuesByMode[primCol.modes[0].modeId];
  }
  return val;
}

const rgbHex = (c) => "#" + [c.r, c.g, c.b].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("").toUpperCase();

// Exact hex -> semantic/primitive variable name (for shapes & fills)
const HEX_TO_VAR = {
  "#FFFFFF": "color/background",
  "#F4F4F4": "color/background-subtle",
  "#F5F5F5": "color/border-subtle",
  "#F8F9FA": "primitive/neutral-50",
  "#E3E6E8": "color/input",
  "#D2D2D7": "color/border",
  "#B3BBBF": "color/border-strong",
  "#A0A0A0": "primitive/neutral-500",
  "#8A8A8A": "primitive/neutral-600",
  "#7F7F7F": "primitive/neutral-650",
  "#5E5E5E": "color/muted-foreground",
  "#4A4A4A": "color/neutral",
  "#1A1A1A": "color/foreground",
  "#000000": "color/foreground-strong",
  "#F9A11B": "color/primary",
  "#E5900F": "color/primary-hover",
  "#47118D": "color/secondary",
  "#9968D8": "color/service-airport",
  "#FFC630": "color/accent",
  "#FFFD6D": "color/service-promo",
  "#FEECD1": "color/surface-gold-tint",
  "#EDE7F4": "color/surface-indigo-tint",
  "#15803D": "color/success",
  "#DCFCE7": "color/success-surface",
  "#B45309": "color/warning",
  "#FEF3C7": "color/warning-surface",
  "#DC2626": "color/destructive",
  "#FEE2E2": "color/destructive-surface",
  "#1D4ED8": "color/info",
  "#DBEAFE": "color/info-surface",
};

const TEXT_HEX_TO_VAR = {
  ...HEX_TO_VAR,
  "#FFFFFF": "color/secondary-foreground",
  "#7F7F7F": "color/muted-foreground",
};

function bindSolidPaint(paint, varName) {
  const v = varByName.get(varName);
  if (!v) return null;
  const rgba = resolveVarRgba(v);
  const next = {
    type: "SOLID",
    color: { r: rgba.r, g: rgba.g, b: rgba.b },
    opacity: paint.opacity !== undefined ? paint.opacity : 1,
    visible: paint.visible !== false,
  };
  return figma.variables.setBoundVariableForPaint(next, "color", v);
}

// 4. Bind ALL 14 solid legacy Paint Styles to matching variables (preserving style IDs)
const localPaintStyles = await figma.getLocalPaintStylesAsync();
let boundLegacyStyles = 0;
for (const ps of localPaintStyles) {
  if (ps.name.startsWith("Brand 3.0/")) continue;
  const paints = ps.paints;
  if (!Array.isArray(paints) || paints.length === 0) continue;
  let changed = false;
  const nextPaints = paints.map((p) => {
    if (p.type !== "SOLID" || p.boundVariables?.color) return p;
    const hex = rgbHex(p.color);
    const vName = HEX_TO_VAR[hex];
    if (!vName) return p;
    const bp = bindSolidPaint(p, vName);
    if (bp) { changed = true; return bp; }
    return p;
  });
  if (changed) {
    ps.paints = nextPaints;
    boundLegacyStyles++;
  }
}

// 5. Helper for radius binding
function tryBindRadius(node) {
  if (typeof node.cornerRadius !== "number") return false;
  const r = Math.round(node.cornerRadius);
  if (r === 0) return false;
  let rVarName = null;
  if (r === 4) rVarName = "radius/sm";
  else if (r === 8) rVarName = "radius/md";
  else if (r === 12) rVarName = "radius/lg";
  else if (r >= 40 && r >= Math.min(node.width, node.height) / 2) rVarName = "radius/pill";
  if (!rVarName) return false;
  const rv = varByName.get(rVarName);
  if (!rv) return false;
  if (node.boundVariables?.topLeftRadius) return false;
  node.setBoundVariable("topLeftRadius", rv);
  node.setBoundVariable("topRightRadius", rv);
  node.setBoundVariable("bottomLeftRadius", rv);
  node.setBoundVariable("bottomRightRadius", rv);
  return true;
}

function isYellowOrOrangeBg(node) {
  let p = node.parent;
  while (p && p.type !== "PAGE" && p.type !== "SECTION") {
    if ("fills" in p && Array.isArray(p.fills)) {
      const s = p.fills.find((f) => f.type === "SOLID" && f.visible !== false && (f.opacity ?? 1) > 0.5);
      if (s) {
        const hex = rgbHex(s.color);
        return hex === "#F9A11B" || hex === "#FFC630" || hex === "#FFFD6D" || hex === "#FFC230" || hex === "#F6960C";
      }
      const g = p.fills.find((f) => f.type === "GRADIENT_LINEAR" && f.visible !== false && f.gradientStops?.length > 0);
      if (g) {
        const hex = rgbHex(g.gradientStops[0].color);
        return hex === "#F9A11B" || hex === "#FFC630" || hex === "#FFFD6D" || hex === "#FFC230" || hex === "#F6960C";
      }
    }
    p = p.parent;
  }
  return false;
}

function cleanComplianceText(str) {
  let out = str;
  out = out.replace(/✈️\s*Taxi sân bay/gi, "Xe sân bay");
  out = out.replace(/🏢\s*Taxi doanh nghiệp/gi, "Xe hợp đồng doanh nghiệp");
  out = out.replace(/Taxi sân bay/gi, "Xe sân bay");
  out = out.replace(/Taxi doanh nghiệp/gi, "Xe hợp đồng doanh nghiệp");
  out = out.replace(/\bXe\s*gh[eé]p\b/gi, "Xe hợp đồng");
  out = out.replace(/\bTaxi\b/gi, "Xe hợp đồng");
  out = out.replace(/\bDriverX\b/gi, "GOCheap");
  if (/lorem\s*ipsum/i.test(out)) {
    out = "Ưu đãi 20% chuyến Lái xe hộ — đặt trước 30–60 phút cùng GOCheap (024 7300 0636).";
  }
  return out;
}

// 6. Migrate Design System masters in sections 02, 03, 04
const dsPage = figma.root.children.find((p) => p.name === "Design System");
if (!dsPage) throw new Error("Missing Design System page");
await dsPage.loadAsync();
await figma.setCurrentPageAsync(dsPage);

let fillsBound = 0, strokesBound = 0, radiiBound = 0, fontsFixed = 0, whiteOnYellowFixed = 0, copyFixed = 0;

for (const secName of [
  "02 · Brand 3.0 & Compliance UI Kit",
  "03 · Icons",
  "04 · Core Components (Active Library)",
]) {
  const sec = dsPage.children.find((c) => c.type === "SECTION" && c.name === secName);
  if (!sec) continue;

  const isIconsSec = secName === "03 · Icons";
  const nodes = sec.findAllWithCriteria({ types: ["FRAME", "RECTANGLE", "COMPONENT", "ELLIPSE", "LINE", "TEXT"] });
  for (const n of nodes) {
    if (!n.visible) continue;
    let insideInst = false;
    let p = n.parent;
    while (p && p !== sec) {
      if (p.type === "INSTANCE") { insideInst = true; break; }
      p = p.parent;
    }

    if (n.type === "TEXT") {
      // Skip iOS StatusBar clock "9:41"
      const isStatus = n.characters.trim() === "9:41" || /StatusBar/i.test(n.parent?.name || "") || n.characters.trim() === "UN";
      if (!isStatus) {
        const segs = n.getStyledTextSegments(["fontName"]);
        const nonBvp = segs.filter((sg) => sg.fontName && sg.fontName.family !== "Be Vietnam Pro");
        if (nonBvp.length > 0) {
          for (const sg of nonBvp) {
            const st = mapStyle(sg.fontName.style);
            try { await figma.loadFontAsync({ family: "Be Vietnam Pro", style: st }); } catch (_) {}
            n.setRangeFontName(sg.start, sg.end, { family: "Be Vietnam Pro", style: st });
          }
          fontsFixed++;
        }
      }
      // Fix compliance text (including nested instance text overrides inside DS masters)
      const nextChars = cleanComplianceText(n.characters);
      if (nextChars !== n.characters) {
        const segs = n.getStyledTextSegments(["fontName"]);
        for (const sg of segs) {
          try { await figma.loadFontAsync(sg.fontName); } catch (_) {}
        }
        n.characters = nextChars;
        copyFixed++;
      }
      // Fix white-on-yellow (including nested instance CTA labels inside DS masters) or bind direct master text fill
      if (Array.isArray(n.fills) && n.fills.length > 0) {
        const s0 = n.fills.find((f) => f.type === "SOLID" && f.visible !== false);
        if (s0) {
          const hex = rgbHex(s0.color);
          if (hex === "#FFFFFF" && isYellowOrOrangeBg(n)) {
            n.fills = [bindSolidPaint(s0, "color/primary-foreground")];
            whiteOnYellowFixed++;
            fillsBound++;
          } else if (!insideInst && !s0.boundVariables?.color) {
            const vName = TEXT_HEX_TO_VAR[hex];
            if (vName) {
              const bp = bindSolidPaint(s0, vName);
              if (bp) {
                n.fills = n.fills.map((f) => (f === s0 ? bp : f));
                fillsBound++;
              }
            }
          }
        }
      }
      continue;
    }

    if (insideInst) continue;

    // Bind solid fills & strokes on masters (never mutate vector paths)
    if (!isIconsSec && "fills" in n && Array.isArray(n.fills)) {
      let changed = false;
      const nextFills = n.fills.map((f) => {
        if (f.type !== "SOLID" || f.visible === false || f.boundVariables?.color) return f;
        const vName = HEX_TO_VAR[rgbHex(f.color)];
        if (!vName) return f;
        const bp = bindSolidPaint(f, vName);
        if (bp) { changed = true; return bp; }
        return f;
      });
      if (changed) { n.fills = nextFills; fillsBound++; }
    }
    if (!isIconsSec && "strokes" in n && Array.isArray(n.strokes)) {
      let changed = false;
      const nextStrokes = n.strokes.map((f) => {
        if (f.type !== "SOLID" || f.visible === false || f.boundVariables?.color) return f;
        const vName = HEX_TO_VAR[rgbHex(f.color)];
        if (!vName) return f;
        const bp = bindSolidPaint(f, vName);
        if (bp) { changed = true; return bp; }
        return f;
      });
      if (changed) { n.strokes = nextStrokes; strokesBound++; }
    }
    if ((n.type === "FRAME" || n.type === "RECTANGLE" || n.type === "COMPONENT") && tryBindRadius(n)) {
      radiiBound++;
    }
  }
}

return {
  backupNote,
  boundLegacyStyles,
  fillsBound,
  strokesBound,
  radiiBound,
  fontsFixed,
  whiteOnYellowFixed,
  copyFixed,
};
