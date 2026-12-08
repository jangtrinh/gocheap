(async () => {
  if (figma.root.name !== "GOCheap - Audit by JANG") throw new Error("Wrong file: " + figma.root.name);

  const dsPage = figma.root.children.find((p) => p.name === "Design System");
  if (!dsPage) throw new Error("Missing Design System page");
  await dsPage.loadAsync();
  await figma.setCurrentPageAsync(dsPage);

  for (const st of ["Light", "Regular", "Medium", "SemiBold", "Bold"]) {
    await figma.loadFontAsync({ family: "Be Vietnam Pro", style: st });
  }

  const cols = await figma.variables.getLocalVariableCollectionsAsync();
  const vars = await figma.variables.getLocalVariablesAsync();
  const primCol = cols.find((c) => c.name === "Primitives");
  const semCol = cols.find((c) => c.name === "Semantic");
  if (!primCol || !semCol) throw new Error("Missing Primitives or Semantic collection");

  const primByName = new Map(vars.filter((v) => v.variableCollectionId === primCol.id).map((v) => [v.name, v]));
  const semByName = new Map(vars.filter((v) => v.variableCollectionId === semCol.id).map((v) => [v.name, v]));
  const varById = new Map(vars.map((v) => [v.id, v]));

  const textStyles = await figma.getLocalTextStylesAsync();
  const textStyleByName = new Map(textStyles.map((s) => [s.name, s]));

  function resolveColor(v) {
    const modeId = v.variableCollectionId === semCol.id ? semCol.modes[0].modeId : primCol.modes[0].modeId;
    let val = v.valuesByMode[modeId];
    let hops = 0;
    while (val && val.type === "VARIABLE_ALIAS" && hops < 5) {
      const target = varById.get(val.id);
      if (!target) break;
      const tColMode = target.variableCollectionId === semCol.id ? semCol.modes[0].modeId : primCol.modes[0].modeId;
      val = target.valuesByMode[tColMode];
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
    if (!bound?.boundVariables?.color) throw new Error("Failed binding paint for: " + varName);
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

  const sec00 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "00 · Cover & AI Manifest");
  const sec01 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "01 · Foundations (Tokens & Typography)");
  const sec02 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "02 · Brand 3.0 & Compliance UI Kit");
  const sec03 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "03 · Icons");
  const sec04 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "04 · Core Components (Active Library)");
  const sec05 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "05 · Legacy & Archive (Reference Only)");
  if (!sec00 || !sec01 || !sec02 || !sec03 || !sec04 || !sec05) throw new Error("Missing DS sections");

  sec02.resizeWithoutConstraints(4800, 2600);

  // ── 1. Enhance Brand 3.0 / Button (3x3 = 9 variants) ─────────────────
  const btnSet = sec02.children.find((c) => c.type === "COMPONENT_SET" && c.name === "Brand 3.0 / Button");
  if (!btnSet || btnSet.type !== "COMPONENT_SET") throw new Error("Missing Brand 3.0 / Button");

  const btnSpecs = [
    { tone: "Primary", state: "Default", fill: "color/primary", fg: "color/primary-foreground", label: "Xác nhận đặt lịch", spinner: false, opacity: 1 },
    { tone: "Primary", state: "Disabled", fill: "color/input", fg: "color/muted-foreground", label: "Xác nhận đặt lịch", spinner: false, opacity: 1 },
    { tone: "Primary", state: "Loading", fill: "color/primary", fg: "color/primary-foreground", label: "Đang xử lý...", spinner: true, opacity: 1 },
    { tone: "Secondary", state: "Default", fill: "color/secondary", fg: "color/secondary-foreground", label: "Đặt xe hợp đồng", spinner: false, opacity: 1 },
    { tone: "Secondary", state: "Disabled", fill: "color/input", fg: "color/muted-foreground", label: "Đặt xe hợp đồng", spinner: false, opacity: 1 },
    { tone: "Secondary", state: "Loading", fill: "color/secondary", fg: "color/secondary-foreground", label: "Đang xử lý...", spinner: true, opacity: 1 },
    { tone: "Ghost", state: "Default", fill: null, fg: "color/foreground-strong", label: "Không, cảm ơn", spinner: false, opacity: 1 },
    { tone: "Ghost", state: "Disabled", fill: null, fg: "color/muted-foreground", label: "Không, cảm ơn", spinner: false, opacity: 0.55 },
    { tone: "Ghost", state: "Loading", fill: null, fg: "color/muted-foreground", label: "Đang xử lý...", spinner: true, opacity: 1 },
  ];

  const tones = ["Primary", "Secondary", "Ghost"];
  const states = ["Default", "Disabled", "Loading"];
  const existingBtnByName = new Map(btnSet.children.map((v) => [v.name, v]));
  let btnAdded = 0;

  for (const sp of btnSpecs) {
    const vName = `Tone=${sp.tone}, State=${sp.state}`;
    let v = existingBtnByName.get(vName);
    if (!v) {
      v = figma.createComponent();
      v.name = vName;
      btnSet.appendChild(v);
      btnAdded++;
    } else {
      for (const ch of [...v.children]) ch.remove();
    }
    v.layoutMode = "HORIZONTAL";
    v.primaryAxisAlignItems = "CENTER";
    v.counterAxisAlignItems = "CENTER";
    v.primaryAxisSizingMode = "FIXED";
    v.counterAxisSizingMode = "FIXED";
    v.resize(343, 48);
    v.layoutSizingHorizontal = "FIXED";
    v.layoutSizingVertical = "FIXED";
    v.paddingLeft = 16;
    v.paddingRight = 16;
    v.paddingTop = 0;
    v.paddingBottom = 0;
    v.itemSpacing = 8;
    v.opacity = sp.opacity;
    v.fills = sp.fill ? [boundSolid(sp.fill)] : [];
    v.strokes = [];
    bindRadius(v, "radius/pill");

    if (sp.spinner) {
      const spin = figma.createEllipse();
      spin.name = "Spinner";
      spin.arcData = { startingAngle: -Math.PI / 2, endingAngle: Math.PI, innerRadius: 0.72 };
      spin.fills = [boundSolid(sp.fg)];
      spin.strokes = [];
      v.appendChild(spin);
      spin.resize(16, 16);
      spin.layoutSizingHorizontal = "FIXED";
      spin.layoutSizingVertical = "FIXED";
    }

    const txt = figma.createText();
    txt.name = "Label";
    await applyTextStyle(txt, "Body 16px/Semibold", sp.fg, sp.label);
    txt.textAutoResize = "WIDTH_AND_HEIGHT";
    v.appendChild(txt);
    existingBtnByName.set(vName, v);
  }

  // Grid all 9 button variants cleanly (3 cols State x 3 rows Tone)
  const bPad = 24;
  const bGapX = 20;
  const bGapY = 16;
  for (let r = 0; r < tones.length; r++) {
    for (let c = 0; c < states.length; c++) {
      const v = existingBtnByName.get(`Tone=${tones[r]}, State=${states[c]}`);
      if (!v) throw new Error(`Missing variant after loop: Tone=${tones[r]}, State=${states[c]}`);
      v.x = bPad + c * (343 + bGapX);
      v.y = bPad + r * (48 + bGapY);
    }
  }
  btnSet.resize(bPad * 2 + 343 * 3 + bGapX * 2, bPad * 2 + 48 * 3 + bGapY * 2);

  // ── 2. Enhance Brand 3.0 / Consent Checkbox (5 variants) ───────────────
  const chkSet = sec02.children.find((c) => c.type === "COMPONENT_SET" && c.name === "Brand 3.0 / Consent Checkbox");
  if (!chkSet || chkSet.type !== "COMPONENT_SET") throw new Error("Missing Brand 3.0 / Consent Checkbox");

  const chkSpecs = [
    { checked: "False", state: "Default", boxFill: "color/background", boxStroke: "color/secondary", fg: "color/foreground", showTick: false, err: null, col: 0, row: 0 },
    { checked: "True", state: "Default", boxFill: "color/secondary", boxStroke: "color/secondary", fg: "color/foreground", showTick: true, err: null, col: 1, row: 0 },
    { checked: "False", state: "Error", boxFill: "color/destructive-surface", boxStroke: "color/destructive", fg: "color/foreground", showTick: false, err: "Vui lòng đồng ý Chính sách bảo vệ DLCN để tiếp tục", col: 2, row: 0 },
    { checked: "False", state: "Disabled", boxFill: "color/input", boxStroke: "color/border", fg: "color/muted-foreground", showTick: false, err: null, col: 0, row: 1 },
    { checked: "True", state: "Disabled", boxFill: "color/border-strong", boxStroke: "color/border-strong", fg: "color/muted-foreground", showTick: true, err: null, col: 1, row: 1 },
  ];

  const existingChkByName = new Map(chkSet.children.map((v) => [v.name, v]));
  let chkAdded = 0;

  for (const sp of chkSpecs) {
    const vName = `Checked=${sp.checked}, State=${sp.state}`;
    let v = existingChkByName.get(vName);
    if (!v) {
      v = figma.createComponent();
      v.name = vName;
      chkSet.appendChild(v);
      chkAdded++;
    } else {
      for (const ch of [...v.children]) ch.remove();
    }

    v.layoutMode = "VERTICAL";
    v.primaryAxisAlignItems = "CENTER";
    v.counterAxisAlignItems = "MIN";
    v.primaryAxisSizingMode = "AUTO";
    v.counterAxisSizingMode = "FIXED";
    v.paddingLeft = 4;
    v.paddingRight = 4;
    v.paddingTop = 6;
    v.paddingBottom = 6;
    v.itemSpacing = 6;
    v.fills = [];
    v.strokes = [];
    v.resize(343, 44);
    v.minHeight = 44;
    v.layoutSizingHorizontal = "FIXED";
    v.layoutSizingVertical = "HUG";

    const row = figma.createFrame();
    row.name = "Checkbox Row";
    row.layoutMode = "HORIZONTAL";
    row.primaryAxisAlignItems = "MIN";
    row.counterAxisAlignItems = "CENTER";
    row.primaryAxisSizingMode = "FIXED";
    row.counterAxisSizingMode = "AUTO";
    row.itemSpacing = 12;
    row.fills = [];
    row.strokes = [];
    v.appendChild(row);
    row.resize(335, 32);
    row.layoutSizingHorizontal = "FILL";
    row.layoutSizingVertical = "HUG";

    const box = figma.createFrame();
    box.name = "Checkbox Box";
    box.layoutMode = "HORIZONTAL";
    box.primaryAxisAlignItems = "CENTER";
    box.counterAxisAlignItems = "CENTER";
    box.primaryAxisSizingMode = "FIXED";
    box.counterAxisSizingMode = "FIXED";
    box.fills = [boundSolid(sp.boxFill)];
    box.strokes = [boundSolid(sp.boxStroke)];
    box.strokeWeight = 1.5;
    bindRadius(box, "radius/sm");
    row.appendChild(box);
    box.resize(20, 20);
    box.layoutSizingHorizontal = "FIXED";
    box.layoutSizingVertical = "FIXED";

    if (sp.showTick) {
      const tick = figma.createVector();
      tick.name = "Checkmark";
      tick.vectorPaths = [{ windingRule: "NONE", data: "M 4 10 L 8 14 L 16 6" }];
      tick.strokes = [boundSolid("color/secondary-foreground")];
      tick.strokeWeight = 2;
      tick.strokeCap = "ROUND";
      tick.strokeJoin = "ROUND";
      tick.fills = [];
      box.appendChild(tick);
      tick.resize(12, 8);
    }

    const label = figma.createText();
    label.name = "Label";
    await applyTextStyle(label, "Body 14px/Regular", sp.fg, "Tôi đồng ý với Điều khoản dịch vụ & Chính sách bảo vệ DLCN");
    row.appendChild(label);
    label.layoutSizingHorizontal = "FILL";
    label.textAutoResize = "HEIGHT";

    if (sp.err) {
      const errTxt = figma.createText();
      errTxt.name = "Error Text";
      await applyTextStyle(errTxt, "Small text/Medium", "color/destructive", sp.err);
      v.appendChild(errTxt);
      errTxt.layoutSizingHorizontal = "FILL";
      errTxt.textAutoResize = "HEIGHT";
    }

    existingChkByName.set(vName, v);
  }

  // Also remove redundant opaque white fill on inner text-column frame inside Compliance/Sensitive Data Banner master (fix at master)
  const sensMaster = sec02.children.find((c) => c.type === "COMPONENT" && c.name === "Compliance/Sensitive Data Banner");
  if (sensMaster) {
    for (const ch of sensMaster.findAllWithCriteria({ types: ["FRAME"] })) {
      ch.fills = [];
    }
  }

  // Fit chkSet variants in 3x2 grid using live heights
  const row0H = Math.max(
    ...chkSpecs.filter((s) => s.row === 0).map((s) => Math.ceil(existingChkByName.get(`Checked=${s.checked}, State=${s.state}`).height))
  );
  const row1H = Math.max(
    ...chkSpecs.filter((s) => s.row === 1).map((s) => Math.ceil(existingChkByName.get(`Checked=${s.checked}, State=${s.state}`).height))
  );
  for (const sp of chkSpecs) {
    const v = existingChkByName.get(`Checked=${sp.checked}, State=${sp.state}`);
    v.x = bPad + sp.col * (343 + bGapX);
    v.y = bPad + (sp.row === 0 ? 0 : row0H + bGapY);
  }
  chkSet.resize(bPad * 2 + 343 * 3 + bGapX * 2, bPad * 2 + row0H + bGapY + row1H);

  // Position btnSet & chkSet cleanly inside sec02 without colliding with any existing sec02 item
  const darkLogoCard = sec02.children.find((c) => c.name.startsWith("Logo Dark Surface Preview"));
  const topAnchorY = darkLogoCard ? Math.round(darkLogoCard.y) : 340;
  const startX = darkLogoCard ? Math.round(darkLogoCard.x + darkLogoCard.width + 48) : 48;

  btnSet.x = startX;
  btnSet.y = topAnchorY;
  chkSet.x = startX;
  chkSet.y = Math.round(btnSet.y + btnSet.height + 32);

  // Ensure sec02 wraps tightly
  let maxR = 2200;
  let maxB = 400;
  for (const ch of sec02.children) {
    const r = Math.round(ch.x + ch.width + 48);
    const b = Math.round(ch.y + ch.height + 48);
    if (r > maxR) maxR = r;
    if (b > maxB) maxB = b;
  }
  sec02.resizeWithoutConstraints(maxR, maxB);

  // Re-stack sections 00..05 vertically with 80px gap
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
    btnSet: { id: btnSet.id, name: btnSet.name, variants: btnSet.children.length, added: btnAdded, w: Math.round(btnSet.width), h: Math.round(btnSet.height) },
    chkSet: { id: chkSet.id, name: chkSet.name, variants: chkSet.children.length, added: chkAdded, w: Math.round(chkSet.width), h: Math.round(chkSet.height) },
    layout,
  };
})()