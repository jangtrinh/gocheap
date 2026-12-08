if (figma.root.name !== "GOCheap - Audit by JANG") {
  throw new Error("Wrong file: " + figma.root.name);
}

const rgbHex = (c) => "#" + [c.r, c.g, c.b].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("").toUpperCase();

function getNearestBgHex(node) {
  let p = node.parent;
  while (p && p.type !== "PAGE" && p.type !== "SECTION") {
    if ("fills" in p && Array.isArray(p.fills)) {
      const s = p.fills.find((f) => f.type === "SOLID" && f.visible !== false && (f.opacity ?? 1) > 0.5);
      if (s) return rgbHex(s.color);
    }
    p = p.parent;
  }
  return null;
}

const cols = await figma.variables.getLocalVariableCollectionsAsync();
const vars = await figma.variables.getLocalVariablesAsync();
const varById = new Map(vars.map((v) => [v.id, v]));
const primCol = cols.find((c) => c.name === "Primitives");
const semCol = cols.find((c) => c.name === "Semantic");

// Verify Paint Styles have 0 literal drift
const paintStyles = await figma.getLocalPaintStylesAsync();
let boundPaintStyles = 0;
const styleDriftErrors = [];
for (const ps of paintStyles) {
  const p0 = ps.paints && ps.paints[0];
  if (!p0 || p0.type !== "SOLID") continue;
  const bv = p0.boundVariables?.color;
  if (bv && bv.id) {
    boundPaintStyles++;
    const v = varById.get(bv.id);
    let val = v?.valuesByMode[v.variableCollectionId === semCol.id ? semCol.modes[0].modeId : primCol.modes[0].modeId];
    if (val && val.type === "VARIABLE_ALIAS") {
      val = varById.get(val.id)?.valuesByMode[primCol.modes[0].modeId];
    }
    if (!val || Math.abs(p0.color.r - val.r) > 0.004 || Math.abs(p0.color.g - val.g) > 0.004 || Math.abs(p0.color.b - val.b) > 0.004) {
      styleDriftErrors.push(ps.name);
    }
  }
}

const dsPage = figma.root.children.find((p) => p.name === "Design System");
await dsPage.loadAsync();
let boundMasterFills = 0, unboundMasterFills = 0, nonBvp = 0, whiteOnYellow = 0, loremLeft = 0;

for (const secName of ["02 · Brand 3.0 & Compliance UI Kit", "03 · Icons", "04 · Core Components (Active Library)"]) {
  const sec = dsPage.children.find((c) => c.type === "SECTION" && c.name === secName);
  if (!sec) continue;
  for (const n of sec.findAllWithCriteria({ types: ["FRAME", "RECTANGLE", "COMPONENT", "ELLIPSE"] })) {
    if (!n.visible) continue;
    const s0 = Array.isArray(n.fills) ? n.fills.find((f) => f.type === "SOLID" && f.visible !== false) : null;
    if (s0) {
      if (s0.boundVariables?.color) boundMasterFills++;
      else unboundMasterFills++;
    }
  }
  for (const t of sec.findAllWithCriteria({ types: ["TEXT"] })) {
    if (!t.visible) continue;
    const isStatus = t.characters.trim() === "9:41" || /StatusBar/i.test(t.parent?.name || "") || t.characters.trim() === "UN";
    if (!isStatus) {
      const segs = t.getStyledTextSegments(["fontName"]);
      if (segs.some((sg) => !sg.fontName || sg.fontName.family !== "Be Vietnam Pro")) nonBvp++;
    }
    const s0 = Array.isArray(t.fills) ? t.fills.find((f) => f.type === "SOLID" && f.visible !== false) : null;
    if (s0 && rgbHex(s0.color) === "#FFFFFF") {
      const bg = getNearestBgHex(t);
      if (bg === "#F9A11B" || bg === "#FFC630" || bg === "#FFFD6D" || bg === "#FFC230" || bg === "#F6960C") {
        whiteOnYellow++;
      }
    }
    if (/lorem\s*ipsum|\b(taxi|xe\s*gh[eé]p|driverx)\b/i.test(t.characters || "")) loremLeft++;
  }
}

return {
  totalPaintStyles: paintStyles.length,
  boundPaintStyles,
  styleDriftErrors,
  boundMasterFills,
  unboundMasterFills,
  nonBvp,
  whiteOnYellow,
  loremLeft,
};
