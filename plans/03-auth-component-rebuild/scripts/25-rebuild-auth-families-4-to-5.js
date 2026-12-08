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
    const v = set.children.find((c) => c.name === variantName);
    if (!v) throw new Error(`Missing variant '${variantName}' on '${setName}'`);
    return v;
  }

  const masters = {
    statusBar: findMaster("System/StatusBar iOS"),
    homeInd: findMaster("System / Home Indicator iOS"),
    backBar: findMaster("Auth / Back Bar"),
  };

  function instBtn(tone, state, label) {
    const inst = getVariant("Brand 3.0 / Button", `Tone=${tone}, State=${state}`).createInstance();
    const t = inst.findOne((n) => n.type === "TEXT");
    if (t) t.characters = label;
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
      child.resize(w, Math.max(36, Math.round(child.height)));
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
    appendFill(s, masters.statusBar.createInstance(), 375, 44);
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

  const sec = designPage.children.find((c) => c.type === "SECTION" && c.name === "Đăng nhập") || (await figma.getNodeByIdAsync("2:18593"));
  if (!sec || sec.type !== "SECTION") throw new Error("Missing section Đăng nhập");

  // Idempotent cleanup ONLY of Family 04 & Family 05 items
  for (const ch of [...sec.children]) {
    if (/^(04\.|05\.|Header · 04|Header · 05)/.test(ch.name)) ch.remove();
  }

  let fam3MaxX = 0;
  for (const ch of sec.children) {
    if (/^(01\.|02\.|03\.|Header · 0[123])/.test(ch.name)) {
      const r = Math.round(ch.x + ch.width);
      if (r > fam3MaxX) fam3MaxX = r;
    }
  }
  if (fam3MaxX === 0) throw new Error("Run 24-rebuild-auth-families-1-to-3.js first");

  const SCREEN_Y = 400;
  const HDR_Y = 196;
  const STEP_X = 375 + 48;
  const FAM_GAP = 180;
  let famX = fam3MaxX + FAM_GAP;
  const built = [];

  sec.resizeWithoutConstraints(10000, 1500);

  // ═══════════════════════════════════════════════════════════════════════
  // FAMILY 04 · Xác thực OTP (6 screens)
  // ═══════════════════════════════════════════════════════════════════════
  await addFamilyHeader(sec, famX, HDR_Y, 375 * 6 + 48 * 5, "04 · Xác thực OTP (6 màn hình · AutoFill + Timeout + Security Edge Cases)", [
    "LOGIC · Hiển thị số điện thoại che giữa 09xx xxx 141 theo BCA PDPL; Auth / OTP Input Group dùng 6 Auth / OTP Digit Box instances.",
    "04.1 Typing -> 04.2 SMS AutoFill ('989898') -> 04.3 Verifying (Loading) -> 04.4 Wrong Code (Error + còn 2 lần thử) -> 04.5 Expired (Resend + Đổi SĐT) -> 04.6 Locked Out 5x (Modal [Destructive] + Hotline).",
  ]);

  const otpSpecs = [
    {
      name: "04.1 Nhập mã OTP · Typing & Countdown",
      otpState: "Typing",
      cta: null,
      cta2: null,
      keyboard: "None",
    },
    {
      name: "04.2 Nhập mã OTP · SMS AutoFill",
      otpState: "Typing",
      cta: null,
      cta2: null,
      keyboard: "Code",
    },
    {
      name: "04.3 Nhập mã OTP · Verifying Loading (Async Edge Case)",
      otpState: "Verifying",
      cta: ["Primary", "Loading", "Đang xác thực..."],
      cta2: null,
      keyboard: null,
    },
    {
      name: "04.4 Nhập mã OTP · Wrong Code (Validation Edge Case)",
      otpState: "Error",
      cta: ["Primary", "Default", "Xác nhận lại"],
      cta2: null,
      keyboard: "None",
    },
    {
      name: "04.5 Nhập mã OTP · Expired / Resend (Timeout Edge Case)",
      otpState: "Expired",
      cta: ["Primary", "Default", "Gửi lại mã OTP"],
      cta2: ["Ghost", "Default", "Đổi số điện thoại"],
      keyboard: null,
    },
  ];

  let s04_4 = null;
  for (let i = 0; i < otpSpecs.length; i++) {
    const sp = otpSpecs[i];
    const scr = makeScreen(sp.name);
    sec.appendChild(scr);
    scr.x = famX + i * STEP_X;
    scr.y = SCREEN_Y;

    appendFill(scr, masters.backBar.createInstance(), 375, 52);

    const body = makeVFrame("Body", 375, 100, [16, 16, 8, 16], 16);
    scr.appendChild(body);
    body.layoutSizingHorizontal = "FILL";
    body.layoutSizingVertical = "FILL";

    const headGrp = makeVFrame("Heading Group", 343, "HUG", [0, 0, 0, 0], 6);
    appendFill(body, headGrp, 343, "HUG");
    await addText(headGrp, "Headline/Bold", "color/foreground-strong", "Nhập mã OTP", { fillWidth: true });
    await addText(headGrp, "Body 14px/Regular", "color/muted-foreground", "Nhập mã 6 số đã gửi qua SMS đến số điện thoại 09xx xxx 141", { fillWidth: true });

    const otpGrp = getVariant("Auth / OTP Input Group", `State=${sp.otpState}`).createInstance();
    appendFill(body, otpGrp, 343, "HUG");

    if (sp.cta) {
      appendFill(body, instBtn(sp.cta[0], sp.cta[1], sp.cta[2]), 343, 48);
    }
    if (sp.cta2) {
      appendFill(body, instBtn(sp.cta2[0], sp.cta2[1], sp.cta2[2]), 343, 48);
    }

    if (sp.keyboard) {
      const kb = getVariant("System / iOS Numeric Keyboard", `Autofill=${sp.keyboard}`).createInstance();
      appendFill(scr, kb, 375, sp.keyboard === "Code" ? 304 : 260);
    } else {
      appendFill(scr, masters.homeInd.createInstance(), 375, 21);
    }

    if (sp.otpState === "Error") s04_4 = scr;
    built.push({ id: scr.id, name: scr.name, x: Math.round(scr.x) });
  }

  // 04.6 Nhập mã OTP · Locked Out 5x (Security Edge Case — Wrapper + Scrim + Auth / Modal Dialog [Destructive])
  const s04_6 = figma.createFrame();
  s04_6.name = "04.6 Nhập mã OTP · Locked Out 5x (Security Edge Case)";
  s04_6.setSharedPluginData("gocheapAuthRebuild", "v1", "1");
  sec.appendChild(s04_6);
  s04_6.layoutMode = "NONE";
  s04_6.clipsContent = true;
  s04_6.fills = [boundSolid("color/background")];
  s04_6.resize(375, 812);
  s04_6.x = famX + 5 * STEP_X;
  s04_6.y = SCREEN_Y;

  const bg04 = s04_4.clone();
  bg04.name = "Background Screen";
  s04_6.appendChild(bg04);
  bg04.x = 0;
  bg04.y = 0;

  const scrim04 = figma.createRectangle();
  scrim04.name = "Scrim";
  scrim04.fills = [boundSolid("color/foreground-strong")];
  scrim04.opacity = 0.48;
  s04_6.appendChild(scrim04);
  scrim04.resize(375, 812);
  scrim04.x = 0;
  scrim04.y = 0;

  const mod04 = getVariant("Auth / Modal Dialog", "Tone=Destructive").createInstance();
  s04_6.appendChild(mod04);
  mod04.resize(311, Math.round(mod04.height));
  mod04.x = 32;
  mod04.y = Math.round((812 - mod04.height) / 2);
  built.push({ id: s04_6.id, name: s04_6.name, x: Math.round(s04_6.x) });

  famX = famX + 375 * 6 + 48 * 5 + FAM_GAP;

  // ═══════════════════════════════════════════════════════════════════════
  // FAMILY 05 · Hoàn tất hồ sơ / Welcome (4 screens)
  // ═══════════════════════════════════════════════════════════════════════
  await addFamilyHeader(sec, famX, HDR_Y, 375 * 4 + 48 * 3, "05 · Hoàn tất hồ sơ / Welcome (4 màn hình · Empty + Validation + Long Text Overflow)", [
    "LOGIC · Auth / Gender Option sửa lỗi icon lặp bằng cặp Icons[Male] + Icons[Female] tách biệt.",
    "05.1 Empty (CTA Disabled) -> 05.2 Filled (Happy Path) -> 05.3 Validation Errors (Tên/Email/Giới tính) -> 05.4 Long Name Overflow + Saving (Loading + Banner BCA).",
  ]);

  const welcomeSpecs = [
    {
      name: "05.1 Hoàn tất hồ sơ · Empty (Default)",
      nameState: "Default",
      nameVal: "Nhập họ tên của bạn",
      nameErr: null,
      emailState: "Default",
      emailVal: "Nhập email nhận biên lai (tùy chọn)",
      emailErr: null,
      maleState: "Default",
      femaleState: "Default",
      genderErr: null,
      bannerTone: null,
      ctaState: "Disabled",
      ctaLabel: "Hoàn thành",
    },
    {
      name: "05.2 Hoàn tất hồ sơ · Filled (Happy Path)",
      nameState: "Filled",
      nameVal: "Hậu Nguyễn",
      nameErr: null,
      emailState: "Filled",
      emailVal: "nguyenhau@gocheap.vn",
      emailErr: null,
      maleState: "Default",
      femaleState: "Selected",
      genderErr: null,
      bannerTone: null,
      ctaState: "Default",
      ctaLabel: "Hoàn thành",
    },
    {
      name: "05.3 Hoàn tất hồ sơ · Validation Errors (Edge Case)",
      nameState: "Error",
      nameVal: "A",
      nameErr: "Vui lòng nhập họ tên tối thiểu 2 ký tự",
      emailState: "Error",
      emailVal: "hau.nguyen@",
      emailErr: "Định dạng email chưa hợp lệ",
      maleState: "Error",
      femaleState: "Error",
      genderErr: "Vui lòng chọn giới tính",
      bannerTone: null,
      ctaState: "Disabled",
      ctaLabel: "Hoàn thành",
    },
    {
      name: "05.4 Hoàn tất hồ sơ · Long Name & Saving (Async + Overflow Edge Case)",
      nameState: "Disabled",
      nameVal: "Nguyễn Thị Minh Phương Anh",
      nameErr: null,
      emailState: "Disabled",
      emailVal: "minhphuonganh.nguyen@gocheap.vn",
      emailErr: null,
      maleState: "Default",
      femaleState: "Selected",
      genderErr: null,
      bannerTone: "Info",
      ctaState: "Loading",
      ctaLabel: "Đang lưu hồ sơ...",
    },
  ];

  for (let i = 0; i < welcomeSpecs.length; i++) {
    const sp = welcomeSpecs[i];
    const scr = makeScreen(sp.name);
    sec.appendChild(scr);
    scr.x = famX + i * STEP_X;
    scr.y = SCREEN_Y;

    // Slightly compact illustration height? Never resize instance inconsistently -> use exact 232px Welcome master
    appendFill(scr, getVariant("Auth / Illustration", "Topic=Welcome").createInstance(), 375, 232);

    const body = makeVFrame("Body", 375, 100, [8, 16, 4, 16], 8);
    scr.appendChild(body);
    body.layoutSizingHorizontal = "FILL";
    body.layoutSizingVertical = "FILL";

    // Headline1/Bold 18/26 keeps 1 crisp line on 343px width so even 05.3 & 05.4 fit with generous breathing room!
    await addText(body, "Headline1/Bold", "color/foreground-strong", "Chào mừng bạn đến với GOCheap!", { fillWidth: true });

    appendFill(body, instField("Input", sp.nameState, "Tên của bạn", sp.nameVal, sp.nameErr), 343, "HUG");
    appendFill(body, instField("Input", sp.emailState, "Email (tùy chọn)", sp.emailVal, sp.emailErr), 343, "HUG");

    const genderSec = makeVFrame("Gender Section", 343, "HUG", [0, 0, 0, 0], 4);
    appendFill(body, genderSec, 343, "HUG");
    await addText(genderSec, "Small text/Medium", sp.genderErr ? "color/destructive" : "color/muted-foreground", "Giới tính", { fillWidth: true });

    const gRow = figma.createFrame();
    gRow.name = "Gender Row";
    gRow.layoutMode = "HORIZONTAL";
    gRow.primaryAxisAlignItems = "MIN";
    gRow.counterAxisAlignItems = "CENTER";
    gRow.primaryAxisSizingMode = "FIXED";
    gRow.counterAxisSizingMode = "FIXED";
    gRow.itemSpacing = 11;
    gRow.fills = [];
    appendFill(genderSec, gRow, 343, 48);

    const gMale = getVariant("Auth / Gender Option", `Gender=Male, State=${sp.maleState}`).createInstance();
    const gFemale = getVariant("Auth / Gender Option", `Gender=Female, State=${sp.femaleState}`).createInstance();
    gRow.appendChild(gMale);
    gMale.resize(166, 48);
    gMale.layoutSizingHorizontal = "FILL";
    gMale.layoutSizingVertical = "FIXED";

    gRow.appendChild(gFemale);
    gFemale.resize(166, 48);
    gFemale.layoutSizingHorizontal = "FILL";
    gFemale.layoutSizingVertical = "FIXED";

    if (sp.genderErr) {
      await addText(genderSec, "Small text/Medium", "color/destructive", sp.genderErr, { fillWidth: true });
    }

    if (sp.bannerTone) {
      const fb = getVariant("Auth / Feedback Banner", `Tone=${sp.bannerTone}`).createInstance();
      appendFill(body, fb, 343, "HUG");
      const ft = fb.findOne((n) => n.type === "TEXT" && n.name === "Title");
      const fbd = fb.findOne((n) => n.type === "TEXT" && n.name === "Body");
      if (ft) ft.characters = "Bảo vệ dữ liệu cá nhân (BCA)";
      if (fbd) fbd.characters = "Hồ sơ của bạn được bảo vệ theo Luật BVDLCN 91/2025.";
    }

    const act = makeVFrame("Bottom Action", 375, "HUG", [6, 16, 6, 16], 0);
    appendFill(scr, act, 375, "HUG");
    appendFill(act, instBtn("Primary", sp.ctaState, sp.ctaLabel), 343, 48);
    appendFill(scr, masters.homeInd.createInstance(), 375, 21);

    built.push({ id: scr.id, name: scr.name, x: Math.round(scr.x) });
  }

  // Fit secBanner width across the 5 families cleanly, then resize section 2:18593 (never move sec.x / sec.y!)
  let maxX = 0;
  let maxY = 0;
  for (const ch of sec.children) {
    if (ch.name.startsWith("Section Header")) continue;
    const r = Math.round(ch.x + ch.width);
    const b = Math.round(ch.y + ch.height);
    if (r > maxX) maxX = r;
    if (b > maxY) maxY = b;
  }
  const secBanner = sec.children.find((c) => c.name.startsWith("Section Header"));
  if (secBanner) {
    secBanner.resize(maxX - 120, Math.round(secBanner.height));
  }
  sec.resizeWithoutConstraints(maxX + 120, maxY + 120);
  // Keep original Design page anchor fixed
  sec.x = -286;
  sec.y = 2304;

  // Assert zero vertical overlap with sibling section Trang chủ
  const trangChu = designPage.children.find((c) => c.type === "SECTION" && c.name === "Trang chủ");
  const secBottomOnPage = Math.round(sec.y + sec.height);
  const gapToTrangChu = trangChu ? Math.round(trangChu.y - secBottomOnPage) : null;
  if (trangChu && gapToTrangChu < 200) {
    throw new Error(`Gap above Trang chủ too small (${gapToTrangChu}px): secBottom=${secBottomOnPage}, trangChu.y=${trangChu.y}`);
  }

  return {
    sectionId: sec.id,
    secBox: { x: Math.round(sec.x), y: Math.round(sec.y), w: Math.round(sec.width), h: Math.round(sec.height) },
    totalChildren: sec.children.length,
    built4and5Count: built.length,
    built,
    gapToTrangChu,
  };
})()