(async () => {
  if (figma.root.name !== "GOCheap - Audit by JANG") throw new Error("Wrong file: " + figma.root.name);

  const dsPage = figma.root.children.find((p) => p.name === "Design System");
  const archivePage = figma.root.children.find((p) => p.name === "Archive");
  if (!dsPage || !archivePage) throw new Error("Missing Design System or Archive page");
  await dsPage.loadAsync();
  await archivePage.loadAsync();
  await figma.setCurrentPageAsync(dsPage);

  for (const st of ["Light", "Regular", "Medium", "SemiBold", "Bold"]) {
    await figma.loadFontAsync({ family: "Be Vietnam Pro", style: st });
  }

  const cols = await figma.variables.getLocalVariableCollectionsAsync();
  const vars = await figma.variables.getLocalVariablesAsync();
  const primCol = cols.find((c) => c.name === "Primitives");
  const semCol = cols.find((c) => c.name === "Semantic");
  if (!primCol || !semCol) throw new Error("Missing variable collections");

  const primByName = new Map(vars.filter((v) => v.variableCollectionId === primCol.id).map((v) => [v.name, v]));
  const semByName = new Map(vars.filter((v) => v.variableCollectionId === semCol.id).map((v) => [v.name, v]));
  const varById = new Map(vars.map((v) => [v.id, v]));
  const textStyleByName = new Map((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));

  function resolveColor(v) {
    const modeId = v.variableCollectionId === semCol.id ? semCol.modes[0].modeId : primCol.modes[0].modeId;
    let val = v.valuesByMode[modeId];
    let hops = 0;
    while (val && val.type === "VARIABLE_ALIAS" && hops < 5) {
      const target = varById.get(val.id);
      if (!target) break;
      const m = target.variableCollectionId === semCol.id ? semCol.modes[0].modeId : primCol.modes[0].modeId;
      val = target.valuesByMode[m];
      hops++;
    }
    return val;
  }

  function boundSolid(varName, opacity = 1) {
    const v = semByName.get(varName) || primByName.get(varName);
    if (!v) throw new Error("Missing variable: " + varName);
    const rgba = resolveColor(v);
    if (!rgba || typeof rgba.r !== "number") throw new Error("Unresolved color var: " + varName);
    const paint = { type: "SOLID", color: { r: rgba.r, g: rgba.g, b: rgba.b }, opacity };
    const bound = figma.variables.setBoundVariableForPaint(paint, "color", v);
    if (!bound?.boundVariables?.color) throw new Error("Bind failed: " + varName);
    return bound;
  }

  function bindRadius(node, radiusVarName) {
    const v = primByName.get(radiusVarName);
    if (!v) throw new Error("Missing radius var: " + radiusVarName);
    const num = v.valuesByMode[primCol.modes[0].modeId];
    node.cornerRadius = num;
    node.setBoundVariable("topLeftRadius", v);
    node.setBoundVariable("topRightRadius", v);
    node.setBoundVariable("bottomLeftRadius", v);
    node.setBoundVariable("bottomRightRadius", v);
  }

  async function applyTextStyle(txtNode, styleName, varColorName, chars) {
    const ts = textStyleByName.get(styleName);
    if (!ts) throw new Error("Missing text style: " + styleName);
    await txtNode.setTextStyleIdAsync(ts.id);
    if (chars !== undefined) txtNode.characters = chars;
    txtNode.fills = [boundSolid(varColorName)];
  }

  function findMaster(name) {
    const n = dsPage.findOne((m) => (m.type === "COMPONENT_SET" || m.type === "COMPONENT") && m.name === name && !(m.type === "COMPONENT" && m.parent?.type === "COMPONENT_SET"));
    if (!n) throw new Error("Missing required master: " + name);
    return n;
  }

  function iconVariant(propVal) {
    const set = findMaster("Icons");
    const v = set.children.find((c) => c.name === `Property 1=${propVal}`);
    if (!v) throw new Error(`Missing Icons variant: ${propVal}`);
    return v;
  }

  function setVariantProps(inst, kv) {
    const defs = inst.componentProperties;
    const mapped = {};
    for (const [k, val] of Object.entries(kv)) {
      const fullKey = Object.keys(defs).find((dk) => dk === k || dk.split("#")[0] === k);
      if (!fullKey) throw new Error(`Property '${k}' not found on instance '${inst.name}'`);
      mapped[fullKey] = val;
    }
    inst.setProperties(mapped);
  }

  function combineVariantsSafe(variants, section, setName) {
    for (const v of variants) {
      if (v.parent !== section) section.appendChild(v);
    }
    const set = figma.combineAsVariants(variants, section);
    set.name = setName;
    set.setSharedPluginData("gocheapDs", "generatedSet", "1");
    set.setSharedPluginData("gocheapAuthKit", "v1", "1");
    set.setSharedPluginData("gocheapDs", "section", section.name);
    set.fills = [];
    set.strokes = [boundSolid("color/service-airport")];
    set.strokeWeight = 1;
    set.dashPattern = [6, 4];
    bindRadius(set, "radius/md");
    return set;
  }

  function layoutSetGrid(set, colsCount, gapX = 20, gapY = 20, pad = 24) {
    const kids = [...set.children];
    const colWidths = [];
    const rowHeights = [];
    kids.forEach((k, idx) => {
      const c = idx % colsCount;
      const r = Math.floor(idx / colsCount);
      colWidths[c] = Math.max(colWidths[c] || 0, Math.ceil(k.width));
      rowHeights[r] = Math.max(rowHeights[r] || 0, Math.ceil(k.height));
    });
    const colX = [];
    let curX = pad;
    for (let c = 0; c < colWidths.length; c++) {
      colX[c] = curX;
      curX += colWidths[c] + gapX;
    }
    const rowY = [];
    let curY = pad;
    for (let r = 0; r < rowHeights.length; r++) {
      rowY[r] = curY;
      curY += rowHeights[r] + gapY;
    }
    kids.forEach((k, idx) => {
      const c = idx % colsCount;
      const r = Math.floor(idx / colsCount);
      k.x = colX[c];
      k.y = rowY[r];
    });
    const totalW = curX - gapX + pad;
    const totalH = curY - gapY + pad;
    set.resize(totalW, totalH);
  }

  const sec00 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "00 · Cover & AI Manifest");
  const sec01 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "01 · Foundations (Tokens & Typography)");
  const sec02 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "02 · Brand 3.0 & Compliance UI Kit");
  const sec03 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "03 · Icons");
  const sec04 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "04 · Core Components (Active Library)");
  const sec05 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "05 · Legacy & Archive (Reference Only)");
  if (!sec00 || !sec01 || !sec02 || !sec03 || !sec04 || !sec05) throw new Error("Missing DS sections");

  // Clean up prior runs of this exact script (reverse dependency order safe when removing whole tagged set/node)
  for (const s of [sec02, sec04]) {
    for (const ch of [...s.children]) {
      if (ch.getSharedPluginData("gocheapAuthKit", "v1") === "1") ch.remove();
    }
  }
  for (const orphan of dsPage.findAllWithCriteria({ types: ["COMPONENT"] })) {
    if (orphan.parent?.type !== "COMPONENT_SET" && orphan.getSharedPluginData("gocheapAuthKit", "v1") === "1") {
      orphan.remove();
    }
  }

  sec02.resizeWithoutConstraints(2600, 3200);
  sec04.resizeWithoutConstraints(2800, 8200);

  const created = [];

  // ═══════════════════════════════════════════════════════════════════════
  // GROUP A: sec02 · Brand 3.0 & Compliance UI Kit
  // ═══════════════════════════════════════════════════════════════════════
  let sec02Bottom = 0;
  for (const ch of sec02.children) {
    const b = Math.round(ch.y + ch.height);
    if (b > sec02Bottom) sec02Bottom = b;
  }
  let s2CursorY = sec02Bottom + 48;

  // 1. System / Home Indicator iOS (COMPONENT, 375x21)
  const homeInd = figma.createComponent();
  homeInd.name = "System / Home Indicator iOS";
  sec02.appendChild(homeInd);
  homeInd.setSharedPluginData("gocheapAuthKit", "v1", "1");
  homeInd.layoutMode = "HORIZONTAL";
  homeInd.primaryAxisAlignItems = "CENTER";
  homeInd.counterAxisAlignItems = "MAX";
  homeInd.primaryAxisSizingMode = "FIXED";
  homeInd.counterAxisSizingMode = "FIXED";
  homeInd.paddingBottom = 8;
  homeInd.fills = [];
  homeInd.resize(375, 21);
  homeInd.layoutSizingHorizontal = "FIXED";
  homeInd.layoutSizingVertical = "FIXED";

  const pill = figma.createRectangle();
  pill.name = "Home Bar";
  pill.fills = [boundSolid("color/foreground-strong")];
  pill.strokes = [];
  bindRadius(pill, "radius/pill");
  homeInd.appendChild(pill);
  pill.resize(134, 5);
  pill.layoutSizingHorizontal = "FIXED";
  pill.layoutSizingVertical = "FIXED";

  homeInd.x = 48;
  homeInd.y = s2CursorY;
  created.push({ name: homeInd.name, id: homeInd.id, variants: 1 });

  // 2. System / iOS Numeric Keyboard (COMPONENT_SET, Autofill=None|Code)
  const keyRows = [
    [{ d: "1", s: "" }, { d: "2", s: "ABC" }, { d: "3", s: "DEF" }],
    [{ d: "4", s: "GHI" }, { d: "5", s: "JKL" }, { d: "6", s: "MNO" }],
    [{ d: "7", s: "PQRS" }, { d: "8", s: "TUV" }, { d: "9", s: "WXYZ" }],
  ];
  const backIconVar = iconVariant("Back");

  const kbVariants = [];
  for (const autofill of ["None", "Code"]) {
    const comp = figma.createComponent();
    comp.name = `Autofill=${autofill}`;
    sec02.appendChild(comp);
    comp.layoutMode = "VERTICAL";
    comp.primaryAxisAlignItems = "MIN";
    comp.counterAxisAlignItems = "CENTER";
    comp.primaryAxisSizingMode = "FIXED";
    comp.counterAxisSizingMode = "FIXED";
    comp.itemSpacing = 0;
    comp.fills = [boundSolid("color/background-subtle")];
    comp.strokes = [];
    const totalH = autofill === "Code" ? 304 : 260;
    comp.resize(375, totalH);
    comp.layoutSizingHorizontal = "FIXED";
    comp.layoutSizingVertical = "FIXED";

    if (autofill === "Code") {
      const bar = figma.createFrame();
      bar.name = "OTP Autofill Bar";
      bar.layoutMode = "VERTICAL";
      bar.primaryAxisAlignItems = "CENTER";
      bar.counterAxisAlignItems = "CENTER";
      bar.primaryAxisSizingMode = "FIXED";
      bar.counterAxisSizingMode = "FIXED";
      bar.itemSpacing = 2;
      bar.fills = [boundSolid("color/card")];
      bar.strokes = [boundSolid("color/border")];
      bar.strokeTopWeight = 1;
      bar.strokeBottomWeight = 1;
      bar.strokeLeftWeight = 0;
      bar.strokeRightWeight = 0;
      comp.appendChild(bar);
      bar.resize(375, 44);
      bar.layoutSizingHorizontal = "FILL";
      bar.layoutSizingVertical = "FIXED";

      const hint = figma.createText();
      hint.name = "Autofill Source";
      await applyTextStyle(hint, "Small text/Regular", "color/muted-foreground", "Từ Tin nhắn");
      hint.textAutoResize = "WIDTH_AND_HEIGHT";
      bar.appendChild(hint);

      const codeTxt = figma.createText();
      codeTxt.name = "Autofill Code";
      await applyTextStyle(codeTxt, "Body 16px/Semibold", "color/foreground-strong", "989898");
      codeTxt.textAutoResize = "WIDTH_AND_HEIGHT";
      bar.appendChild(codeTxt);
    }

    const keypad = figma.createFrame();
    keypad.name = "Keypad Grid";
    keypad.layoutMode = "VERTICAL";
    keypad.primaryAxisAlignItems = "MIN";
    keypad.counterAxisAlignItems = "MIN";
    keypad.primaryAxisSizingMode = "FIXED";
    keypad.counterAxisSizingMode = "FIXED";
    keypad.paddingTop = 6;
    keypad.paddingLeft = 6;
    keypad.paddingRight = 6;
    keypad.paddingBottom = 27;
    keypad.itemSpacing = 6;
    keypad.fills = [];
    comp.appendChild(keypad);
    keypad.resize(375, 239);
    keypad.layoutSizingHorizontal = "FILL";
    keypad.layoutSizingVertical = "FIXED";

    for (const rowSpec of keyRows) {
      const rFrame = figma.createFrame();
      rFrame.name = "Key Row";
      rFrame.layoutMode = "HORIZONTAL";
      rFrame.primaryAxisAlignItems = "MIN";
      rFrame.counterAxisAlignItems = "CENTER";
      rFrame.primaryAxisSizingMode = "FIXED";
      rFrame.counterAxisSizingMode = "FIXED";
      rFrame.itemSpacing = 6;
      rFrame.fills = [];
      keypad.appendChild(rFrame);
      rFrame.resize(363, 47);
      rFrame.layoutSizingHorizontal = "FILL";
      rFrame.layoutSizingVertical = "FIXED";

      for (const k of rowSpec) {
        const key = figma.createFrame();
        key.name = `Key ${k.d}`;
        key.layoutMode = "VERTICAL";
        key.primaryAxisAlignItems = "CENTER";
        key.counterAxisAlignItems = "CENTER";
        key.primaryAxisSizingMode = "FIXED";
        key.counterAxisSizingMode = "FIXED";
        key.itemSpacing = 0;
        key.fills = [boundSolid("color/card")];
        bindRadius(key, "radius/sm");
        rFrame.appendChild(key);
        key.resize(117, 47);
        key.layoutSizingHorizontal = "FILL";
        key.layoutSizingVertical = "FIXED";

        const num = figma.createText();
        await applyTextStyle(num, "Headline1/Semibold", "color/foreground-strong", k.d);
        num.textAutoResize = "WIDTH_AND_HEIGHT";
        key.appendChild(num);

        if (k.s) {
          const sub = figma.createText();
          await applyTextStyle(sub, "Small text/Medium", "color/muted-foreground", k.s);
          sub.textAutoResize = "WIDTH_AND_HEIGHT";
          key.appendChild(sub);
        }
      }
    }

    // Bottom row: Auto Layout paddingLeft=123 (no empty spacer frame!) + Key 0 + Backspace
    const bRow = figma.createFrame();
    bRow.name = "Bottom Key Row";
    bRow.layoutMode = "HORIZONTAL";
    bRow.primaryAxisAlignItems = "MIN";
    bRow.counterAxisAlignItems = "CENTER";
    bRow.primaryAxisSizingMode = "FIXED";
    bRow.counterAxisSizingMode = "FIXED";
    bRow.paddingLeft = 123;
    bRow.itemSpacing = 6;
    bRow.fills = [];
    keypad.appendChild(bRow);
    bRow.resize(363, 47);
    bRow.layoutSizingHorizontal = "FILL";
    bRow.layoutSizingVertical = "FIXED";

    const k0 = figma.createFrame();
    k0.name = "Key 0";
    k0.layoutMode = "VERTICAL";
    k0.primaryAxisAlignItems = "CENTER";
    k0.counterAxisAlignItems = "CENTER";
    k0.primaryAxisSizingMode = "FIXED";
    k0.counterAxisSizingMode = "FIXED";
    k0.fills = [boundSolid("color/card")];
    bindRadius(k0, "radius/sm");
    bRow.appendChild(k0);
    k0.resize(117, 47);
    k0.layoutSizingHorizontal = "FILL";
    k0.layoutSizingVertical = "FIXED";
    const t0 = figma.createText();
    await applyTextStyle(t0, "Headline1/Semibold", "color/foreground-strong", "0");
    t0.textAutoResize = "WIDTH_AND_HEIGHT";
    k0.appendChild(t0);

    const kDel = figma.createFrame();
    kDel.name = "Key Backspace";
    kDel.layoutMode = "HORIZONTAL";
    kDel.primaryAxisAlignItems = "CENTER";
    kDel.counterAxisAlignItems = "CENTER";
    kDel.primaryAxisSizingMode = "FIXED";
    kDel.counterAxisSizingMode = "FIXED";
    kDel.fills = [];
    bRow.appendChild(kDel);
    kDel.resize(117, 47);
    kDel.layoutSizingHorizontal = "FILL";
    kDel.layoutSizingVertical = "FIXED";
    const delIcon = backIconVar.createInstance();
    delIcon.name = "Backspace Icon";
    kDel.appendChild(delIcon);
    delIcon.resize(20, 20);
    delIcon.layoutSizingHorizontal = "FIXED";
    delIcon.layoutSizingVertical = "FIXED";

    const hi = homeInd.createInstance();
    hi.name = "System / Home Indicator iOS";
    comp.appendChild(hi);
    hi.resize(375, 21);
    hi.layoutSizingHorizontal = "FILL";
    hi.layoutSizingVertical = "FIXED";

    kbVariants.push(comp);
  }
  const kbSet = combineVariantsSafe(kbVariants, sec02, "System / iOS Numeric Keyboard");
  layoutSetGrid(kbSet, 2, 24, 24, 24);
  kbSet.x = Math.round(homeInd.x + homeInd.width + 48);
  kbSet.y = s2CursorY;
  created.push({ name: kbSet.name, id: kbSet.id, variants: kbSet.children.length });

  // 3. Brand 3.0 / Text Field (Kind=Input|Select x State=Default|Focused|Filled|Error|Disabled -> 10 variants)
  const downIconVar = iconVariant("Down");
  const tfStates = [
    { state: "Default", boxFill: "color/card", stroke: "color/border", sw: 1, labelCol: "color/muted-foreground", valStyle: "Body 16px/Regular", valCol: "color/muted-foreground", inputVal: "Nhập thông tin", selectVal: "Việt Nam (+84)", err: null },
    { state: "Focused", boxFill: "color/card", stroke: "color/primary", sw: 1.5, labelCol: "color/foreground-strong", valStyle: "Body 16px/Medium", valCol: "color/foreground-strong", inputVal: "987 654 321", selectVal: "Việt Nam (+84)", err: null },
    { state: "Filled", boxFill: "color/card", stroke: "color/border-strong", sw: 1, labelCol: "color/muted-foreground", valStyle: "Body 16px/Medium", valCol: "color/foreground-strong", inputVal: "987 654 321", selectVal: "Việt Nam (+84)", err: null },
    { state: "Error", boxFill: "color/destructive-surface", stroke: "color/destructive", sw: 1.5, labelCol: "color/destructive", valStyle: "Body 16px/Medium", valCol: "color/foreground-strong", inputVal: "091 234", selectVal: "Vui lòng chọn quốc gia", err: "Thông tin chưa đúng định dạng" },
    { state: "Disabled", boxFill: "color/background-subtle", stroke: "color/border-subtle", sw: 1, labelCol: "color/muted-foreground", valStyle: "Body 16px/Regular", valCol: "color/muted-foreground", inputVal: "987 654 321", selectVal: "Việt Nam (+84)", err: null },
  ];

  const tfVariants = [];
  for (const kind of ["Input", "Select"]) {
    for (const sp of tfStates) {
      const comp = figma.createComponent();
      comp.name = `Kind=${kind}, State=${sp.state}`;
      sec02.appendChild(comp);
      comp.layoutMode = "VERTICAL";
      comp.primaryAxisAlignItems = "MIN";
      comp.counterAxisAlignItems = "MIN";
      comp.primaryAxisSizingMode = "AUTO";
      comp.counterAxisSizingMode = "FIXED";
      comp.itemSpacing = 4;
      comp.fills = [];
      comp.resize(343, sp.err ? 90 : 70);
      comp.layoutSizingHorizontal = "FIXED";
      comp.layoutSizingVertical = "HUG";

      const lbl = figma.createText();
      lbl.name = "Label";
      await applyTextStyle(lbl, "Small text/Medium", sp.labelCol, kind === "Select" ? "Quốc gia / Khu vực" : "Số điện thoại");
      comp.appendChild(lbl);
      lbl.layoutSizingHorizontal = "FILL";
      lbl.textAutoResize = "HEIGHT";

      const box = figma.createFrame();
      box.name = "Field Box";
      box.layoutMode = "HORIZONTAL";
      box.primaryAxisAlignItems = "MIN";
      box.counterAxisAlignItems = "CENTER";
      box.primaryAxisSizingMode = "FIXED";
      box.counterAxisSizingMode = "FIXED";
      box.paddingLeft = 14;
      box.paddingRight = 14;
      box.itemSpacing = 8;
      box.fills = [boundSolid(sp.boxFill)];
      box.strokes = [boundSolid(sp.stroke)];
      box.strokeWeight = sp.sw;
      bindRadius(box, "radius/md");
      comp.appendChild(box);
      box.resize(343, 48);
      box.layoutSizingHorizontal = "FILL";
      box.layoutSizingVertical = "FIXED";

      const valTxt = figma.createText();
      valTxt.name = "Value";
      await applyTextStyle(valTxt, sp.valStyle, sp.valCol, kind === "Select" ? sp.selectVal : sp.inputVal);
      box.appendChild(valTxt);

      if (kind === "Input" && sp.state === "Focused") {
        valTxt.textAutoResize = "WIDTH_AND_HEIGHT";
        const cur = figma.createRectangle();
        cur.name = "Cursor";
        cur.fills = [boundSolid("color/primary")];
        box.appendChild(cur);
        cur.resize(2, 20);
        cur.layoutSizingHorizontal = "FIXED";
        cur.layoutSizingVertical = "FIXED";
      } else {
        valTxt.layoutSizingHorizontal = "FILL";
        valTxt.textAutoResize = "HEIGHT";
      }

      if (kind === "Select") {
        const downInst = downIconVar.createInstance();
        downInst.name = "Dropdown Icon";
        box.appendChild(downInst);
        downInst.resize(20, 20);
        downInst.layoutSizingHorizontal = "FIXED";
        downInst.layoutSizingVertical = "FIXED";
      }

      if (sp.err) {
        const errTxt = figma.createText();
        errTxt.name = "Error Text";
        await applyTextStyle(errTxt, "Small text/Medium", "color/destructive", sp.err);
        comp.appendChild(errTxt);
        errTxt.layoutSizingHorizontal = "FILL";
        errTxt.textAutoResize = "HEIGHT";
      }

      tfVariants.push(comp);
    }
  }
  const tfSet = combineVariantsSafe(tfVariants, sec02, "Brand 3.0 / Text Field");
  layoutSetGrid(tfSet, 5, 20, 20, 24);
  tfSet.x = 48;
  tfSet.y = Math.round(kbSet.y + kbSet.height + 36);
  created.push({ name: tfSet.name, id: tfSet.id, variants: tfSet.children.length });

  // Fit sec02 tightly
  let s2MaxR = 2200;
  let s2MaxB = 400;
  for (const ch of sec02.children) {
    const r = Math.round(ch.x + ch.width + 48);
    const b = Math.round(ch.y + ch.height + 48);
    if (r > s2MaxR) s2MaxR = r;
    if (b > s2MaxB) s2MaxB = b;
  }
  sec02.resizeWithoutConstraints(s2MaxR, s2MaxB);

  // ═══════════════════════════════════════════════════════════════════════
  // GROUP B: sec04 · Core Components -> Auth & Onboarding Kit
  // ═══════════════════════════════════════════════════════════════════════
  let sec04Bottom = 0;
  for (const ch of sec04.children) {
    const b = Math.round(ch.y + ch.height);
    if (b > sec04Bottom) sec04Bottom = b;
  }
  const authTopY = sec04Bottom + 64;

  // Sub-banner label inside sec04
  const authBanner = figma.createFrame();
  authBanner.name = "Auth & Onboarding Kit · Header";
  authBanner.setSharedPluginData("gocheapAuthKit", "v1", "1");
  sec04.appendChild(authBanner);
  authBanner.layoutMode = "VERTICAL";
  authBanner.primaryAxisAlignItems = "MIN";
  authBanner.counterAxisAlignItems = "MIN";
  authBanner.primaryAxisSizingMode = "AUTO";
  authBanner.counterAxisSizingMode = "FIXED";
  authBanner.paddingTop = 16;
  authBanner.paddingBottom = 16;
  authBanner.paddingLeft = 24;
  authBanner.paddingRight = 24;
  authBanner.itemSpacing = 4;
  authBanner.fills = [boundSolid("color/surface-indigo-tint")];
  authBanner.strokes = [boundSolid("color/secondary")];
  authBanner.strokeWeight = 1;
  bindRadius(authBanner, "radius/lg");
  authBanner.resize(1600, 80);
  authBanner.layoutSizingHorizontal = "FIXED";
  authBanner.layoutSizingVertical = "HUG";
  const abT = figma.createText();
  await applyTextStyle(abT, "Headline1/Bold", "color/secondary", "Auth & Onboarding Kit (Brand 3.0 · BCT · BCA)");
  abT.textAutoResize = "WIDTH_AND_HEIGHT";
  authBanner.appendChild(abT);
  const abS = figma.createText();
  await applyTextStyle(abS, "Body 14px/Regular", "color/foreground", "Local masters dùng biến Primitives/Semantic + Be Vietnam Pro · Không dùng remote instance.");
  abS.textAutoResize = "WIDTH_AND_HEIGHT";
  authBanner.appendChild(abS);
  authBanner.x = 48;
  authBanner.y = authTopY;

  let curY = Math.round(authBanner.y + authBanner.height + 32);

  // 4. Auth / Language Switcher (Locale=VN|EN)
  const langVariants = [];
  for (const loc of ["VN", "EN"]) {
    const comp = figma.createComponent();
    comp.name = `Locale=${loc}`;
    sec04.appendChild(comp);
    comp.layoutMode = "HORIZONTAL";
    comp.primaryAxisAlignItems = "CENTER";
    comp.counterAxisAlignItems = "CENTER";
    comp.primaryAxisSizingMode = "AUTO";
    comp.counterAxisSizingMode = "FIXED";
    comp.paddingLeft = 10;
    comp.paddingRight = 10;
    comp.paddingTop = 6;
    comp.paddingBottom = 6;
    comp.itemSpacing = 6;
    comp.fills = [boundSolid("color/card")];
    comp.strokes = [boundSolid("color/border")];
    comp.strokeWeight = 1;
    bindRadius(comp, "radius/pill");
    comp.resize(64, 32);
    comp.layoutSizingHorizontal = "HUG";
    comp.layoutSizingVertical = "FIXED";

    const badge = figma.createFrame();
    badge.name = "Locale Badge";
    badge.layoutMode = "HORIZONTAL";
    badge.primaryAxisAlignItems = "CENTER";
    badge.counterAxisAlignItems = "CENTER";
    badge.primaryAxisSizingMode = "FIXED";
    badge.counterAxisSizingMode = "FIXED";
    badge.fills = [boundSolid(loc === "VN" ? "color/destructive" : "color/secondary")];
    bindRadius(badge, "radius/pill");
    comp.appendChild(badge);
    badge.resize(16, 16);
    badge.layoutSizingHorizontal = "FIXED";
    badge.layoutSizingVertical = "FIXED";

    if (loc === "VN") {
      const star = figma.createStar();
      star.name = "Star";
      star.pointCount = 5;
      star.innerRadius = 0.4;
      star.fills = [boundSolid("color/primary")];
      badge.appendChild(star);
      star.resize(8, 8);
      star.layoutSizingHorizontal = "FIXED";
      star.layoutSizingVertical = "FIXED";
    } else {
      const dot = figma.createEllipse();
      dot.name = "En Ring";
      dot.fills = [boundSolid("color/card")];
      badge.appendChild(dot);
      dot.resize(6, 6);
      dot.layoutSizingHorizontal = "FIXED";
      dot.layoutSizingVertical = "FIXED";
    }

    const code = figma.createText();
    code.name = "Locale Code";
    await applyTextStyle(code, "Small text/Medium", "color/foreground-strong", loc);
    code.textAutoResize = "WIDTH_AND_HEIGHT";
    comp.appendChild(code);

    // Pin HUG width explicitly -> FIXED width for combineAsVariants safety, then keep consistent
    const w = Math.max(60, Math.ceil(comp.width));
    comp.layoutSizingHorizontal = "FIXED";
    comp.resize(w, 32);
    langVariants.push(comp);
  }
  const langSet = combineVariantsSafe(langVariants, sec04, "Auth / Language Switcher");
  layoutSetGrid(langSet, 2, 16, 16, 20);
  langSet.x = 48;
  langSet.y = curY;
  created.push({ name: langSet.name, id: langSet.id, variants: langSet.children.length });

  // 5. Auth / Back Bar (COMPONENT, 375x52)
  const backMaster = findMaster("Back");
  const backBar = figma.createComponent();
  backBar.name = "Auth / Back Bar";
  sec04.appendChild(backBar);
  backBar.setSharedPluginData("gocheapAuthKit", "v1", "1");
  backBar.layoutMode = "HORIZONTAL";
  backBar.primaryAxisAlignItems = "MIN";
  backBar.counterAxisAlignItems = "CENTER";
  backBar.primaryAxisSizingMode = "FIXED";
  backBar.counterAxisSizingMode = "FIXED";
  backBar.paddingLeft = 16;
  backBar.paddingRight = 16;
  backBar.paddingTop = 8;
  backBar.paddingBottom = 8;
  backBar.itemSpacing = 12;
  backBar.fills = [];
  backBar.resize(375, 52);
  backBar.layoutSizingHorizontal = "FIXED";
  backBar.layoutSizingVertical = "FIXED";

  const backInst = backMaster.createInstance();
  backInst.name = "Back";
  backBar.appendChild(backInst);
  backInst.resize(36, 36);
  backInst.layoutSizingHorizontal = "FIXED";
  backInst.layoutSizingVertical = "FIXED";

  const backLbl = figma.createText();
  backLbl.name = "Label";
  await applyTextStyle(backLbl, "Body 16px/Medium", "color/foreground-strong", "Quay lại");
  backLbl.textAutoResize = "WIDTH_AND_HEIGHT";
  backBar.appendChild(backLbl);

  backBar.x = Math.round(langSet.x + langSet.width + 32);
  backBar.y = curY;
  created.push({ name: backBar.name, id: backBar.id, variants: 1 });

  // 6. Auth / Benefit Row (COMPONENT, 343px FIXED x HUG)
  const benIconVar = iconVariant("My Vehicle");
  const benefitRow = figma.createComponent();
  benefitRow.name = "Auth / Benefit Row";
  sec04.appendChild(benefitRow);
  benefitRow.setSharedPluginData("gocheapAuthKit", "v1", "1");
  benefitRow.layoutMode = "HORIZONTAL";
  benefitRow.primaryAxisAlignItems = "MIN";
  benefitRow.counterAxisAlignItems = "CENTER";
  benefitRow.primaryAxisSizingMode = "FIXED";
  benefitRow.counterAxisSizingMode = "AUTO";
  benefitRow.itemSpacing = 12;
  benefitRow.fills = [];
  benefitRow.resize(343, 40);
  benefitRow.layoutSizingHorizontal = "FIXED";
  benefitRow.layoutSizingVertical = "HUG";

  const benBadge = figma.createFrame();
  benBadge.name = "Icon Badge";
  benBadge.layoutMode = "HORIZONTAL";
  benBadge.primaryAxisAlignItems = "CENTER";
  benBadge.counterAxisAlignItems = "CENTER";
  benBadge.primaryAxisSizingMode = "FIXED";
  benBadge.counterAxisSizingMode = "FIXED";
  benBadge.fills = [boundSolid("color/surface-gold-tint")];
  bindRadius(benBadge, "radius/md");
  benefitRow.appendChild(benBadge);
  benBadge.resize(36, 36);
  benBadge.layoutSizingHorizontal = "FIXED";
  benBadge.layoutSizingVertical = "FIXED";

  const benIcon = benIconVar.createInstance();
  benIcon.name = "Benefit Icon";
  benBadge.appendChild(benIcon);
  benIcon.resize(20, 20);
  benIcon.layoutSizingHorizontal = "FIXED";
  benIcon.layoutSizingVertical = "FIXED";

  const benTxt = figma.createText();
  benTxt.name = "Benefit Text";
  await applyTextStyle(benTxt, "Body 14px/Regular", "color/foreground", "Cập nhật thông tin hành trình của bạn một cách nhanh nhất");
  benefitRow.appendChild(benTxt);
  benTxt.layoutSizingHorizontal = "FILL";
  benTxt.textAutoResize = "HEIGHT";

  benefitRow.x = Math.round(backBar.x + backBar.width + 32);
  benefitRow.y = curY;
  created.push({ name: benefitRow.name, id: benefitRow.id, variants: 1 });

  curY = Math.round(Math.max(langSet.y + langSet.height, backBar.y + backBar.height, benefitRow.y + benefitRow.height) + 32);

  // 7. Auth / OTP Digit Box (State=Empty|Active|Filled|Error|Disabled, 50x56)
  const digitSpecs = [
    { state: "Empty", fill: "color/card", stroke: "color/border", sw: 1, fg: "color/foreground-strong", val: "0", vis: false },
    { state: "Active", fill: "color/surface-gold-tint", stroke: "color/primary", sw: 2, fg: "color/foreground-strong", val: "9", vis: true },
    { state: "Filled", fill: "color/card", stroke: "color/foreground-strong", sw: 1.5, fg: "color/foreground-strong", val: "9", vis: true },
    { state: "Error", fill: "color/destructive-surface", stroke: "color/destructive", sw: 1.5, fg: "color/destructive", val: "4", vis: true },
    { state: "Disabled", fill: "color/background-subtle", stroke: "color/border-subtle", sw: 1, fg: "color/muted-foreground", val: "9", vis: true },
  ];
  const digitVariants = [];
  for (const sp of digitSpecs) {
    const comp = figma.createComponent();
    comp.name = `State=${sp.state}`;
    sec04.appendChild(comp);
    comp.layoutMode = "HORIZONTAL";
    comp.primaryAxisAlignItems = "CENTER";
    comp.counterAxisAlignItems = "CENTER";
    comp.primaryAxisSizingMode = "FIXED";
    comp.counterAxisSizingMode = "FIXED";
    comp.fills = [boundSolid(sp.fill)];
    comp.strokes = [boundSolid(sp.stroke)];
    comp.strokeWeight = sp.sw;
    bindRadius(comp, "radius/md");
    comp.resize(50, 56);
    comp.layoutSizingHorizontal = "FIXED";
    comp.layoutSizingVertical = "FIXED";

    const dTxt = figma.createText();
    dTxt.name = "Digit";
    await applyTextStyle(dTxt, "Headline/Bold", sp.fg, sp.val);
    dTxt.textAutoResize = "WIDTH_AND_HEIGHT";
    dTxt.visible = sp.vis;
    comp.appendChild(dTxt);

    digitVariants.push(comp);
  }
  const digitSet = combineVariantsSafe(digitVariants, sec04, "Auth / OTP Digit Box");
  layoutSetGrid(digitSet, 5, 16, 16, 20);
  digitSet.x = 48;
  digitSet.y = curY;
  created.push({ name: digitSet.name, id: digitSet.id, variants: digitSet.children.length });

  // 8. Auth / OTP Input Group (State=Empty|Typing|Filled|Error|Expired|Verifying, 343xHUG)
  const digitByState = new Map(digitSet.children.map((v) => [v.name.split("=")[1], v]));
  const otpGroupSpecs = [
    { state: "Empty", digits: ["Empty", "Empty", "Empty", "Empty", "Empty", "Empty"], vals: ["", "", "", "", "", ""], msg: "Gửi lại mã sau 60s", msgCol: "color/muted-foreground" },
    { state: "Typing", digits: ["Active", "Empty", "Empty", "Empty", "Empty", "Empty"], vals: ["9", "", "", "", "", ""], msg: "Gửi lại mã sau 24s", msgCol: "color/muted-foreground" },
    { state: "Filled", digits: ["Filled", "Filled", "Filled", "Filled", "Filled", "Filled"], vals: ["9", "8", "9", "8", "9", "8"], msg: "Gửi lại mã OTP", msgCol: "color/secondary" },
    { state: "Error", digits: ["Error", "Error", "Error", "Error", "Error", "Error"], vals: ["4", "8", "2", "1", "9", "0"], msg: "Mã OTP không chính xác. Bạn còn 2 lần thử.", msgCol: "color/destructive" },
    { state: "Expired", digits: ["Disabled", "Disabled", "Disabled", "Disabled", "Disabled", "Disabled"], vals: ["–", "–", "–", "–", "–", "–"], msg: "Mã OTP đã hết hiệu lực sau 120 giây.", msgCol: "color/destructive" },
    { state: "Verifying", digits: ["Disabled", "Disabled", "Disabled", "Disabled", "Disabled", "Disabled"], vals: ["9", "8", "9", "8", "9", "8"], msg: "Đang xác thực mã OTP...", msgCol: "color/secondary" },
  ];
  const otpGroupVariants = [];
  for (const sp of otpGroupSpecs) {
    const comp = figma.createComponent();
    comp.name = `State=${sp.state}`;
    sec04.appendChild(comp);
    comp.layoutMode = "VERTICAL";
    comp.primaryAxisAlignItems = "MIN";
    comp.counterAxisAlignItems = "CENTER";
    comp.primaryAxisSizingMode = "AUTO";
    comp.counterAxisSizingMode = "FIXED";
    comp.itemSpacing = 12;
    comp.fills = [];
    comp.resize(343, 92);
    comp.layoutSizingHorizontal = "FIXED";
    comp.layoutSizingVertical = "HUG";

    const row = figma.createFrame();
    row.name = "OTP Cells";
    row.layoutMode = "HORIZONTAL";
    row.primaryAxisAlignItems = "SPACE_BETWEEN";
    row.counterAxisAlignItems = "CENTER";
    row.primaryAxisSizingMode = "FIXED";
    row.counterAxisSizingMode = "FIXED";
    row.itemSpacing = 8;
    row.fills = [];
    comp.appendChild(row);
    row.resize(340, 56);
    row.layoutSizingHorizontal = "FIXED";
    row.layoutSizingVertical = "FIXED";

    for (let i = 0; i < 6; i++) {
      const boxVariant = digitByState.get(sp.digits[i]);
      const dInst = boxVariant.createInstance();
      dInst.name = `OTP Box ${i + 1}`;
      row.appendChild(dInst);
      dInst.resize(50, 56);
      dInst.layoutSizingHorizontal = "FIXED";
      dInst.layoutSizingVertical = "FIXED";
      if (sp.vals[i]) {
        const dt = dInst.findOne((n) => n.type === "TEXT" && n.name === "Digit");
        if (dt) dt.characters = sp.vals[i];
      }
    }

    const status = figma.createText();
    status.name = "OTP Status";
    await applyTextStyle(status, "Body 14px/Medium", sp.msgCol, sp.msg);
    status.textAlignHorizontal = "CENTER";
    comp.appendChild(status);
    status.layoutSizingHorizontal = "FILL";
    status.textAutoResize = "HEIGHT";

    otpGroupVariants.push(comp);
  }
  const otpGroupSet = combineVariantsSafe(otpGroupVariants, sec04, "Auth / OTP Input Group");
  layoutSetGrid(otpGroupSet, 3, 24, 20, 24);
  otpGroupSet.x = Math.round(digitSet.x + digitSet.width + 36);
  otpGroupSet.y = curY;
  created.push({ name: otpGroupSet.name, id: otpGroupSet.id, variants: otpGroupSet.children.length });

  curY = Math.round(Math.max(digitSet.y + digitSet.height, otpGroupSet.y + otpGroupSet.height) + 32);

  // 9. Auth / Gender Option (Gender=Male|Female x State=Default|Selected|Error, 166x48)
  const maleIconVar = iconVariant("Male");
  const femaleIconVar = iconVariant("Female");
  const genderSpecs = [
    { gender: "Male", label: "Nam", icon: maleIconVar },
    { gender: "Female", label: "Nữ", icon: femaleIconVar },
  ];
  const genderStates = [
    { state: "Default", fill: "color/card", stroke: "color/border", sw: 1, style: "Body 16px/Medium", fg: "color/foreground-strong" },
    { state: "Selected", fill: "color/surface-gold-tint", stroke: "color/primary", sw: 1.5, style: "Body 16px/Semibold", fg: "color/foreground-strong" },
    { state: "Error", fill: "color/destructive-surface", stroke: "color/destructive", sw: 1.5, style: "Body 16px/Medium", fg: "color/destructive" },
  ];
  const genderVariants = [];
  for (const g of genderSpecs) {
    for (const st of genderStates) {
      const comp = figma.createComponent();
      comp.name = `Gender=${g.gender}, State=${st.state}`;
      sec04.appendChild(comp);
      comp.layoutMode = "HORIZONTAL";
      comp.primaryAxisAlignItems = "CENTER";
      comp.counterAxisAlignItems = "CENTER";
      comp.primaryAxisSizingMode = "FIXED";
      comp.counterAxisSizingMode = "FIXED";
      comp.paddingLeft = 12;
      comp.paddingRight = 12;
      comp.itemSpacing = 8;
      comp.fills = [boundSolid(st.fill)];
      comp.strokes = [boundSolid(st.stroke)];
      comp.strokeWeight = st.sw;
      bindRadius(comp, "radius/md");
      comp.resize(166, 48);
      comp.layoutSizingHorizontal = "FIXED";
      comp.layoutSizingVertical = "FIXED";

      const ic = g.icon.createInstance();
      ic.name = "Gender Icon";
      comp.appendChild(ic);
      ic.resize(20, 20);
      ic.layoutSizingHorizontal = "FIXED";
      ic.layoutSizingVertical = "FIXED";

      const gl = figma.createText();
      gl.name = "Gender Label";
      await applyTextStyle(gl, st.style, st.fg, g.label);
      gl.textAutoResize = "WIDTH_AND_HEIGHT";
      comp.appendChild(gl);

      genderVariants.push(comp);
    }
  }
  const genderSet = combineVariantsSafe(genderVariants, sec04, "Auth / Gender Option");
  layoutSetGrid(genderSet, 3, 20, 16, 20);
  genderSet.x = 48;
  genderSet.y = curY;
  created.push({ name: genderSet.name, id: genderSet.id, variants: genderSet.children.length });

  // 10. Auth / Feedback Banner (Tone=Error|Warning|Info|Success, 343xHUG)
  const fbSpecs = [
    { tone: "Error", icon: "Close", fill: "color/destructive-surface", stroke: "color/destructive", titleCol: "color/destructive", title: "Không thể gửi mã OTP", body: "Bạn đã yêu cầu quá nhiều lần. Vui lòng thử lại sau hoặc gọi 024 7300 0636." },
    { tone: "Warning", icon: "Timing", fill: "color/warning-surface", stroke: "color/warning", titleCol: "color/warning", title: "Cảnh báo xác thực", body: "Bạn còn 1 lần nhập sai trước khi tài khoản tạm khóa 15 phút." },
    { tone: "Info", icon: "Noti", fill: "color/info-surface", stroke: "color/info", titleCol: "color/info", title: "Thông báo đang tắt", body: "Bạn vẫn có thể đăng nhập. Hãy bật lại thông báo trong Cài đặt để nhận tin tài xế." },
    { tone: "Success", icon: "Check1", fill: "color/success-surface", stroke: "color/success", titleCol: "color/success", title: "Xác thực thành công", body: "Số điện thoại của bạn đã được liên kết với tài khoản GOCheap." },
  ];
  const fbVariants = [];
  for (const sp of fbSpecs) {
    const comp = figma.createComponent();
    comp.name = `Tone=${sp.tone}`;
    sec04.appendChild(comp);
    comp.layoutMode = "HORIZONTAL";
    comp.primaryAxisAlignItems = "MIN";
    comp.counterAxisAlignItems = "MIN";
    comp.primaryAxisSizingMode = "FIXED";
    comp.counterAxisSizingMode = "AUTO";
    comp.paddingLeft = 14;
    comp.paddingRight = 14;
    comp.paddingTop = 12;
    comp.paddingBottom = 12;
    comp.itemSpacing = 10;
    comp.fills = [boundSolid(sp.fill)];
    comp.strokes = [boundSolid(sp.stroke)];
    comp.strokeWeight = 1;
    bindRadius(comp, "radius/md");
    comp.resize(343, 72);
    comp.layoutSizingHorizontal = "FIXED";
    comp.layoutSizingVertical = "HUG";

    const ic = iconVariant(sp.icon).createInstance();
    ic.name = "Banner Icon";
    comp.appendChild(ic);
    ic.resize(20, 20);
    ic.layoutSizingHorizontal = "FIXED";
    ic.layoutSizingVertical = "FIXED";

    const col = figma.createFrame();
    col.name = "Banner Copy";
    col.layoutMode = "VERTICAL";
    col.primaryAxisAlignItems = "MIN";
    col.counterAxisAlignItems = "MIN";
    col.primaryAxisSizingMode = "AUTO";
    col.counterAxisSizingMode = "AUTO";
    col.itemSpacing = 2;
    col.fills = [];
    comp.appendChild(col);
    col.resize(285, 48);
    col.layoutSizingHorizontal = "FILL";
    col.layoutSizingVertical = "HUG";

    const t = figma.createText();
    t.name = "Title";
    await applyTextStyle(t, "Subtitle/Semibold", sp.titleCol, sp.title);
    col.appendChild(t);
    t.layoutSizingHorizontal = "FILL";
    t.textAutoResize = "HEIGHT";

    const b = figma.createText();
    b.name = "Body";
    await applyTextStyle(b, "Small text/Regular", "color/foreground", sp.body);
    col.appendChild(b);
    b.layoutSizingHorizontal = "FILL";
    b.textAutoResize = "HEIGHT";

    fbVariants.push(comp);
  }
  const fbSet = combineVariantsSafe(fbVariants, sec04, "Auth / Feedback Banner");
  layoutSetGrid(fbSet, 2, 20, 20, 24);
  fbSet.x = Math.round(genderSet.x + genderSet.width + 36);
  fbSet.y = curY;
  created.push({ name: fbSet.name, id: fbSet.id, variants: fbSet.children.length });

  curY = Math.round(Math.max(genderSet.y + genderSet.height, fbSet.y + fbSet.height) + 32);

  // 11. Auth / Illustration (Topic=Location|Notification|Welcome, 375x232)
  const backup = archivePage.children.find((c) => c.getSharedPluginData("gocheap", "key") === "auth-original-backup");
  if (!backup) throw new Error("Missing archived backup for illustration lift");
  const locSrc = backup.findOne((n) => n.getSharedPluginData("gocheap", "illusSource") === "Location");
  const notiSrc = backup.findOne((n) => n.getSharedPluginData("gocheap", "illusSource") === "Notification");
  const welSrc = backup.findOne((n) => n.getSharedPluginData("gocheap", "illusSource") === "Welcome");
  if (!locSrc || !notiSrc || !welSrc) throw new Error("Missing one or more tagged illustration sources in Archive");

  const illusSpecs = [
    { topic: "Location", src: locSrc, bg: "color/surface-gold-tint" },
    { topic: "Notification", src: notiSrc, bg: "color/surface-gold-tint" },
    { topic: "Welcome", src: welSrc, bg: "color/background" },
  ];
  const illusVariants = [];
  for (const sp of illusSpecs) {
    const comp = figma.createComponent();
    comp.name = `Topic=${sp.topic}`;
    sec04.appendChild(comp);
    comp.layoutMode = "NONE";
    comp.clipsContent = true;
    comp.fills = [boundSolid(sp.bg)];
    comp.resize(375, 232);
    comp.layoutSizingHorizontal = "FIXED";
    comp.layoutSizingVertical = "FIXED";

    const art = sp.src.clone();
    art.name = "Artwork";
    comp.appendChild(art);
    const bgRect = art.findOne((n) => n.type === "RECTANGLE" && n.name === "Rectangle 4698");
    if (bgRect) bgRect.visible = false;
    const scale = Math.min(351 / art.width, 212 / art.height);
    if (typeof art.rescale === "function" && scale < 0.999) {
      art.rescale(scale);
    }
    art.x = Math.round((375 - art.width) / 2);
    art.y = Math.round((232 - art.height) / 2);

    illusVariants.push(comp);
  }
  const illusSet = combineVariantsSafe(illusVariants, sec04, "Auth / Illustration");
  layoutSetGrid(illusSet, 3, 20, 20, 24);
  illusSet.x = 48;
  illusSet.y = curY;
  created.push({ name: illusSet.name, id: illusSet.id, variants: illusSet.children.length });

  curY = Math.round(illusSet.y + illusSet.height + 32);

  // 12. Auth / Modal Dialog (Tone=Warning|Destructive|Info, 311xHUG)
  const btnSet = findMaster("Brand 3.0 / Button");
  const btnByName = new Map(btnSet.children.map((v) => [v.name, v]));

  const modalSpecs = [
    {
      tone: "Warning",
      badgeText: "Quyền vị trí đang tắt",
      badgeFill: "color/warning-surface",
      badgeFg: "color/warning",
      title: "GOCheap cần quyền truy cập vị trí",
      body: "Bật định vị giúp tài xế Lái xe hộ tìm đúng điểm đón và rút ngắn thời gian chờ. Dữ liệu GPS thô tự động xóa sau 90 ngày.",
      btn1Variant: "Tone=Primary, State=Default",
      btn1Label: "Mở Cài đặt",
      btn2Variant: "Tone=Ghost, State=Default",
      btn2Label: "Nhập địa chỉ thủ công",
    },
    {
      tone: "Destructive",
      badgeText: "Bảo mật OTP",
      badgeFill: "color/destructive-surface",
      badgeFg: "color/destructive",
      title: "Tạm khóa xác thực 15 phút",
      body: "Bạn đã nhập sai mã OTP 5 lần liên tiếp. Vui lòng thử lại sau 15 phút hoặc liên hệ tổng đài hỗ trợ 024 7300 0636.",
      btn1Variant: "Tone=Secondary, State=Default",
      btn1Label: "Gọi 024 7300 0636",
      btn2Variant: "Tone=Ghost, State=Default",
      btn2Label: "Đóng",
    },
    {
      tone: "Info",
      badgeText: "Thông tin bảo mật",
      badgeFill: "color/info-surface",
      badgeFg: "color/info",
      title: "Bảo vệ dữ liệu cá nhân (BCA)",
      body: "Thông tin hồ sơ và số điện thoại 09xx xxx 141 của bạn được bảo vệ theo Luật BVDLCN 91/2025.",
      btn1Variant: "Tone=Primary, State=Default",
      btn1Label: "Đã hiểu",
      btn2Variant: "Tone=Ghost, State=Default",
      btn2Label: "Để sau",
    },
  ];
  const modalVariants = [];
  for (const sp of modalSpecs) {
    const comp = figma.createComponent();
    comp.name = `Tone=${sp.tone}`;
    sec04.appendChild(comp);
    comp.layoutMode = "VERTICAL";
    comp.primaryAxisAlignItems = "MIN";
    comp.counterAxisAlignItems = "MIN";
    comp.primaryAxisSizingMode = "AUTO";
    comp.counterAxisSizingMode = "FIXED";
    comp.paddingLeft = 20;
    comp.paddingRight = 20;
    comp.paddingTop = 20;
    comp.paddingBottom = 20;
    comp.itemSpacing = 12;
    comp.fills = [boundSolid("color/card")];
    comp.strokes = [boundSolid("color/border")];
    comp.strokeWeight = 1;
    bindRadius(comp, "radius/lg");
    comp.resize(311, 260);
    comp.layoutSizingHorizontal = "FIXED";
    comp.layoutSizingVertical = "HUG";

    const badge = figma.createFrame();
    badge.name = "Tone Badge";
    badge.layoutMode = "HORIZONTAL";
    badge.primaryAxisAlignItems = "CENTER";
    badge.counterAxisAlignItems = "CENTER";
    badge.primaryAxisSizingMode = "AUTO";
    badge.counterAxisSizingMode = "FIXED";
    badge.paddingLeft = 10;
    badge.paddingRight = 10;
    badge.fills = [boundSolid(sp.badgeFill)];
    bindRadius(badge, "radius/pill");
    comp.appendChild(badge);
    badge.resize(140, 24);
    badge.layoutSizingHorizontal = "HUG";
    badge.layoutSizingVertical = "FIXED";

    const bTxt = figma.createText();
    bTxt.name = "Badge Label";
    await applyTextStyle(bTxt, "Small text/Medium", sp.badgeFg, sp.badgeText);
    bTxt.textAutoResize = "WIDTH_AND_HEIGHT";
    badge.appendChild(bTxt);

    const mTitle = figma.createText();
    mTitle.name = "Modal Title";
    await applyTextStyle(mTitle, "Headline1/Bold", "color/foreground-strong", sp.title);
    comp.appendChild(mTitle);
    mTitle.layoutSizingHorizontal = "FILL";
    mTitle.textAutoResize = "HEIGHT";

    const mBody = figma.createText();
    mBody.name = "Modal Body";
    await applyTextStyle(mBody, "Body 14px/Regular", "color/muted-foreground", sp.body);
    comp.appendChild(mBody);
    mBody.layoutSizingHorizontal = "FILL";
    mBody.textAutoResize = "HEIGHT";

    const btnStack = figma.createFrame();
    btnStack.name = "Button Stack";
    btnStack.layoutMode = "VERTICAL";
    btnStack.primaryAxisAlignItems = "MIN";
    btnStack.counterAxisAlignItems = "MIN";
    btnStack.primaryAxisSizingMode = "AUTO";
    btnStack.counterAxisSizingMode = "FIXED";
    btnStack.itemSpacing = 8;
    btnStack.fills = [];
    comp.appendChild(btnStack);
    btnStack.resize(271, 104);
    btnStack.layoutSizingHorizontal = "FILL";
    btnStack.layoutSizingVertical = "HUG";

    for (const [vName, lbl] of [[sp.btn1Variant, sp.btn1Label], [sp.btn2Variant, sp.btn2Label]]) {
      const bMaster = btnByName.get(vName);
      if (!bMaster) throw new Error("Missing Brand 3.0 / Button variant: " + vName);
      const bInst = bMaster.createInstance();
      bInst.name = "Modal Button";
      btnStack.appendChild(bInst);
      bInst.resize(271, 48);
      bInst.layoutSizingHorizontal = "FILL";
      bInst.layoutSizingVertical = "FIXED";
      const lblNode = bInst.findOne((n) => n.type === "TEXT");
      if (lblNode) lblNode.characters = lbl;
    }

    modalVariants.push(comp);
  }
  const modalSet = combineVariantsSafe(modalVariants, sec04, "Auth / Modal Dialog");
  layoutSetGrid(modalSet, 3, 24, 24, 24);
  modalSet.x = 48;
  modalSet.y = curY;
  created.push({ name: modalSet.name, id: modalSet.id, variants: modalSet.children.length });

  // Fit sec04 tightly and re-stack sec00..sec05 vertically
  let s4MaxR = 2500;
  let s4MaxB = 400;
  for (const ch of sec04.children) {
    const r = Math.round(ch.x + ch.width + 48);
    const b = Math.round(ch.y + ch.height + 48);
    if (r > s4MaxR) s4MaxR = r;
    if (b > s4MaxB) s4MaxB = b;
  }
  sec04.resizeWithoutConstraints(s4MaxR, s4MaxB);

  const ordered = [sec00, sec01, sec02, sec03, sec04, sec05];
  let stackY = 0;
  const layout = [];
  for (const s of ordered) {
    s.x = 0;
    s.y = stackY;
    layout.push({ name: s.name, x: Math.round(s.x), y: Math.round(s.y), w: Math.round(s.width), h: Math.round(s.height) });
    stackY += Math.round(s.height) + 80;
  }

  return {
    createdCount: created.length,
    created,
    layout,
  };
})()