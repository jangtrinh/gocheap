if (figma.root.name !== "GOCheap - Audit by JANG") {
  throw new Error("Wrong file: " + figma.root.name);
}

const rgbHex = (c) => "#" + [c.r, c.g, c.b].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("").toUpperCase();

function isInsideInstance(node, stopAt) {
  let p = node.parent;
  while (p && p !== stopAt) {
    if (p.type === "INSTANCE") return true;
    p = p.parent;
  }
  return false;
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

const page = figma.root.children.find((p) => p.name === "Design");
if (!page) throw new Error("Missing Design page");
await page.loadAsync();

let totalSolidFills = 0, boundVarFills = 0, boundOwnRadii = 0;
let nonBvpOwn = 0, whiteOnYellowAll = 0, forbiddenHits = 0, brokenInstances = 0;
const remainingForbidden = [];
const remainingNonBvpOwn = [];

for (const n of page.findAllWithCriteria({ types: ["FRAME", "RECTANGLE", "ELLIPSE", "LINE", "INSTANCE"] })) {
  if (!n.visible) continue;
  if (n.type === "INSTANCE") {
    const mc = await n.getMainComponentAsync();
    if (!mc) brokenInstances++;
  }
  if ("fills" in n && Array.isArray(n.fills)) {
    const s0 = n.fills.find((f) => f.type === "SOLID" && f.visible !== false);
    if (s0) {
      totalSolidFills++;
      if (s0.boundVariables?.color) boundVarFills++;
    }
  }
  if (!isInsideInstance(n, page) && (n.type === "FRAME" || n.type === "RECTANGLE") && n.boundVariables?.topLeftRadius) {
    boundOwnRadii++;
  }
}

for (const t of page.findAllWithCriteria({ types: ["TEXT"] })) {
  if (!t.visible) continue;
  const inInst = isInsideInstance(t, page);
  const isStatus = t.characters.trim() === "9:41" || /StatusBar|Status Bar/i.test(t.parent?.name || "") || t.characters.trim() === "UN";
  if (!inInst && !isStatus) {
    const segs = t.getStyledTextSegments(["fontName"]);
    if (segs.some((sg) => !sg.fontName || sg.fontName.family !== "Be Vietnam Pro")) {
      nonBvpOwn++;
      if (remainingNonBvpOwn.length < 10) remainingNonBvpOwn.push({ id: t.id, chars: t.characters.slice(0, 30), fams: segs.map(s=>s.fontName?.family) });
    }
  }
  const s0 = Array.isArray(t.fills) ? t.fills.find((f) => f.type === "SOLID" && f.visible !== false) : null;
  if (s0 && rgbHex(s0.color) === "#FFFFFF" && isYellowOrOrangeBg(t)) {
    whiteOnYellowAll++;
  }
  if (/lorem\s*ipsum|\b(taxi|xe\s*gh[eé]p|driverx)\b/i.test(t.characters || "")) {
    forbiddenHits++;
    if (remainingForbidden.length < 10) remainingForbidden.push({ id: t.id, text: t.characters.slice(0, 50) });
  }
}

return {
  page: "Design",
  totalSolidFills,
  boundVarFills,
  boundOwnRadii,
  nonBvpOwn,
  remainingNonBvpOwn,
  whiteOnYellowAll,
  forbiddenHits,
  remainingForbidden,
  brokenInstances,
};
