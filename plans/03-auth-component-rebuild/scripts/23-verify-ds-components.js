(async () => {
  if (figma.root.name !== "GOCheap - Audit by JANG") throw new Error("Wrong file: " + figma.root.name);

  const dsPage = figma.root.children.find((p) => p.name === "Design System");
  if (!dsPage) throw new Error("Missing Design System page");
  await dsPage.loadAsync();

  const vars = await figma.variables.getLocalVariablesAsync();
  const cols = await figma.variables.getLocalVariableCollectionsAsync();
  const colById = new Map(cols.map((c) => [c.id, c]));
  const varById = new Map(vars.map((v) => [v.id, v]));

  function resolveColor(v) {
    const col = colById.get(v.variableCollectionId);
    let val = v.valuesByMode[col.modes[0].modeId];
    let hops = 0;
    while (val && val.type === "VARIABLE_ALIAS" && hops < 5) {
      const target = varById.get(val.id);
      if (!target) break;
      const tc = colById.get(target.variableCollectionId);
      val = target.valuesByMode[tc.modes[0].modeId];
      hops++;
    }
    return val;
  }

  const expected = [
    { name: "Brand 3.0 / Button", type: "COMPONENT_SET", count: 9 },
    { name: "Brand 3.0 / Consent Checkbox", type: "COMPONENT_SET", count: 5 },
    { name: "Brand 3.0 / Text Field", type: "COMPONENT_SET", count: 10 },
    { name: "System / Home Indicator iOS", type: "COMPONENT", count: 1 },
    { name: "System / iOS Numeric Keyboard", type: "COMPONENT_SET", count: 2 },
    { name: "Auth / Language Switcher", type: "COMPONENT_SET", count: 2 },
    { name: "Auth / Back Bar", type: "COMPONENT", count: 1 },
    { name: "Auth / Benefit Row", type: "COMPONENT", count: 1 },
    { name: "Auth / OTP Digit Box", type: "COMPONENT_SET", count: 5 },
    { name: "Auth / OTP Input Group", type: "COMPONENT_SET", count: 6 },
    { name: "Auth / Gender Option", type: "COMPONENT_SET", count: 6 },
    { name: "Auth / Illustration", type: "COMPONENT_SET", count: 3 },
    { name: "Auth / Feedback Banner", type: "COMPONENT_SET", count: 4 },
    { name: "Auth / Modal Dialog", type: "COMPONENT_SET", count: 3 },
  ];

  const found = {};
  const missing = [];
  const countMismatches = [];
  let remoteInstances = 0;
  let nonBvpTexts = 0;
  let whiteOnYellow = 0;
  let literalDrift = 0;
  const driftDetails = [];

  for (const exp of expected) {
    const matches = dsPage.findAllWithCriteria({ types: [exp.type] }).filter((m) => m.name === exp.name);
    if (matches.length !== 1) {
      missing.push({ name: exp.name, matches: matches.length });
      continue;
    }
    const m = matches[0];
    const vCount = m.type === "COMPONENT_SET" ? m.children.length : 1;
    if (vCount !== exp.count) {
      countMismatches.push({ name: exp.name, expected: exp.count, actual: vCount });
    }
    found[exp.name] = {
      id: m.id,
      parent: m.parent ? m.parent.name : null,
      w: Math.round(m.width),
      h: Math.round(m.height),
      variants: m.type === "COMPONENT_SET" ? m.children.map((v) => v.name) : [m.name],
    };

    // Audit subtree of each master (except Auth / Illustration vector artwork colors)
    for (const inst of m.findAllWithCriteria({ types: ["INSTANCE"] })) {
      const mc = await inst.getMainComponentAsync();
      if (!mc || mc.remote) remoteInstances++;
    }
    for (const t of m.findAllWithCriteria({ types: ["TEXT"] })) {
      const segs = t.getStyledTextSegments(["fontName", "fills"]);
      for (const s of segs) {
        if (s.fontName?.family !== "Be Vietnam Pro") nonBvpTexts++;
      }
      if (Array.isArray(t.fills) && t.fills[0]?.type === "SOLID") {
        const c = t.fills[0].color;
        if (c.r > 0.95 && c.g > 0.95 && c.b > 0.95 && m.fills?.[0]?.type === "SOLID") {
          const bg = m.fills[0].color;
          if (bg.r > 0.9 && bg.g > 0.6 && bg.b < 0.5) whiteOnYellow++;
        }
      }
    }
    if (exp.name !== "Auth / Illustration") {
      const paintNodes = [m, ...m.findAll((n) => n.visible !== false && ("fills" in n || "strokes" in n))];
      for (const pn of paintNodes) {
        if (pn.parent?.type === "INSTANCE" || pn.type === "INSTANCE") continue;
        for (const prop of ["fills", "strokes"]) {
          if (!Array.isArray(pn[prop])) continue;
          for (const p of pn[prop]) {
            if (p.type === "SOLID" && p.boundVariables?.color?.id) {
              const v = varById.get(p.boundVariables.color.id);
              if (v) {
                const rv = resolveColor(v);
                if (rv && (Math.abs(p.color.r - rv.r) > 0.02 || Math.abs(p.color.g - rv.g) > 0.02 || Math.abs(p.color.b - rv.b) > 0.02)) {
                  literalDrift++;
                  driftDetails.push(`${exp.name}:${pn.name}.${prop}`);
                }
              }
            }
          }
        }
      }
    }
  }

  // Check orphan standalone variant-named components
  const orphanVariants = dsPage
    .findAllWithCriteria({ types: ["COMPONENT"] })
    .filter((c) => c.parent?.type !== "COMPONENT_SET" && /^(Tone|Checked|Kind|Autofill|Locale|Gender|Topic|State)=/.test(c.name))
    .map((c) => ({ id: c.id, name: c.name, parent: c.parent?.name }));

  // Check section overlaps & sec02 / sec04 child overlaps
  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  const secBoxes = dsPage.children.filter((c) => c.type === "SECTION").map((s) => ({
    id: s.id, name: s.name, x: Math.round(s.x), y: Math.round(s.y), w: Math.round(s.width), h: Math.round(s.height),
  }));
  const secOverlaps = [];
  for (let i = 0; i < secBoxes.length; i++) {
    for (let j = i + 1; j < secBoxes.length; j++) {
      if (overlaps(secBoxes[i], secBoxes[j])) secOverlaps.push([secBoxes[i].name, secBoxes[j].name]);
    }
  }

  const childOverlaps = {};
  for (const sName of ["02 · Brand 3.0 & Compliance UI Kit", "04 · Core Components (Active Library)"]) {
    const sec = dsPage.children.find((c) => c.type === "SECTION" && c.name === sName);
    const boxes = sec.children.map((c) => ({ name: c.name, x: Math.round(c.x), y: Math.round(c.y), w: Math.round(c.width), h: Math.round(c.height) }));
    const ov = [];
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        if (overlaps(boxes[i], boxes[j])) ov.push([boxes[i].name, boxes[j].name]);
      }
    }
    childOverlaps[sName] = ov;
  }

  // Export clean PNGs into Verify target or return exact IDs for export-png
  const sec02Id = secBoxes.find((s) => s.name === "02 · Brand 3.0 & Compliance UI Kit")?.id;

  return {
    ok: missing.length === 0 && countMismatches.length === 0 && orphanVariants.length === 0 && remoteInstances === 0 && nonBvpTexts === 0 && whiteOnYellow === 0 && literalDrift === 0 && secOverlaps.length === 0 && Object.values(childOverlaps).every((a) => a.length === 0),
    verifiedCount: Object.keys(found).length,
    missing,
    countMismatches,
    orphanVariants,
    remoteInstances,
    nonBvpTexts,
    whiteOnYellow,
    literalDrift,
    driftDetails,
    secOverlaps,
    childOverlaps,
    exportTargets: {
      sec02Id,
      otpGroupId: found["Auth / OTP Input Group"]?.id,
      genderId: found["Auth / Gender Option"]?.id,
      feedbackBannerId: found["Auth / Feedback Banner"]?.id,
      illustrationId: found["Auth / Illustration"]?.id,
      modalId: found["Auth / Modal Dialog"]?.id,
    },
    found,
  };
})()