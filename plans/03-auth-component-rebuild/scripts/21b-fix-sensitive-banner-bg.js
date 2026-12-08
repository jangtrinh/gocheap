(async () => {
  if (figma.root.name !== "GOCheap - Audit by JANG") throw new Error("Wrong file: " + figma.root.name);

  const dsPage = figma.root.children.find((p) => p.name === "Design System");
  if (!dsPage) throw new Error("Missing Design System page");
  await dsPage.loadAsync();

  const sec02 = dsPage.children.find((c) => c.type === "SECTION" && c.name === "02 · Brand 3.0 & Compliance UI Kit");
  if (!sec02) throw new Error("Missing sec02");

  const sens = sec02.findOne((n) => n.type === "COMPONENT" && n.name === "Compliance/Sensitive Data Banner");
  if (!sens) throw new Error("Missing Compliance/Sensitive Data Banner");

  let clearedFrames = 0;
  for (const ch of sens.findAllWithCriteria({ types: ["FRAME"] })) {
    ch.fills = [];
    clearedFrames++;
  }

  return { fixed: true, id: sens.id, clearedFrames };
})()