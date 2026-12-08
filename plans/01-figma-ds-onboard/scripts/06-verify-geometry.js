if (figma.root.name !== "GOCheap - Audit by JANG") {
  throw new Error("Wrong file: " + figma.root.name);
}

const dsPage = figma.root.children.find((p) => p.name === "Design System");
if (!dsPage) throw new Error("Missing Design System page");
await dsPage.loadAsync();

const sections = dsPage.children.filter((c) => c.type === "SECTION");

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

const sectionBoxes = sections.map((s) => ({
  name: s.name,
  x: Math.round(s.x),
  y: Math.round(s.y),
  w: Math.round(s.width),
  h: Math.round(s.height),
}));

const sectionOverlaps = [];
for (let i = 0; i < sectionBoxes.length; i++) {
  for (let j = i + 1; j < sectionBoxes.length; j++) {
    if (overlaps(sectionBoxes[i], sectionBoxes[j])) {
      sectionOverlaps.push([sectionBoxes[i].name, sectionBoxes[j].name]);
    }
  }
}

const childOverlaps = [];
const outOfBounds = [];
for (const sec of sections) {
  const kids = sec.children.map((c) => ({
    id: c.id,
    name: c.name,
    x: Math.round(c.x),
    y: Math.round(c.y),
    w: Math.round(c.width),
    h: Math.round(c.height),
  }));
  for (const k of kids) {
    if (k.x < 0 || k.y < 0 || k.x + k.w > Math.round(sec.width) + 1 || k.y + k.h > Math.round(sec.height) + 1) {
      outOfBounds.push({ section: sec.name, child: k });
    }
  }
  for (let i = 0; i < kids.length; i++) {
    for (let j = i + 1; j < kids.length; j++) {
      if (overlaps(kids[i], kids[j])) {
        childOverlaps.push({ section: sec.name, a: kids[i].name, b: kids[j].name });
      }
    }
  }
}

// Check fonts & literal drift inside 00 & 01
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const vars = await figma.variables.getLocalVariablesAsync();
const varById = new Map(vars.map((v) => [v.id, v]));
const primCol = cols.find((c) => c.name === "Primitives");
const semCol = cols.find((c) => c.name === "Semantic");

const nonBvpInBoards = [];
const zeroTextBoxes = [];
const driftInBoards = [];

for (const secName of ["00 · Cover & AI Manifest", "01 · Foundations (Tokens & Typography)"]) {
  const sec = sections.find((s) => s.name === secName);
  if (!sec) continue;
  for (const t of sec.findAllWithCriteria({ types: ["TEXT"] })) {
    if (t.width <= 0 || t.height <= 0) zeroTextBoxes.push({ sec: secName, text: t.characters.slice(0, 30) });
    if (typeof t.fontName !== "object" || t.fontName.family !== "Be Vietnam Pro") {
      nonBvpInBoards.push({ sec: secName, text: t.characters.slice(0, 30), font: t.fontName });
    }
  }
  for (const n of sec.findAllWithCriteria({ types: ["FRAME", "RECTANGLE"] })) {
    if (n.name === "Swatch" && Array.isArray(n.fills) && n.fills[0]) {
      const p0 = n.fills[0];
      const bv = p0.boundVariables?.color;
      if (!bv || !bv.id) {
        driftInBoards.push({ name: n.name, reason: "unbound swatch" });
        continue;
      }
      const v = varById.get(bv.id);
      let val = v.valuesByMode[v.variableCollectionId === semCol.id ? semCol.modes[0].modeId : primCol.modes[0].modeId];
      if (val && val.type === "VARIABLE_ALIAS") {
        const pv = varById.get(val.id);
        val = pv.valuesByMode[primCol.modes[0].modeId];
      }
      if (Math.abs(p0.color.r - val.r) > 0.004 || Math.abs(p0.color.g - val.g) > 0.004 || Math.abs(p0.color.b - val.b) > 0.004) {
        driftInBoards.push({ name: n.name, reason: "literal mismatch" });
      }
    }
  }
}

return {
  sectionBoxes,
  sectionOverlaps,
  childOverlaps,
  outOfBounds,
  nonBvpInBoards,
  zeroTextBoxes,
  driftInBoards,
};
