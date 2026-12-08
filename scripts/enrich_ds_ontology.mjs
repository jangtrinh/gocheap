#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const dsRawPath = path.join(ROOT, "design/ds.raw.json");
const sensedPath = path.join(ROOT, "plans/02-screen-migration/sensed-raw.json");
const tokensPath = path.join(ROOT, "design/design.tokens.json");
const outDsPath = path.join(ROOT, "design/ds.json");

const dsRaw = JSON.parse(fs.readFileSync(dsRawPath, "utf8"));
const sensed = JSON.parse(fs.readFileSync(sensedPath, "utf8")).result;
const tokensDoc = JSON.parse(fs.readFileSync(tokensPath, "utf8"));

// Valid token paths in sealed store
const validTokenPaths = new Set();
for (const [cat, grp] of Object.entries(tokensDoc)) {
  if (!grp || typeof grp !== "object") continue;
  for (const name of Object.keys(grp)) {
    validTokenPaths.add(`${cat}.${name}`);
  }
}

const masterBindings = sensed.masterBindings || {};
const localIds = new Set(dsRaw.components.map((c) => c.id));
// Icon & Icon fill are classified as icons by `ui ingest-figma-ds` (not component-registry entries)
const iconExcludedIds = new Set(
  dsRaw.components.filter((c) => /^icon(\s|$)/i.test(c.name)).map((c) => c.id)
);
const varIdByTokenPath = new Map(
  dsRaw.tokens.map((t) => [t.name.replace(/\//g, "."), t.id])
);

const enrichedComponents = dsRaw.components.map((c) => {
  const rawList = masterBindings[c.id] || [];
  const varIds = [...new Set(
    rawList
      .filter((tp) => validTokenPaths.has(tp))
      .map((tp) => varIdByTokenPath.get(tp))
      .filter(Boolean)
  )].sort();
  return {
    ...c,
    boundVariables: varIds,
  };
});

const enrichedFrames = sensed.frames.map((f) => ({
  id: f.id,
  name: f.name,
  page: f.page,
  ...(f.section ? { section: f.section } : {}),
  instances: f.instances
    .filter((i) => localIds.has(i.component) && !iconExcludedIds.has(i.component))
    .map((i) => ({ component: i.component, count: i.count })),
  unresolvedInstances: 0,
}));

const outDs = {
  ...dsRaw,
  sensing:
    dsRaw.sensing && dsRaw.sensing.status !== "skipped"
      ? dsRaw.sensing
      : { status: "ok", source: "figma-agent" },
  components: enrichedComponents,
  frames: enrichedFrames,
};

fs.writeFileSync(outDsPath, JSON.stringify(outDs, null, 2) + "\n", "utf8");
const compsWithBindings = enrichedComponents.filter((c) => c.boundVariables.length > 0).length;
const totalBindingIds = enrichedComponents.reduce((sum, c) => sum + c.boundVariables.length, 0);
console.log(
  `Wrote ${outDsPath}: ${enrichedComponents.length} components (${compsWithBindings} with >=1 boundVariables, ${totalBindingIds} total binding IDs), ${enrichedFrames.length} frames`
);

// Also patch component-registry.json when --patch-registry <path> is passed
const regFlagIdx = process.argv.indexOf("--patch-registry");
if (regFlagIdx > -1 && process.argv[regFlagIdx + 1]) {
  const regPath = path.resolve(process.argv[regFlagIdx + 1]);
  const reg = JSON.parse(fs.readFileSync(regPath, "utf8"));
  const bindingsByName = new Map();
  for (const c of dsRaw.components) {
    const validPaths = [
      ...new Set((masterBindings[c.id] || []).filter((tp) => validTokenPaths.has(tp))),
    ].sort();
    bindingsByName.set(c.name, validPaths);
  }
  let patched = 0;
  reg.components = reg.components.map((rec) => {
    const tokens =
      bindingsByName.get(rec.name) ??
      (rec.tokensUsed || []).filter((tp) => validTokenPaths.has(tp));
    if (tokens.length > 0) patched++;
    return { ...rec, tokensUsed: tokens };
  });
  fs.writeFileSync(regPath, JSON.stringify(reg, null, 2) + "\n", "utf8");
  console.log(`Patched ${patched} components in ${regPath} with valid tokensUsed`);
}
