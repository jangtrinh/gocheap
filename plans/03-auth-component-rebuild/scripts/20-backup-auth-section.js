(async () => {
  if (figma.root.name !== "GOCheap - Audit by JANG") throw new Error("Wrong file: " + figma.root.name);

  const designPage = figma.root.children.find((p) => p.name === "Design");
  const archivePage = figma.root.children.find((p) => p.name === "Archive");
  if (!designPage || !archivePage) throw new Error("Missing Design or Archive page");

  await designPage.loadAsync();
  await archivePage.loadAsync();

  const srcSec = designPage.children.find((c) => c.type === "SECTION" && c.name === "Đăng nhập") || (await figma.getNodeByIdAsync("2:18593"));
  if (!srcSec) throw new Error("Missing Đăng nhập section 2:18593");

  let backup = archivePage.children.find(
    (c) =>
      c.getSharedPluginData("gocheap", "key") === "auth-original-backup" ||
      c.name === "Đăng nhập · Original Archive (Pre-Rebuild)" ||
      c.name === "Đăng nhập"
  );
  let versionNote = "skipped";
  let skippedClone = false;

  if (typeof figma.saveVersionHistoryAsync === "function") {
    try {
      await figma.saveVersionHistoryAsync("Backup before Đăng nhập (2:18593) component-driven rebuild");
      versionNote = "saved";
    } catch (e) {
      versionNote = "tolerated: " + String(e && e.message ? e.message : e);
    }
  }

  if (!backup) {
    let maxRight = 0;
    for (const c of archivePage.children) {
      if (Number.isFinite(c.x) && Number.isFinite(c.width)) {
        const right = Math.round(c.x + c.width);
        if (right > maxRight) maxRight = right;
      }
    }

    backup = srcSec.clone();
    archivePage.appendChild(backup);
    backup.name = "Đăng nhập · Original Archive (Pre-Rebuild)";
    backup.x = maxRight > 0 ? maxRight + 240 : 0;
    backup.y = 0;
    backup.setSharedPluginData("gocheap", "key", "auth-original-backup");
  } else {
    skippedClone = true;
    backup.name = "Đăng nhập · Original Archive (Pre-Rebuild)";
    backup.setSharedPluginData("gocheap", "key", "auth-original-backup");
  }

  for (const ch of backup.children) {
    if ("opacity" in ch) ch.opacity = 0.5;
  }

  // Locate & tag the 3 authentic illustration sources inside backup
  const locScreen = backup.children.find((f) => f.name === "On boarding" && f.findOne((n) => n.type === "TEXT" && n.characters.includes("vị trí")));
  const notiScreen = backup.children.find((f) => f.name === "On boarding" && f.findOne((n) => n.type === "TEXT" && n.characters.includes("thông báo")));
  const welScreen = backup.children.find((f) => f.name === "Welcome" && f.findOne((n) => n.type === "TEXT" && n.characters.includes("Chào mừng")));

  const locIllus = locScreen ? locScreen.children.find((c) => c.name === "Illus") : null;
  const notiImg = notiScreen ? notiScreen.children.find((c) => c.name === "IMg") : null;
  const welIllus = welScreen ? welScreen.children.find((c) => c.name === "Illus") : null;

  if (locIllus) locIllus.setSharedPluginData("gocheap", "illusSource", "Location");
  if (notiImg) notiImg.setSharedPluginData("gocheap", "illusSource", "Notification");
  if (welIllus) welIllus.setSharedPluginData("gocheap", "illusSource", "Welcome");

  return {
    versionNote,
    skippedClone,
    backupId: backup.id,
    backupName: backup.name,
    backupBox: { x: Math.round(backup.x), y: Math.round(backup.y), w: Math.round(backup.width), h: Math.round(backup.height) },
    childCount: backup.children.length,
    illusSources: {
      Location: locIllus ? locIllus.id : null,
      Notification: notiImg ? notiImg.id : null,
      Welcome: welIllus ? welIllus.id : null,
    },
  };
})()