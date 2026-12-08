if (figma.root.name !== "GOCheap - Audit by JANG") {
  throw new Error("Wrong file: " + figma.root.name);
}

const cols = await figma.variables.getLocalVariableCollectionsAsync();
const vars = await figma.variables.getLocalVariablesAsync();
const colSummaries = cols.map((c) => {
  const cv = vars.filter((v) => v.variableCollectionId === c.id);
  const byType = {};
  for (const v of cv) {
    byType[v.resolvedType] = (byType[v.resolvedType] || 0) + 1;
  }
  return { id: c.id, name: c.name, modes: c.modes.map((m) => m.name), count: cv.length, byType };
});

// Verify Semantic aliases resolve cleanly
const semCol = cols.find((c) => c.name === "Semantic");
const primCol = cols.find((c) => c.name === "Primitives");
const varById = new Map(vars.map((v) => [v.id, v]));
const aliasErrors = [];
if (semCol) {
  const modeId = semCol.modes[0].modeId;
  for (const v of vars.filter((x) => x.variableCollectionId === semCol.id)) {
    const val = v.valuesByMode[modeId];
    if (!val || val.type !== "VARIABLE_ALIAS" || !varById.has(val.id)) {
      aliasErrors.push({ name: v.name, val });
    }
  }
}

// Verify 0 non-Be Vietnam Pro local Text Styles
const textStyles = await figma.getLocalTextStylesAsync();
const nonBvpTextStyles = textStyles
  .filter((t) => t.fontName.family !== "Be Vietnam Pro")
  .map((t) => ({ name: t.name, font: t.fontName }));

// Verify 0 literal drift on Brand 3.0 Paint Styles
const paintStyles = await figma.getLocalPaintStylesAsync();
const driftErrors = [];
let boundBrandPaintStyles = 0;
for (const ps of paintStyles.filter((p) => p.name.startsWith("Brand 3.0/"))) {
  const p0 = ps.paints[0];
  const bv = p0?.boundVariables?.color;
  if (!bv || !bv.id) {
    driftErrors.push({ name: ps.name, reason: "missing boundVariable" });
    continue;
  }
  boundBrandPaintStyles++;
  const semVar = varById.get(bv.id);
  const semVal = semVar?.valuesByMode[semCol.modes[0].modeId];
  const primVar = semVal?.type === "VARIABLE_ALIAS" ? varById.get(semVal.id) : semVar;
  const resolved = primVar?.valuesByMode[primCol.modes[0].modeId];
  if (!resolved) {
    driftErrors.push({ name: ps.name, reason: "unresolved target" });
    continue;
  }
  const dr = Math.abs(p0.color.r - resolved.r);
  const dg = Math.abs(p0.color.g - resolved.g);
  const db = Math.abs(p0.color.b - resolved.b);
  if (dr > 0.004 || dg > 0.004 || db > 0.004) {
    driftErrors.push({ name: ps.name, reason: "literal drift", literal: p0.color, resolved });
  }
}

return {
  collections: colSummaries,
  aliasErrors,
  totalTextStyles: textStyles.length,
  nonBvpTextStyles,
  totalPaintStyles: paintStyles.length,
  boundBrandPaintStyles,
  driftErrors,
};
