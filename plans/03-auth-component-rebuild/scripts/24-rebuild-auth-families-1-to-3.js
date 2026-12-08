(async () => {
  if (figma.root.name !== "GOCheap - Audit by JANG") throw new Error("Wrong file: " + figma.root.name);

  const designPage = figma.root.children.find((p) => p.name === "Design");
  const dsPage = figma.root.children.find((p) => p.name === "Design System");
  if (!designPage || !dsPage) throw new Error("Missing Design or Design System page");
  await designPage.loadAsync();
  await dsPage.loadAsync();
  await figma.setCurrentPageAsync(designPage);

  for (const st of ["Light", "Regular", "Medium", "SemiBold", "Bold"]) {
    await figma.loadFontAsync({ family: "Be Vietnam Pro", style: st });
  }

  const cols = await figma.variables.getLocalVariableCollectionsAsync();
  const vars = await figma.variables.getLocalVariablesAsync();
  const primCol = cols.find((c) => c.name === "Primitives");
  const semCol = cols.find((c) => c.name === "Semantic");
  const primByName = new Map(vars.filter((v) => v.variableCollectionId === primCol.id).map((v) => [v.name, v]));
  const semByName = new Map(vars.filter((v) => v.variableCollectionId === semCol.id).map((v) => [v.name, v]));
  const varById = new Map(vars.map((v) => [v.id, v]));
  const textStyleByName = new Map((await figma.getLocalTextStylesAsync()).map((s) => [s.name, s]));

  function resolveColor(v) {
    const colMode = v.variableCollectionId === semCol.id ? semCol.modes[0].modeId : primCol.modes[0].modeId;
    let val = v.valuesByMode[colMode];
    let hops = 0;
    while (val && val.type === "VARIABLE_ALIAS" && hops < 5) {
      const target = varById.get(val.id);
      if (!target) break;
      const tm = target.variableCollectionId === semCol.id ? semCol.modes[0].modeId : primCol.modes[0].modeId;
      val = target.valuesByMode[tm];
      hops++;
    }
    return val;
  }

  function boundSolid(varName, opacity = 1) {
    const v = semByName.get(varName) || primByName.get(varName);
    if (!v) throw new Error("Missing variable: " + varName);
    const rgba = resolveColor(v);
    const paint = { type: "SOLID", color: { r: rgba.r, g: rgba.g, b: rgba.b }, opacity };
    return figma.variables.setBoundVariableForPaint(paint, "color", v);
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

  async function addText(parent, styleName, varColorName, chars, opts = {}) {
    const ts = textStyleByName.get(styleName);
    if (!ts) throw new Error("Missing text style: " + styleName);
    const t = figma.createText();
    await t.setTextStyleIdAsync(ts.id);
    t.characters = chars;
    t.fills = [boundSolid(varColorName)];
    if (opts.align) t.textAlignHorizontal = opts.align;
    parent.appendChild(t);
    if (opts.fillWidth) {
      t.layoutSizingHorizontal = "FILL";
      t.textAutoResize = "HEIGHT";
    } else {
      t.textAutoResize = "WIDTH_AND_HEIGHT";
    }
    return t;
  }

  function findMaster(name) {
    const n = dsPage.findOne((m) => (m.type === "COMPONENT_SET" || m.type === "COMPONENT") && m.name === name && !(m.type === "COMPONENT" && m.parent?.type === "COMPONENT_SET"));
    if (!n) throw new Error("Missing DS master: " + name);
    return n;
  }

  function getVariant(setName, variantName) {
    const set = findMaster(setName);
    if (set.type !== "COMPONENT_SET") throw new Error(setName + " is not COMPONENT_SET");
    const v = set.children.find((c) => c.name === variantName);
    if (!v) throw new Error(`Missing variant '${variantName}' on '${setName}'`);
    return v;
  }

  const masters = {
    statusBar: findMaster("System/StatusBar iOS"),
    homeInd: findMaster("System / Home Indicator iOS"),
    sensitiveBanner: findMaster("Compliance/Sensitive Data Banner"),
    legalStrip: findMaster("Compliance/Legal Entity Strip"),
    benefitRow: findMaster("Auth / Benefit Row"),
    icons: findMaster("Icons"),
  };

  function iconVariant(val) {
    return getVariant("Icons", `Property 1=${val}`);
  }

  function instBtn(tone, state, label) {
    const inst = getVariant("Brand 3.0 / Button", `Tone=${tone}, State=${state}`).createInstance();
    const t = inst.findOne((n) => n.type === "TEXT");
    if (t) t.characters = label;
    return inst;
  }

  function instConsent(checked, state, label, errText) {
    const inst = getVariant("Brand 3.0 / Consent Checkbox", `Checked=${checked}, State=${state}`).createInstance();
    const lbl = inst.findOne((n) => n.type === "TEXT" && (n.name === "Label" || n.characters.includes("đồng ý")));
    if (lbl && label) lbl.characters = label;
    if (errText) {
      const err = inst.findOne((n) => n.type === "TEXT" && n.name === "Error Text");
      if (err) err.characters = errText;
    }
    return inst;
  }

  function instField(kind, state, label, value, errText) {
    const inst = getVariant("Brand 3.0 / Text Field", `Kind=${kind}, State=${state}`).createInstance();
    const lNode = inst.findOne((n) => n.type === "TEXT" && n.name === "Label");
    const vNode = inst.findOne((n) => n.type === "TEXT" && n.name === "Value");
    const eNode = inst.findOne((n) => n.type === "TEXT" && n.name === "Error Text");
    if (lNode && label !== undefined) lNode.characters = label;
    if (vNode && value !== undefined) vNode.characters = value;
    if (eNode && errText !== undefined) eNode.characters = errText;
    return inst;
  }

  function makeVFrame(name, w, h, pad = [0, 0, 0, 0], gap = 0, opts = {}) {
    const f = figma.createFrame();
    f.name = name;
    f.layoutMode = "VERTICAL";
    f.primaryAxisAlignItems = opts.mainAlign || "MIN";
    f.counterAxisAlignItems = opts.crossAlign || "MIN";
    f.primaryAxisSizingMode = h === "HUG" ? "AUTO" : "FIXED";
    f.counterAxisSizingMode = "FIXED";
    f.paddingTop = pad[0];
    f.paddingRight = pad[1];
    f.paddingBottom = pad[2];
    f.paddingLeft = pad[3];
    f.itemSpacing = gap;
    f.fills = opts.fill ? [boundSolid(opts.fill)] : [];
    f.clipsContent = !!opts.clip;
    f.resize(w, h === "HUG" ? 100 : h);
    f.layoutSizingHorizontal = "FIXED";
    f.layoutSizingVertical = h === "HUG" ? "HUG" : "FIXED";
    return f;
  }

  function appendFill(parent, child, w, h) {
    parent.appendChild(child);
    if (h === "HUG") {
      child.resize(w, Math.max(40, Math.round(child.height)));
      child.layoutSizingHorizontal = "FILL";
      child.layoutSizingVertical = "HUG";
    } else {
      child.resize(w, h);
      child.layoutSizingHorizontal = "FILL";
      child.layoutSizingVertical = "FIXED";
    }
  }

  function makeScreen(name) {
    const s = makeVFrame(name, 375, 812, [0, 0, 0, 0], 0, { fill: "color/background", clip: true });
    s.setSharedPluginData("gocheapAuthRebuild", "v1", "1");
    const sb = masters.statusBar.createInstance();
    appendFill(s, sb, 375, 44);
    return s;
  }

  async function addFamilyHeader(sec, x, y, width, title, logicBullets) {
    const card = figma.createFrame();
    card.name = `Header · ${title}`;
    card.setSharedPluginData("gocheapAuthRebuild", "v1", "1");
    sec.appendChild(card);
    card.layoutMode = "VERTICAL";
    card.primaryAxisAlignItems = "MIN";
    card.counterAxisAlignItems = "MIN";
    card.primaryAxisSizingMode = "AUTO";
    card.counterAxisSizingMode = "FIXED";
    card.paddingTop = 16;
    card.paddingRight = 20;
    card.paddingBottom = 16;
    card.paddingLeft = 20;
    card.itemSpacing = 6;
    card.fills = [boundSolid("color/card")];
    card.strokes = [boundSolid("color/border")];
    card.strokeWeight = 1;
    bindRadius(card, "radius/lg");
    card.resize(width, 140);
    card.layoutSizingHorizontal = "FIXED";
    card.layoutSizingVertical = "HUG";
    await addText(card, "Headline1/Bold", "color/secondary", title, { fillWidth: true });
    await addText(card, "Body 14px/Regular", "color/foreground", logicBullets.join("\n"), { fillWidth: true });
    card.x = x;
    card.y = y;
    return card;
  }

  // Locate anchored Đăng nhập section (2:18593 — NEVER move sec.x or sec.y!)
  const sec = designPage.children.find((c) => c.type === "SECTION" && c.name === "Đăng nhập") || (await figma.getNodeByIdAsync("2:18593"));
  if (!sec || sec.type !== "SECTION") throw new Error("Missing section Đăng nhập");

  // Clear old 7 legacy frames (safely archived in step 1!) or previous runs
  for (const ch of [...sec.children]) {
    ch.remove();
  }

  sec.resizeWithoutConstraints(9300, 1450);

  // Top section banner (y = 48)
  const secBanner = figma.createFrame();
  secBanner.name = "Section Header · Đăng nhập Component-Driven";
  secBanner.setSharedPluginData("gocheapAuthRebuild", "v1", "1");
  sec.appendChild(secBanner);
  secBanner.layoutMode = "VERTICAL";
  secBanner.primaryAxisAlignItems = "MIN";
  secBanner.counterAxisAlignItems = "MIN";
  secBanner.primaryAxisSizingMode = "AUTO";
  secBanner.counterAxisSizingMode = "FIXED";
  secBanner.paddingTop = 20;
  secBanner.paddingRight = 28;
  secBanner.paddingBottom = 20;
  secBanner.paddingLeft = 28;
  secBanner.itemSpacing = 6;
  secBanner.fills = [boundSolid("color/secondary")];
  bindRadius(secBanner, "radius/lg");
  secBanner.resize(3200, 108);
  secBanner.layoutSizingHorizontal = "FIXED";
  secBanner.layoutSizingVertical = "HUG";
  await addText(secBanner, "Headline/Bold", "color/secondary-foreground", "ĐĂNG NHẬP & ONBOARDING · COMPONENT-DRIVEN (20 MÀN HÌNH + EDGE CASES)", { fillWidth: true });
  await addText(secBanner, "Body 14px/Regular", "color/surface-indigo-tint", "100% Local DS Instances (Brand 3.0 & Auth Kit) · 0 Remote Instances · Brand Book 3.0 (Be Vietnam Pro, AAA CTA) + BCT (TMĐT 122/2025) & BCA (BVDLCN 91/2025)", { fillWidth: true });
  secBanner.x = 120;
  secBanner.y = 40;

  const SCREEN_Y = 400;
  const HDR_Y = 196;
  const STEP_X = 375 + 48; // 423px per screen column
  const FAM_GAP = 180;
  let famX = 120;
  const built = [];

  // ═══════════════════════════════════════════════════════════════════════
  // FAMILY 01 · Quyền Vị trí (2 screens)
  // ═══════════════════════════════════════════════════════════════════════
  await addFamilyHeader(sec, famX, HDR_Y, 375 * 2 + 48, "01 · Quyền Vị trí (2 màn hình)", [
    "LOGIC · Hỏi quyền vị trí kèm Compliance/Sensitive Data Banner (xóa GPS thô sau 90 ngày theo Luật BVDLCN 91/2025).",
    "01.1 Default dùng Brand 3.0 / Button [Primary] + [Ghost]. 01.2 Edge Case (Denied): wrapper overlay + Modal Dialog [Warning] cho phép Mở Cài đặt hoặc Nhập tay.",
  ]);

  // 01.1 Quyền vị trí · Default
  const s01_1 = makeScreen("01.1 Quyền vị trí · Default");
  sec.appendChild(s01_1);
  s01_1.x = famX;
  s01_1.y = SCREEN_Y;

  const il01 = getVariant("Auth / Illustration", "Topic=Location").createInstance();
  appendFill(s01_1, il01, 375, 232);

  const body01 = makeVFrame("Body", 375, 100, [16, 16, 8, 16], 10);
  s01_1.appendChild(body01);
  body01.layoutSizingHorizontal = "FILL";
  body01.layoutSizingVertical = "FILL";

  await addText(body01, "Headline/Bold", "color/foreground-strong", "Cho phép GOCheap truy cập vị trí của bạn", { fillWidth: true });

  const br01a = masters.benefitRow.createInstance();
  appendFill(body01, br01a, 343, "HUG");
  const br01aTxt = br01a.findOne((n) => n.type === "TEXT");
  if (br01aTxt) br01aTxt.characters = "Cập nhật vị trí đón và hành trình Lái xe hộ chính xác, nhanh chóng";

  const br01b = masters.benefitRow.createInstance();
  appendFill(body01, br01b, 343, "HUG");
  const br01bIc = br01b.findOne((n) => n.type === "INSTANCE" && n.name === "Benefit Icon");
  if (br01bIc) br01bIc.swapComponent(iconVariant("Discount"));
  const br01bTxt = br01b.findOne((n) => n.type === "TEXT");
  if (br01bTxt) br01bTxt.characters = "Nhận ưu đãi Lái xe hộ, Xe sân bay, Xe hợp đồng theo khu vực của bạn";

  const sens01 = masters.sensitiveBanner.createInstance();
  appendFill(body01, sens01, 343, 77);

  const act01 = makeVFrame("Bottom Actions", 375, "HUG", [8, 16, 8, 16], 8);
  appendFill(s01_1, act01, 375, "HUG");
  appendFill(act01, instBtn("Primary", "Default", "Chắc chắn rồi"), 343, 48);
  appendFill(act01, instBtn("Ghost", "Default", "Không, cảm ơn"), 343, 48);

  const hi01 = masters.homeInd.createInstance();
  appendFill(s01_1, hi01, 375, 21);
  built.push({ id: s01_1.id, name: s01_1.name, x: Math.round(s01_1.x) });

  // 01.2 Quyền vị trí · Denied (Edge Case — Wrapper frame + Scrim + Auth / Modal Dialog [Warning])
  const s01_2 = figma.createFrame();
  s01_2.name = "01.2 Quyền vị trí · Denied (Edge Case)";
  s01_2.setSharedPluginData("gocheapAuthRebuild", "v1", "1");
  sec.appendChild(s01_2);
  s01_2.layoutMode = "NONE";
  s01_2.clipsContent = true;
  s01_2.fills = [boundSolid("color/background")];
  s01_2.resize(375, 812);
  s01_2.x = famX + STEP_X;
  s01_2.y = SCREEN_Y;

  const bg01 = s01_1.clone();
  bg01.name = "Background Screen";
  s01_2.appendChild(bg01);
  bg01.x = 0;
  bg01.y = 0;

  const scrim01 = figma.createRectangle();
  scrim01.name = "Scrim";
  scrim01.fills = [boundSolid("color/foreground-strong")];
  scrim01.opacity = 0.48;
  s01_2.appendChild(scrim01);
  scrim01.resize(375, 812);
  scrim01.x = 0;
  scrim01.y = 0;

  const mod01 = getVariant("Auth / Modal Dialog", "Tone=Warning").createInstance();
  s01_2.appendChild(mod01);
  mod01.resize(311, Math.round(mod01.height));
  mod01.x = 32;
  mod01.y = Math.round((812 - mod01.height) / 2);
  built.push({ id: s01_2.id, name: s01_2.name, x: Math.round(s01_2.x) });

  famX = famX + 375 * 2 + 48 + FAM_GAP;

  // ═══════════════════════════════════════════════════════════════════════
  // FAMILY 02 · Quyền Thông báo (2 screens)
  // ═══════════════════════════════════════════════════════════════════════
  await addFamilyHeader(sec, famX, HDR_Y, 375 * 2 + 48, "02 · Quyền Thông báo (2 màn hình)", [
    "LOGIC · Cho phép người dùng bật thông báo để theo dõi trạng thái tài xế & khuyến mãi; từ chối không chặn đăng nhập.",
    "02.1 Default (Primary + Ghost). 02.2 Denied Notice (Edge Case): Feedback Banner [Info] hướng dẫn bật lại trong Cài đặt + Tiếp tục.",
  ]);

  // 02.1 Quyền thông báo · Default
  const s02_1 = makeScreen("02.1 Quyền thông báo · Default");
  sec.appendChild(s02_1);
  s02_1.x = famX;
  s02_1.y = SCREEN_Y;

  appendFill(s02_1, getVariant("Auth / Illustration", "Topic=Notification").createInstance(), 375, 232);
  const body02_1 = makeVFrame("Body", 375, 100, [16, 16, 8, 16], 12);
  s02_1.appendChild(body02_1);
  body02_1.layoutSizingHorizontal = "FILL";
  body02_1.layoutSizingVertical = "FILL";

  await addText(body02_1, "Headline/Bold", "color/foreground-strong", "Cho phép GOCheap gửi thông báo đến bạn", { fillWidth: true });

  const br02a = masters.benefitRow.createInstance();
  appendFill(body02_1, br02a, 343, "HUG");
  const br02aIc = br02a.findOne((n) => n.type === "INSTANCE" && n.name === "Benefit Icon");
  if (br02aIc) br02aIc.swapComponent(iconVariant("Noti"));
  const br02aTxt = br02a.findOne((n) => n.type === "TEXT");
  if (br02aTxt) br02aTxt.characters = "Nhận báo ngay khi tài xế nhận chuyến hoặc đang đến điểm đón";

  const br02b = masters.benefitRow.createInstance();
  appendFill(body02_1, br02b, 343, "HUG");
  const br02bIc = br02b.findOne((n) => n.type === "INSTANCE" && n.name === "Benefit Icon");
  if (br02bIc) br02bIc.swapComponent(iconVariant("Discount"));
  const br02bTxt = br02b.findOne((n) => n.type === "TEXT");
  if (br02bTxt) br02bTxt.characters = "Cập nhật ưu đãi Lái xe hộ và gói Hội viên phù hợp với bạn";

  const act02_1 = makeVFrame("Bottom Actions", 375, "HUG", [8, 16, 8, 16], 8);
  appendFill(s02_1, act02_1, 375, "HUG");
  appendFill(act02_1, instBtn("Primary", "Default", "Chắc chắn rồi"), 343, 48);
  appendFill(act02_1, instBtn("Ghost", "Default", "Không, cảm ơn"), 343, 48);
  appendFill(s02_1, masters.homeInd.createInstance(), 375, 21);
  built.push({ id: s02_1.id, name: s02_1.name, x: Math.round(s02_1.x) });

  // 02.2 Quyền thông báo · Denied Notice (Edge Case)
  const s02_2 = makeScreen("02.2 Quyền thông báo · Denied Notice (Edge Case)");
  sec.appendChild(s02_2);
  s02_2.x = famX + STEP_X;
  s02_2.y = SCREEN_Y;

  appendFill(s02_2, getVariant("Auth / Illustration", "Topic=Notification").createInstance(), 375, 232);
  const body02_2 = makeVFrame("Body", 375, 100, [16, 16, 8, 16], 12);
  s02_2.appendChild(body02_2);
  body02_2.layoutSizingHorizontal = "FILL";
  body02_2.layoutSizingVertical = "FILL";

  await addText(body02_2, "Headline/Bold", "color/foreground-strong", "Bạn vẫn có thể đặt chuyến bình thường", { fillWidth: true });

  const fb02 = getVariant("Auth / Feedback Banner", "Tone=Info").createInstance();
  appendFill(body02_2, fb02, 343, "HUG");

  const act02_2 = makeVFrame("Bottom Actions", 375, "HUG", [8, 16, 8, 16], 8);
  appendFill(s02_2, act02_2, 375, "HUG");
  appendFill(act02_2, instBtn("Primary", "Default", "Tiếp tục đăng nhập"), 343, 48);
  appendFill(act02_2, instBtn("Ghost", "Default", "Bật lại trong Cài đặt"), 343, 48);
  appendFill(s02_2, masters.homeInd.createInstance(), 375, 21);
  built.push({ id: s02_2.id, name: s02_2.name, x: Math.round(s02_2.x) });

  famX = famX + 375 * 2 + 48 + FAM_GAP;

  // ═══════════════════════════════════════════════════════════════════════
  // FAMILY 03 · Đăng nhập / Số điện thoại (6 screens)
  // ═══════════════════════════════════════════════════════════════════════
  await addFamilyHeader(sec, famX, HDR_Y, 375 * 6 + 48 * 5, "03 · Đăng nhập / Số điện thoại (6 màn hình · Happy + BCA + System Edge Cases)", [
    "LOGIC · Bắt buộc dùng Brand 3.0 / Consent Checkbox mặc định Checked=False (Luật BVDLCN 91/2025), dải pháp nhân Compliance/Legal Entity Strip & AAA CTA.",
    "03.1 Empty (Checked=False + CTA Disabled) -> 03.2 Typing (Focused + Keyboard) -> 03.3 Invalid Phone (Error) -> 03.4 Unchecked Consent (Error) -> 03.5 Sending OTP (Loading) -> 03.6 Rate Limit/Network Error (Retry + Hotline 024 7300 0636).",
  ]);

  function addLoginTopBar(screen) {
    const bar = figma.createFrame();
    bar.name = "Top Utility Bar";
    bar.layoutMode = "HORIZONTAL";
    bar.primaryAxisAlignItems = "MAX";
    bar.counterAxisAlignItems = "CENTER";
    bar.primaryAxisSizingMode = "FIXED";
    bar.counterAxisSizingMode = "FIXED";
    bar.paddingTop = 6;
    bar.paddingRight = 16;
    bar.paddingBottom = 6;
    bar.paddingLeft = 16;
    bar.fills = [];
    appendFill(screen, bar, 375, 44);
    const lang = getVariant("Auth / Language Switcher", "Locale=VN").createInstance();
    bar.appendChild(lang);
    return bar;
  }

  const loginSpecs = [
    {
      name: "03.1 Đăng nhập · Empty (Default)",
      idx: 0,
      selectState: "Filled",
      inputState: "Default",
      inputVal: "Nhập số điện thoại (vd: 0987 654 321)",
      inputErr: null,
      consentChecked: "False",
      consentState: "Default",
      consentErr: null,
      bannerTone: null,
      btn1: ["Primary", "Disabled", "Đăng nhập"],
      btn2: null,
      legal: true,
      keyboard: null,
    },
    {
      name: "03.2 Đăng nhập · Typing + Consent Checked",
      idx: 1,
      selectState: "Filled",
      inputState: "Focused",
      inputVal: "987 654 321",
      inputErr: null,
      consentChecked: "True",
      consentState: "Default",
      consentErr: null,
      bannerTone: null,
      btn1: ["Primary", "Default", "Đăng nhập"],
      btn2: null,
      legal: false,
      keyboard: "None",
    },
    {
      name: "03.3 Đăng nhập · Invalid Phone (Edge Case)",
      idx: 2,
      selectState: "Filled",
      inputState: "Error",
      inputVal: "091 234",
      inputErr: "Số điện thoại Việt Nam cần đủ 9–10 chữ số (vd: 09xx xxx 141)",
      consentChecked: "True",
      consentState: "Default",
      consentErr: null,
      bannerTone: null,
      btn1: ["Primary", "Disabled", "Đăng nhập"],
      btn2: null,
      legal: true,
      keyboard: null,
    },
    {
      name: "03.4 Đăng nhập · Unchecked Consent Attempt (BCA Edge Case)",
      idx: 3,
      selectState: "Filled",
      inputState: "Filled",
      inputVal: "987 654 321",
      inputErr: null,
      consentChecked: "False",
      consentState: "Error",
      consentErr: "Vui lòng đồng ý Chính sách bảo vệ DLCN để tiếp tục",
      bannerTone: null,
      btn1: ["Primary", "Disabled", "Đăng nhập"],
      btn2: null,
      legal: true,
      keyboard: null,
    },
    {
      name: "03.5 Đăng nhập · Sending OTP Loading (Async Edge Case)",
      idx: 4,
      selectState: "Disabled",
      inputState: "Disabled",
      inputVal: "987 654 321",
      inputErr: null,
      consentChecked: "True",
      consentState: "Disabled",
      consentErr: null,
      bannerTone: null,
      btn1: ["Primary", "Loading", "Đang gửi mã OTP..."],
      btn2: null,
      legal: true,
      keyboard: null,
    },
    {
      name: "03.6 Đăng nhập · Rate-Limit / Network Error (Edge Case)",
      idx: 5,
      selectState: "Filled",
      inputState: "Filled",
      inputVal: "987 654 321",
      inputErr: null,
      consentChecked: "True",
      consentState: "Default",
      consentErr: null,
      bannerTone: "Error",
      btn1: ["Primary", "Default", "Thử lại"],
      btn2: ["Secondary", "Default", "Gọi hỗ trợ 024 7300 0636"],
      legal: false,
      keyboard: null,
    },
  ];

  for (const sp of loginSpecs) {
    const scr = makeScreen(sp.name);
    sec.appendChild(scr);
    scr.x = famX + sp.idx * STEP_X;
    scr.y = SCREEN_Y;

    addLoginTopBar(scr);

    const body = makeVFrame("Body", 375, 100, [8, 16, 8, 16], 10);
    scr.appendChild(body);
    body.layoutSizingHorizontal = "FILL";
    body.layoutSizingVertical = "FILL";

    const titleGrp = makeVFrame("Heading Group", 343, "HUG", [0, 0, 2, 0], 4);
    appendFill(body, titleGrp, 343, "HUG");
    await addText(titleGrp, "Headline/Bold", "color/foreground-strong", "Đăng nhập", { fillWidth: true });
    await addText(titleGrp, "Body 14px/Regular", "color/muted-foreground", "Đặt Lái xe hộ, Xe sân bay, Xe hợp đồng (Đặt trước 30–60 phút)", { fillWidth: true });

    if (sp.bannerTone) {
      appendFill(body, getVariant("Auth / Feedback Banner", `Tone=${sp.bannerTone}`).createInstance(), 343, "HUG");
    }

    appendFill(body, instField("Select", sp.selectState, "Quốc gia / Khu vực", "Việt Nam (+84)"), 343, "HUG");
    appendFill(body, instField("Input", sp.inputState, "Số điện thoại", sp.inputVal, sp.inputErr), 343, "HUG");
    appendFill(body, instConsent(sp.consentChecked, sp.consentState, undefined, sp.consentErr), 343, "HUG");
    appendFill(body, instBtn(sp.btn1[0], sp.btn1[1], sp.btn1[2]), 343, 48);
    if (sp.btn2) {
      appendFill(body, instBtn(sp.btn2[0], sp.btn2[1], sp.btn2[2]), 343, 48);
    }

    if (sp.legal) {
      const foot = makeVFrame("Legal Footer", 375, "HUG", [4, 16, 8, 16], 0);
      appendFill(scr, foot, 375, "HUG");
      appendFill(foot, masters.legalStrip.createInstance(), 343, 76);
    }

    if (sp.keyboard) {
      const kb = getVariant("System / iOS Numeric Keyboard", `Autofill=${sp.keyboard}`).createInstance();
      appendFill(scr, kb, 375, sp.keyboard === "Code" ? 304 : 260);
    } else {
      appendFill(scr, masters.homeInd.createInstance(), 375, 21);
    }

    built.push({ id: scr.id, name: scr.name, x: Math.round(scr.x) });
  }

  return {
    sectionId: sec.id,
    builtCount: built.length,
    built,
    nextFamX: famX + 375 * 6 + 48 * 5 + FAM_GAP,
  };
})()