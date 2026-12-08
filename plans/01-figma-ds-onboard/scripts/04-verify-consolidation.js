if (figma.root.name !== "GOCheap - Audit by JANG") {
  throw new Error("Wrong file: " + figma.root.name);
}

for (const p of figma.root.children) {
  await p.loadAsync();
}

const mastersByPage = {};
let totalMasters = 0;
let nonDsPageMasters = [];

for (const p of figma.root.children) {
  const sets = p.findAllWithCriteria({ types: ["COMPONENT_SET"] });
  const comps = p.findAllWithCriteria({ types: ["COMPONENT"] }).filter((c) => c.parent?.type !== "COMPONENT_SET");
  const count = sets.length + comps.length;
  mastersByPage[p.name] = { sets: sets.length, standalone: comps.length, total: count };
  totalMasters += count;
  if (p.name !== "Design System" && count > 0) {
    for (const s of sets) nonDsPageMasters.push({ page: p.name, id: s.id, name: s.name, type: s.type });
    for (const c of comps) nonDsPageMasters.push({ page: p.name, id: c.id, name: c.name, type: c.type });
  }
}

// Verify 0 unresolved instances across entire file & match beforeTotalInstances
let totalInstances = 0;
let brokenInstances = [];
for (const p of figma.root.children) {
  for (const inst of p.findAllWithCriteria({ types: ["INSTANCE"] })) {
    totalInstances++;
    const mc = await inst.getMainComponentAsync();
    if (!mc) {
      brokenInstances.push({ page: p.name, id: inst.id, name: inst.name });
    }
  }
}

const dsPage = figma.root.children.find((p) => p.name === "Design System");
const beforeTotalInstances = dsPage ? Number(dsPage.getSharedPluginData("gocheapDs", "beforeUsageTotal") || "0") : 0;

// Verify sections on Design System
const sections = dsPage
  ? dsPage.children.filter((c) => c.type === "SECTION").map((s) => ({
      id: s.id,
      name: s.name,
      x: Math.round(s.x),
      y: Math.round(s.y),
      w: Math.round(s.width),
      h: Math.round(s.height),
      childCount: s.children.length,
    }))
  : [];

return {
  mastersByPage,
  totalMasters,
  nonDsPageMasters,
  totalInstances,
  beforeTotalInstances,
  brokenInstancesCount: brokenInstances.length,
  brokenInstances: brokenInstances.slice(0, 10),
  sections,
};
