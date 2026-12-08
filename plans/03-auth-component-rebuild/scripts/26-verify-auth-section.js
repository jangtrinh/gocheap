(async () => {
  if (figma.root.name !== "GOCheap - Audit by JANG") throw new Error("Wrong file: " + figma.root.name);

  const designPage = figma.root.children.find((p) => p.name === "Design");
  if (!designPage) throw new Error("Missing Design page");
  await designPage.loadAsync();

  const sec = designPage.children.find((c) => c.type === "SECTION" && c.name === "Đăng nhập");
  if (!sec) throw new Error("Missing Đăng nhập section");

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

  const screens = sec.children.filter((c) => /^0[1-5]\./.test(c.name)).sort((a, b) => a.x - b.x);
  const headers = sec.children.filter((c) => c.name.startsWith("Header · ") || c.name.startsWith("Section Header")).sort((a, b) => a.y - b.y || a.x - b.x);

  const sizeErrors = [];
  const childOverflows = [];
  let remoteInstances = 0;
  let brokenInstances = 0;
  let totalInstances = 0;
  let nonBvpTexts = 0;
  let whiteOnYellow = 0;
  let forbiddenHits = 0;
  let literalDrift = 0;
  const genderErrors = [];

  const FORBIDDEN = /(\btaxi\b|xe\s*ghép|driverx|lorem\s*ipsum)/i;

  for (const scr of screens) {
    if (Math.round(scr.width) !== 375 || Math.round(scr.height) !== 812) {
      sizeErrors.push({ id: scr.id, name: scr.name, w: Math.round(scr.width), h: Math.round(scr.height) });
    }

    // Check child boxes inside vertical screen don't overflow below 812 or push past parent
    const sBox = scr.absoluteBoundingBox;
    if (scr.layoutMode === "VERTICAL" && sBox) {
      for (const ch of scr.children) {
        if (ch.visible === false || !ch.absoluteBoundingBox) continue;
        if (ch.absoluteBoundingBox.y + ch.absoluteBoundingBox.height > sBox.y + sBox.height + 1.5) {
          childOverflows.push({
            screen: scr.name,
            child: ch.name,
            overflowPx: Math.round(ch.absoluteBoundingBox.y + ch.absoluteBoundingBox.height - (sBox.y + sBox.height)),
          });
        }
        // Check Body children too
        if (ch.name === "Body" && "children" in ch) {
          const bBox = ch.absoluteBoundingBox;
          for (const bc of ch.children) {
            if (bc.visible === false || !bc.absoluteBoundingBox) continue;
            if (bc.absoluteBoundingBox.y + bc.absoluteBoundingBox.height > bBox.y + bBox.height + 1.5) {
              childOverflows.push({
                screen: scr.name,
                child: `Body>${bc.name}`,
                overflowPx: Math.round(bc.absoluteBoundingBox.y + bc.absoluteBoundingBox.height - (bBox.y + bBox.height)),
              });
            }
          }
        }
      }
    }

    // Audit instances
    for (const inst of scr.findAllWithCriteria({ types: ["INSTANCE"] })) {
      totalInstances++;
      const mc = await inst.getMainComponentAsync();
      if (!mc) {
        brokenInstances++;
        continue;
      }
      if (mc.remote) remoteInstances++;

      // Check Gender Option icon consistency
      if (mc.parent?.type === "COMPONENT_SET" && mc.parent.name === "Auth / Gender Option") {
        const expectedGender = mc.name.includes("Gender=Male") ? "Male" : "Female";
        const gIcon = inst.findOne((n) => n.type === "INSTANCE" && n.name === "Gender Icon");
        const gMc = gIcon ? await gIcon.getMainComponentAsync() : null;
        if (!gMc || gMc.name !== `Property 1=${expectedGender}`) {
          genderErrors.push({ screen: scr.name, expected: expectedGender, actual: gMc?.name || null });
        }
      }
    }

    // Audit text
    for (const t of scr.findAllWithCriteria({ types: ["TEXT"] })) {
      if (t.visible === false) continue;
      if (FORBIDDEN.test(t.characters)) forbiddenHits++;
      for (const seg of t.getStyledTextSegments(["fontName"])) {
        if (seg.fontName?.family !== "Be Vietnam Pro") nonBvpTexts++;
      }
      if (Array.isArray(t.fills) && t.fills[0]?.type === "SOLID") {
        const fc = t.fills[0].color;
        if (fc.r > 0.95 && fc.g > 0.95 && fc.b > 0.95) {
          let p = t.parent;
          while (p && p !== scr) {
            if (Array.isArray(p.fills) && p.fills[0]?.type === "SOLID") {
              const bg = p.fills[0].color;
              if (bg.r > 0.9 && bg.g > 0.6 && bg.b < 0.5) whiteOnYellow++;
              break;
            }
            p = p.parent;
          }
        }
      }
    }

    // Audit literal drift on direct elements (skip illustration artwork subtree)
    const nodes = scr.findAll((n) => n.visible !== false && ("fills" in n || "strokes" in n));
    for (const n of nodes) {
      for (const prop of ["fills", "strokes"]) {
        if (!Array.isArray(n[prop])) continue;
        for (const p of n[prop]) {
          if (p.type === "SOLID" && p.boundVariables?.color?.id) {
            const v = varById.get(p.boundVariables.color.id);
            if (v) {
              const rv = resolveColor(v);
              if (rv && (Math.abs(p.color.r - rv.r) > 0.02 || Math.abs(p.color.g - rv.g) > 0.02 || Math.abs(p.color.b - rv.b) > 0.02)) {
                literalDrift++;
              }
            }
          }
        }
      }
    }
  }

  // Verify default consent checkbox on 03.1 is Checked=False, State=Default
  const s03_1 = screens.find((s) => s.name.startsWith("03.1"));
  let s03_1ConsentVariant = null;
  if (s03_1) {
    for (const inst of s03_1.findAllWithCriteria({ types: ["INSTANCE"] })) {
      const mc = await inst.getMainComponentAsync();
      if (mc?.parent?.name === "Brand 3.0 / Consent Checkbox") {
        s03_1ConsentVariant = mc.name;
      }
    }
  }

  // Check pairwise overlaps among top-level children in section
  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  const boxes = sec.children.map((c) => ({ name: c.name, x: Math.round(c.x), y: Math.round(c.y), w: Math.round(c.width), h: Math.round(c.height) }));
  const boxOverlaps = [];
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      if (overlaps(boxes[i], boxes[j])) boxOverlaps.push([boxes[i].name, boxes[j].name]);
    }
  }

  // Gap to Trang chủ
  const trangChu = designPage.children.find((c) => c.type === "SECTION" && c.name === "Trang chủ");
  const gapToTrangChu = trangChu ? Math.round(trangChu.y - (sec.y + sec.height)) : null;

  return {
    ok:
      screens.length === 20 &&
      sizeErrors.length === 0 &&
      childOverflows.length === 0 &&
      remoteInstances === 0 &&
      brokenInstances === 0 &&
      nonBvpTexts === 0 &&
      whiteOnYellow === 0 &&
      forbiddenHits === 0 &&
      literalDrift === 0 &&
      genderErrors.length === 0 &&
      s03_1ConsentVariant === "Checked=False, State=Default" &&
      boxOverlaps.length === 0 &&
      (gapToTrangChu === null || gapToTrangChu >= 200),
    screenCount: screens.length,
    headerCount: headers.length,
    secBox: { id: sec.id, x: Math.round(sec.x), y: Math.round(sec.y), w: Math.round(sec.width), h: Math.round(sec.height) },
    gapToTrangChu,
    totalInstances,
    remoteInstances,
    brokenInstances,
    nonBvpTexts,
    whiteOnYellow,
    forbiddenHits,
    literalDrift,
    s03_1ConsentVariant,
    sizeErrors,
    childOverflows,
    genderErrors,
    boxOverlaps,
    screens: screens.map((s) => ({ id: s.id, name: s.name, x: Math.round(s.x), y: Math.round(s.y) })),
  };
})()