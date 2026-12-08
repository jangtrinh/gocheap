if (figma.root.name !== "GOCheap - Audit by JANG") {
  throw new Error("Wrong file: " + figma.root.name);
}

for (const p of figma.root.children) {
  await p.loadAsync();
}

const dsPage = figma.root.children.find((p) => p.id === "42:31292")
  || figma.root.children.find((p) => p.name === "Design System" || p.name === "Components");
if (!dsPage) throw new Error("Cannot find Components / Design System page");

if (dsPage.name !== "Design System") {
  dsPage.name = "Design System";
}
await figma.setCurrentPageAsync(dsPage);

// Move Design System right after Cover + first separator if desired, or keep clean index 1/2
// Let's keep existing page positions to avoid jarring tab jumps unless requested, only rename cleanly.

// Capture BEFORE instance counts for all masters across Design & T3.2025
const beforeUsage = {};
const allPages = figma.root.children;
for (const p of allPages) {
  for (const s of p.findAllWithCriteria({ types: ["COMPONENT_SET"] })) beforeUsage[s.id] = 0;
  for (const c of p.findAllWithCriteria({ types: ["COMPONENT"] })) {
    if (c.parent?.type !== "COMPONENT_SET") beforeUsage[c.id] = 0;
  }
}
for (const p of allPages) {
  for (const inst of p.findAllWithCriteria({ types: ["INSTANCE"] })) {
    const mc = await inst.getMainComponentAsync();
    if (!mc) continue;
    const key = mc.parent?.type === "COMPONENT_SET" ? mc.parent.id : mc.id;
    beforeUsage[key] = (beforeUsage[key] || 0) + 1;
  }
}

// Helper: find or create section on Design System page
function findOrCreateSection(name, minW, minH) {
  let sec = dsPage.children.find((c) => c.type === "SECTION" && c.name === name);
  if (!sec) {
    sec = figma.createSection();
    sec.name = name;
    dsPage.appendChild(sec);
  }
  sec.fills = [{ type: "SOLID", color: { r: 248 / 255, g: 249 / 255, b: 250 / 255 }, opacity: 1 }];
  sec.resizeWithoutConstraints(minW, minH);
  sec.setSharedPluginData("gocheapDs", "role", "section");
  return sec;
}

const sec00 = findOrCreateSection("00 · Cover & AI Manifest", 2200, 420);
const sec01 = findOrCreateSection("01 · Foundations (Tokens & Typography)", 2200, 900);
const sec02 = findOrCreateSection("02 · Brand 3.0 & Compliance UI Kit", 2200, 760);
const sec03 = findOrCreateSection("03 · Icons", 2200, 800);
const sec04 = findOrCreateSection("04 · Core Components (Active Library)", 2600, 2400);
const sec05 = findOrCreateSection("05 · Legacy & Archive (Reference Only)", 2200, 1200);

// Rename typos & disambiguate collisions IN PLACE (preserves node IDs and all instance links)
const renameMap = [
  ["58:18754", "Member Voucher"],
  ["2:32346", "Dịch vụ"],
  ["448:22808", "Icons / T3.2025"],
  ["441:22638", "News / T3.2025"],
];
for (const [id, nextName] of renameMap) {
  const n = await figma.getNodeByIdAsync(id);
  if (n && n.name !== nextName) n.name = nextName;
}

// Collect target groups carefully by ID
const brandComponentIds = [
  "5009:16607", // Brand/Logo GOCheap
  "5009:16634", // System/StatusBar iOS
  "5009:16646", // Nav/App Header
  "5009:16652", // Button/Primary Orange
  "5009:16654", // Button/Secondary Indigo
  "5009:16656", // Compliance/Sensitive Data Banner
  "5009:16663", // Compliance/Consent Checkbox (Unchecked)
  "5009:16666", // Nav/Bottom Customer
  "5009:16685", // Nav/Bottom Driver
  "5009:16709", // Compliance/Verified Driver Badge
  "5009:16714", // Compliance/Legal Entity Strip
];

const iconIds = [
  "8:14053",   // Icons
  "37:23758",  // Icon fill
  "36:16089",  // Icon
  "31:17801",  // Back
  "448:22808", // Icons / T3.2025
  "530:2375",  // Menu icon
];

const coreIds = [
  "2:32346",   // Dịch vụ
  "32:14704",  // Switch
  "2:30964",   // Text Fields
  "31:14736",  // Input
  "36:15778",  // Button
  "31:14673",  // Button Small
  "650:19222", // Action (from T3.2025)
  "31:18357",  // Tab
  "8:14353",   // Bottom navigation
  "8:16242",   // Service
  "25:16408",  // Loại dịch vụ
  "22:10620",  // Pick up location
  "32:12071",  // Airport
  "32:13781",  // Result
  "34:18927",  // Driver
  "34:20215",  // Complete info
  "34:20425",  // Finding-Driver
  "34:23697",  // Status
  "34:23939",  // History
  "42:36277",  // History/Location
  "34:24632",  // Noti
  "31:15776",  // Popup
  "2:31153",   // News
  "441:22638", // News / T3.2025
  "31:14365",  // Voucher
  "58:18754",  // Member Voucher
  "42:47785",  // Package
  "261:18458", // Method logo
  "261:18535", // Method
];

