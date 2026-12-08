if (figma.root.name !== "GOCheap - Audit by JANG") {
  throw new Error("Wrong file: " + figma.root.name);
}

const dsPage = figma.root.children.find((p) => p.name === "Design System");
if (!dsPage) throw new Error("Missing Design System page");
await dsPage.loadAsync();

const sec02 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "02 · Brand 3.0 & Compliance UI Kit");
if (!sec02) throw new Error("Missing sec02");

const btnSet = sec02.children.find((c) => c.type === "COMPONENT_SET" && c.name === "Brand 3.0 / Button");
const chkSet = sec02.children.find((c) => c.type === "COMPONENT_SET" && c.name === "Brand 3.0 / Consent Checkbox");

function inspectSet(s) {
  if (!s) return null;
  return {
    id: s.id,
    name: s.name,
    x: Math.round(s.x),
    y: Math.round(s.y),
    w: Math.round(s.width),
    h: Math.round(s.height),
    childCount: s.children.length,
    variants: s.children.map((v) => ({
      id: v.id,
      name: v.name,
      x: Math.round(v.x),
      y: Math.round(v.y),
      w: Math.round(v.width),
      h: Math.round(v.height),
    })),
  };
}

// Check for orphan standalone components left behind by combineAsVariants
const orphanComponents = dsPage
  .findAllWithCriteria({ types: ["COMPONENT"] })
  .filter((c) => c.parent?.type !== "COMPONENT_SET" && (c.name.startsWith("Tone=") || c.name.startsWith("Checked=")))
  .map((c) => ({ id: c.id, name: c.name, parent: c.parent?.name }));

// Check total masters across all pages
let totalMasters = 0;
let nonDsMasters = 0;
for (const p of figma.root.children) {
  await p.loadAsync();
  const cnt = p.findAllWithCriteria({ types: ["COMPONENT_SET"] }).length
    + p.findAllWithCriteria({ types: ["COMPONENT"] }).filter((c) => c.parent?.type !== "COMPONENT_SET").length;
  totalMasters += cnt;
  if (p.name !== "Design System") nonDsMasters += cnt;
}

// Verify zero section or sec02 child overlaps
function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
const secBoxes = dsPage.children.filter((c) => c.type === "SECTION").map((s) => ({
  name: s.name, x: Math.round(s.x), y: Math.round(s.y), w: Math.round(s.width), h: Math.round(s.height),
}));
const secOverlaps = [];
for (let i = 0; i < secBoxes.length; i++) {
  for (let j = i + 1; j < secBoxes.length; j++) {
    if (overlaps(secBoxes[i], secBoxes[j])) secOverlaps.push([secBoxes[i].name, secBoxes[j].name]);
  }
}
const sec02Kids = sec02.children.map((c) => ({ name: c.name, x: Math.round(c.x), y: Math.round(c.y), w: Math.round(c.width), h: Math.round(c.height) }));
const sec02Overlaps = [];
for (let i = 0; i < sec02Kids.length; i++) {
  for (let j = i + 1; j < sec02Kids.length; j++) {
    if (overlaps(sec02Kids[i], sec02Kids[j])) sec02Overlaps.push([sec02Kids[i].name, sec02Kids[j].name]);
  }
}

return {
  btnSet: inspectSet(btnSet),
  chkSet: inspectSet(chkSet),
  orphanComponents,
  totalMasters,
  nonDsMasters,
  secOverlaps,
  sec02Overlaps,
};
