if (figma.root.name !== "GOCheap - Audit by JANG") {
  throw new Error("Wrong file: " + figma.root.name);
}
const PAGE = "Design";
figma.skipInvisibleInstanceChildren = false;
await figma.loadAllPagesAsync();
const page = figma.root.children.find((p) => p.name === PAGE);
if (!page) throw new Error("page not found: " + PAGE);

const out = {};
let instances = 0;
for (const inst of page.findAllWithCriteria({ types: ["INSTANCE"] })) {
  instances++;
  const main = await inst.getMainComponentAsync();
  if (!main) continue;
  const host = main.parent && main.parent.type === "COMPONENT_SET" ? main.parent : main;
  if (out[host.id]) {
    out[host.id].uses++;
    continue;
  }
  let defs = {};
  try {
    defs = host.componentPropertyDefinitions || {};
  } catch (e) {
    defs = {};
  }
  const properties = {};
  for (const [key, d] of Object.entries(defs)) {
    properties[key.split("#")[0]] = {
      type: d.type,
      default: d.defaultValue,
      options: d.variantOptions || undefined,
    };
  }
  out[host.id] = {
    id: host.id,
    name: host.name,
    type: host.type,
    uses: 1,
    properties,
  };
}
return {
  file: figma.root.name,
  page: PAGE,
  instancesWalked: instances,
  components: Object.values(out),
};
