if (figma.root.name !== "GOCheap - Audit by JANG") {
  throw new Error("Wrong file: " + figma.root.name);
}

const vars = await figma.variables.getLocalVariablesAsync();
const varById = new Map(vars.map((v) => [v.id, v]));
const paintStyles = await figma.getLocalPaintStylesAsync();
const styleById = new Map(paintStyles.map((s) => [s.id, s]));

function varNameToTokenPath(name) {
  if (!name) return null;
  return name.replace(/\//g, ".");
}

function collectTokenPathsFromNode(node, set) {
  if ("fills" in node && Array.isArray(node.fills)) {
    for (const f of node.fills) {
      const vid = f?.boundVariables?.color?.id;
      if (vid && varById.has(vid)) {
        const tp = varNameToTokenPath(varById.get(vid).name);
        if (tp) set.add(tp);
      }
    }
  }
  if ("strokes" in node && Array.isArray(node.strokes)) {
    for (const s of node.strokes) {
      const vid = s?.boundVariables?.color?.id;
      if (vid && varById.has(vid)) {
        const tp = varNameToTokenPath(varById.get(vid).name);
        if (tp) set.add(tp);
      }
    }
  }
  if ("fillStyleId" in node && typeof node.fillStyleId === "string" && node.fillStyleId) {
    const ps = styleById.get(node.fillStyleId);
    const vid = ps?.paints?.[0]?.boundVariables?.color?.id;
    if (vid && varById.has(vid)) {
      const tp = varNameToTokenPath(varById.get(vid).name);
      if (tp) set.add(tp);
    }
  }
  if ("strokeStyleId" in node && typeof node.strokeStyleId === "string" && node.strokeStyleId) {
    const ps = styleById.get(node.strokeStyleId);
    const vid = ps?.paints?.[0]?.boundVariables?.color?.id;
    if (vid && varById.has(vid)) {
      const tp = varNameToTokenPath(varById.get(vid).name);
      if (tp) set.add(tp);
    }
  }
  const radVid = node.boundVariables?.topLeftRadius?.id;
  if (radVid && varById.has(radVid)) {
    const tp = varNameToTokenPath(varById.get(radVid).name);
    if (tp) set.add(tp);
  }
}

// 1. Collect frames[] for T3.2025 (13) and Design (98)
const frames = [];
for (const pageName of ["T3.2025", "Design"]) {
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
    let unresolvedInstances = 0;
    for (const inst of f.findAllWithCriteria({ types: ["INSTANCE"] })) {
      const mc = await inst.getMainComponentAsync();
      if (!mc) {
        unresolvedInstances++;
        continue;
      }
      const host = mc.parent && mc.parent.type === "COMPONENT_SET" ? mc.parent : mc;
      counts.set(host.id, (counts.get(host.id) || 0) + 1);
    }
    frames.push({
      id: f.id,
      name: f.name,
      page: { id: page.id, name: page.name },
      ...(item.section ? { section: item.section } : {}),
      instances: [...counts.entries()].map(([component, count]) => ({ component, count })),
      unresolvedInstances,
    });
  }
}

// 2. Collect boundVariables token paths per master on Design System
const dsPage = figma.root.children.find((p) => p.name === "Design System");
const masterBindings = {};
if (dsPage) {
  await dsPage.loadAsync();
  const masters = [
    ...dsPage.findAllWithCriteria({ types: ["COMPONENT_SET"] }),
    ...dsPage.findAllWithCriteria({ types: ["COMPONENT"] }).filter((c) => c.parent?.type !== "COMPONENT_SET"),
  ];
  for (const m of masters) {
    const tokenSet = new Set();
    collectTokenPathsFromNode(m, tokenSet);
    for (const n of m.findAllWithCriteria({ types: ["FRAME", "RECTANGLE", "COMPONENT", "ELLIPSE", "LINE", "TEXT"] })) {
      collectTokenPathsFromNode(n, tokenSet);
    }
    // For nested instances inside a master, also record bound tokens on the direct master's nested instances
    for (const inst of m.findAllWithCriteria({ types: ["INSTANCE"] })) {
      const mc = await inst.getMainComponentAsync();
      const host = mc && mc.parent?.type === "COMPONENT_SET" ? mc.parent : mc;
      if (host && host.id !== m.id && masterBindings[host.id]) {
        for (const tp of masterBindings[host.id]) tokenSet.add(tp);
      }
    }
    masterBindings[m.id] = [...tokenSet].sort();
  }
}

return {
  frameCount: frames.length,
  frames,
  masterCount: Object.keys(masterBindings).length,
  masterBindings,
};
