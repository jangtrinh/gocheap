if (figma.root.name !== "GOCheap - Audit by JANG") {
  throw new Error("Wrong file: " + figma.root.name);
}

const targetPages = ["T3.2025", "Design"];
const screens = [];

for (const pageName of targetPages) {
  const page = figma.root.children.find((p) => p.name === pageName);
  if (!page) continue;
  await page.loadAsync();

  const candidates = [];
  for (const child of page.children) {
    if (child.type === "FRAME" && child.width >= 320 && child.width <= 450 && child.height >= 600) {
      candidates.push({ frame: child, section: null });
    } else if (child.type === "SECTION") {
      for (const sc of child.children) {
        if (sc.type === "FRAME" && sc.width >= 320 && sc.width <= 450 && sc.height >= 600) {
          candidates.push({ frame: sc, section: child.name });
        }
      }
    }
  }

  for (const item of candidates) {
    const f = item.frame;
    const counts = new Map();
    const namesById = new Map();
    let unresolvedInstances = 0;

    for (const inst of f.findAllWithCriteria({ types: ["INSTANCE"] })) {
      const mc = await inst.getMainComponentAsync();
      if (!mc) {
        unresolvedInstances++;
        continue;
      }
      const host = mc.parent && mc.parent.type === "COMPONENT_SET" ? mc.parent : mc;
      counts.set(host.id, (counts.get(host.id) || 0) + 1);
      namesById.set(host.id, host.name);
    }

    screens.push({
      id: f.id,
      name: f.name,
      page: { id: page.id, name: page.name },
      section: item.section,
      w: Math.round(f.width),
      h: Math.round(f.height),
      instances: [...counts.entries()].map(([cid, count]) => ({
        component: cid,
        name: namesById.get(cid),
        count,
      })),
      unresolvedInstances,
    });
  }
}

const dsPage = figma.root.children.find((p) => p.name === "Design System");
const masters = [];
if (dsPage) {
  await dsPage.loadAsync();
  for (const sec of dsPage.children.filter((c) => c.type === "SECTION")) {
    for (const c of sec.children) {
      if (c.type === "COMPONENT_SET" || c.type === "COMPONENT") {
        masters.push({ id: c.id, name: c.name, type: c.type, section: sec.name });
      }
    }
  }
}

return {
  totalScreens: screens.length,
  byPage: {
    "T3.2025": screens.filter((s) => s.page.name === "T3.2025").length,
    Design: screens.filter((s) => s.page.name === "Design").length,
  },
  screens,
  masters,
};