const legacyIds = [
  "58:23021",   // Color (legacy)
  "58:23041",   // Typography (legacy)
  "5009:16569", // Kit Header (from Brand 3.0 section)
  "5009:16572", // Brand 3.0 Tokens & Contrast Rules (from Brand 3.0 section)
  "536:2606",   // Component 1/Mess (0 inst, T3.2025)
  "42:45523",   // Membership (0 inst, Archive)
  "546:18156",  // loose frame in old Icons section
  "58:26208",   // loose frame in old Icons section
  "498:25350",  // loose frame in old Icons section
  "498:25394",  // loose frame in old Icons section
  "546:18145",  // loose group in old Icons section
];

async function moveAndPack(section, ids, opts) {
  const pad = opts.pad ?? 48;
  const gapX = opts.gapX ?? 48;
  const gapY = opts.gapY ?? 56;
  const maxW = opts.maxW ?? 2200;
  const statusTag = opts.status ?? "canonical";

  const nodes = [];
  for (const id of ids) {
    const n = await figma.getNodeByIdAsync(id);
    if (n) nodes.push(n);
  }
  // Ensure section is large first so Figma does not clamp positions
  section.resizeWithoutConstraints(maxW + pad * 2, 10000);

  let curX = pad;
  let curY = pad;
  let rowMaxH = 0;
  let maxRight = pad + 800;

  for (const n of nodes) {
    if (n.parent !== section) {
      section.appendChild(n);
    }
    const w = Math.max(1, Math.round(n.width));
    const h = Math.max(1, Math.round(n.height));
    if (curX > pad && curX + w > pad + maxW) {
      curX = pad;
      curY += rowMaxH + gapY;
      rowMaxH = 0;
    }
    n.x = curX;
    n.y = curY;
    if (curX + w > maxRight) maxRight = curX + w;
    if (h > rowMaxH) rowMaxH = h;
    curX += w + gapX;

    n.setSharedPluginData("gocheapDs", "status", statusTag);
    n.setSharedPluginData("gocheapDs", "section", section.name);
  }

  const finalW = Math.max(opts.minW ?? 2200, maxRight + pad);
  const finalH = Math.max(opts.minH ?? 240, curY + rowMaxH + pad);
  section.resizeWithoutConstraints(finalW, finalH);
  return { count: nodes.length, w: Math.round(finalW), h: Math.round(finalH) };
}

const s02 = await moveAndPack(sec02, brandComponentIds, { maxW: 2100, gapX: 48, gapY: 48, minW: 2200, status: "canonical" });
const s03 = await moveAndPack(sec03, iconIds, { maxW: 2100, gapX: 56, gapY: 56, minW: 2200, status: "canonical" });
const s04 = await moveAndPack(sec04, coreIds, { maxW: 2400, gapX: 56, gapY: 64, minW: 2500, status: "canonical" });
const s05 = await moveAndPack(sec05, legacyIds, { maxW: 2100, gapX: 48, gapY: 48, minW: 2200, status: "legacy" });

// Clean up emptied wrapper sections ONLY if children.length === 0
const removedContainers = [];
for (const oldId of ["58:26207", "58:26301", "5009:16568"]) {
  const oldNode = await figma.getNodeByIdAsync(oldId);
  if (oldNode && "children" in oldNode && oldNode.children.length === 0) {
    const label = `${oldNode.name} (${oldNode.id})`;
    oldNode.remove();
    removedContainers.push(label);
  }
}

// Stack all 6 sections cleanly at x = 0 with 80px vertical gap
const orderedSections = [sec00, sec01, sec02, sec03, sec04, sec05];
let stackY = 0;
const layout = [];
for (const sec of orderedSections) {
  sec.x = 0;
  sec.y = stackY;
  layout.push({ name: sec.name, x: Math.round(sec.x), y: Math.round(sec.y), w: Math.round(sec.width), h: Math.round(sec.height) });
  stackY += Math.round(sec.height) + 80;
}

// Store beforeUsage snapshot on dsPage plugin data so 04-verify-consolidation can cross-check in a fresh call
dsPage.setSharedPluginData("gocheapDs", "beforeUsageTotal", String(Object.values(beforeUsage).reduce((a, b) => a + b, 0)));

return {
  dsPage: { id: dsPage.id, name: dsPage.name },
  beforeTotalInstances: Object.values(beforeUsage).reduce((a, b) => a + b, 0),
  packed: { s02, s03, s04, s05 },
  removedContainers,
  layout,
};
