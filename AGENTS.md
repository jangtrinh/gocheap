<!-- BEGIN ease-design -->
## ease-design

This project uses ease-design. Workflows, skills, and journeys live under
`/opt/homebrew/lib/node_modules/ease-design/templates/workflows/`, `/opt/homebrew/lib/node_modules/ease-design/templates/skills/`, and `/opt/homebrew/lib/node_modules/ease-design/templates/journeys/`.
Invoke them by following the relevant Markdown file when the user asks for
design work (journeys cover onboarding/daily/delivery sequencing across
multiple commands). Templates reference `knowledge/<file>` — resolve those against `/opt/homebrew/lib/node_modules/ease-design/knowledge`. The `ui` binary handles all non-LLM
work (autofix, layout validation, token compilation, color math). Before
forming a `ui` invocation, run `ui schema --json` for the machine-readable
signature (positionals, flags, enums, error codes) of every (sub)command.

### Workflow routing and design entry

- When handling a natural-language request, read `/opt/homebrew/lib/node_modules/ease-design/knowledge/need-routing.md` before selecting a workflow; an explicitly requested workflow remains authoritative.
- Skip design workflows only for pure nonvisual tasks (pure logic, data, configuration, test, or meta with no rendered UI change).
- For mixed tasks (e.g. backend data or SQL paired with visual chart rendering, layout flicker, or typography and spacing adjustments), split the task and activate the design workflow and skill for the visual surface. No System One classifier authority or confidence threshold in ui overrides explicit visual intent.
- For any work creating, changing, or reviewing a rendered UI, load the `design-os-designer` skill (the installed skill of that name, or read `/opt/homebrew/lib/node_modules/ease-design/skills/design-os-designer/SKILL.md` end to end) before implementation or review. If the live skill catalog also exposes `es:designer` (or `es-designer`), prefer it and keep `design-os-designer` as the fallback. Include this requirement in generated instructions for delegated UI work as well.
- Project brief, design tokens, and project context take precedence. Specialist native and Figma rules own their respective platforms, and existing design skill providers are respected. Do not force generic UI defaults on native or canvas surfaces.
- Before authoring or repairing an onboarded design, verify `ui ds context --strict --with-theme`, read the full `ui registry list --json`, and look up every exact task component/pattern with `ui registry lookup '<name>' --json`. Include complete definitions and referenced token values, even when the DS preview omits them. The starter inventory is a floor, never a component cap.
- Then load `ui memory context --for generate --json --max-bytes 16384`, adding `--components '<exact names as CSV or JSON string array>'` and/or `--patterns '<exact names as CSV or JSON string array>'` for the task. Use JSON to preserve commas or significant whitespace in names. Accepted lessons apply only to their current verified DS revision and matching evidence; no semantic rank file is required. Legacy observations remain unapproved. Re-read when targets or the DS change, and ask the owner to resolve conflicting authoritative instructions.
- A failed or incomplete lesson context is not an empty rule set. On `CONTEXT_OVERFLOW`, increase the budget or resolve explicit task scope before authoring. During independent critique, use `--for critique`; owner lessons never score the craft rubric.
- For Figma DS onboarding, default to the design:os Figma plugin on every seat. Read `/opt/homebrew/lib/node_modules/ease-design/knowledge/figma-ds-onboarding.md` and guide the owner through the entire installation, connection, exact-file verification and inventory capture. It is a separate install; do not silently switch the read path because of seat detection.
- `design-os-designer` ships with ease-design and needs no install: its build, validate and look scripts check the page, and the build-loop at `/opt/homebrew/lib/node_modules/ease-design/knowledge/build-loop.md` is its method. Do not attempt to install skills, reference private machine paths, emit missing skill errors, or block execution.

When a workflow references a skill, read the corresponding bundled craft Markdown directly under
`/opt/homebrew/lib/node_modules/ease-design/templates/skills/` because this environment may lack a dedicated Skill tool.

Designer skill for rendered UI work (shipped with ease-design, no install needed): read
`/opt/homebrew/lib/node_modules/ease-design/skills/design-os-designer/SKILL.md` end to end and follow it; its build, validate and look scripts run with Node from your project directory, by absolute path.

Available slash-commands when proxied:
/ui:generate /ui:native-macos /ui:native-ios /ui:native-ipados /ui:iterate /ui:refine /ui:redesign /ui:extract /ui:learn /ui:why /ui:from-ref /ui:from-url /ui:figma /ui:figma-comments /ui:to-figma /ui:audit /ui:design /ui:diagram /ui:chart /ui:slides /ui:evidence /ui:guidelines /ui:init.

Template hashes (sha256, for drift detection):
  journeys/daily.md: 8ff71a16d707fad4c79e20efc9d32ca1e3bdd2b66ed65f34434933a2482a2834
  journeys/deliver.md: 87cc8f96115a8f6a4cfd3ac27fb920fd2e37e2f7d494a30ecf8ccf79528e6f2c
  journeys/onboard.md: 11b4b4884800a48b27d0ed914bd020a9e7e9143061dfd8b56fa2c9d7a16ec213
  skills/apply-prompt-mode.md: cfdc5d36e984522b12e8e8b57109272350b9776b72d572a53d4bd4d68b8d905e
  skills/canvas-effect.md: d9f6e8e1a54e26ac27cf97c0d77fbabb740013a0dd47dc7b8a8127e9be5f302b
  skills/chart-craft.md: 59a9be0faa2cda77f039cb11728ba1581352986658cd3502c11917f42f604cfa
  skills/check-consistency.md: 9ab193d1c78eda2024a8216e3377b59b7c63c6c443f160ea8bbaa28121af503b
  skills/color-decision.md: 99919c64baf7c32c0a075df688d5f6e8fff337b3b9b14826df8a341b0beaf526
  skills/designmd-emit.md: ae756b3901f51fce13e0f009f8d7648d80dfd75662f55e10b3365f6db48280cf
  skills/diagram-craft.md: 2c3c8447da17f79c941b436c859952307a59aac9b7d76835ebc18f1b5edee9a2
  skills/figma-craft.md: aec81304427e44001a48588b335deed53eaa156e22a5e09705055738f98c00e8
  skills/gflow-flight.md: 10a0cad32057a4ef5f7d2621f17c015377fe86a22a2e70ae50170229867d578d
  skills/gsap-motion.md: dfd7cdcc42795c3412f0680914ca187bdbe3d83b38f19c9e78740d9ff4c4effd
  skills/native-ios-craft.md: 596138634ba0ab887fb163456daf28379d502de080641ccd6552cba2506b2bad
  skills/native-ipados-craft.md: 5075d18cbb257524731effcf11f7c15f39bc695f8c656faf3b4d6fa848aff83b
  skills/native-macos-craft.md: 3154abdb10f643bdfbdbe595182ae3a2243ddd39db7c559487b8deba14c67aa4
  skills/pick-persona.md: 7d4b1509898767bd1ba811bd2268e323f82cdde43674ae89ece021ba34e6f5a6
  skills/score-taste.md: d78f9476e7499559af0fe793a59af94a9e426e4c65dbda435e0618e40bfbd313
  skills/scroll-cinema.md: efad7e3dd56570cf301ed389b7f092abd07ca0b21a559b722a554991751de733
  skills/shader-gradient.md: 533300fa259f642c940f6a1280e47006ed357955608631697971846b046ca11d
  skills/token-model.md: 20e21df678deaf59a8fc96eea0d4eadad1d414e85eec066ee2c3869d5dc4a0e6
  skills/verify-canvas.md: 950bd2b21fcb250a5d382f70c7e394be12a7e575d8bb145a3ff1d98938f11400
  workflows/audit.md: 8ee10c9a645b7c9491e85e5584e847c47f3d6b8cc35039aec6e23c81ba779d7c
  workflows/chart.md: 04e6ef0b1df3e186bdaedb6793f092bad01c35a633e160d4d705123e26d91be5
  workflows/design.md: bfafc9ef13bd4b1108225778c05521db790ea798c385767a56a278d2bf67ebe2
  workflows/diagram.md: cdd6cd705190253418d8bb6623d0e9d56ab32b19b46a6332a9e7a6ce862fdc13
  workflows/evidence.md: b11b033bc022945335f664aeabe7da4e6f35286a788deac20b4bb9c499e7fdb8
  workflows/extract.md: 0c3c1c62e9eb853f69f623c2a339bd4a3c69e5c7a2e4d8e73e28822de04c0b88
  workflows/figma-comments.md: de8102f574898a9a89854bef12f84c9c03c4ac60b0d2cce2c2860809ba64d009
  workflows/figma.md: 1c528b97ca34489f27ddea641730e950273209d8314a879566e6b3e5b93a9d36
  workflows/from-ref.md: a809d89e95851b14b2ac415f0b7e29b9af08a747525c9d40b517c75f53c9fcf9
  workflows/from-url.md: e822900c35ab5a20175e50d93adb56c1b5f0db0c28eb02dd9339f5720e9b9122
  workflows/generate.md: 162098edc87eb6758a0191a7a02a6465a59f60876b2dedd136ab7b80e01f099d
  workflows/guidelines.md: d27595af81f985ac8f18caa363a067af02ecf5f4571dfd3f7aa41daed055a460
  workflows/iterate.md: 1adceeb5d599f55897164e9a0bd387b5213fcb5669d70258409736a78c245af0
  workflows/learn.md: 4314f6af6fd16400602e47e019b63fac5a1da489f8a99364f5246230571f17eb
  workflows/native-ios.md: 5c7ff1727ba8b7e070a44bb33ef24614b55853acf947c4bf03cf8876bc902078
  workflows/native-ipados.md: 39a5df50990aca2d6a67b6d6e6bab114c87d987b6380bbeb5298d0132b931828
  workflows/native-macos.md: e0328b4aaa23f00bdbd8b05ba0768313c122ff72a2b22933f3f70203ca5f8bd7
  workflows/redesign.md: 3e1927c27c4660a53501dc7969b1bd90c15cb956b861ff723af8a90774067602
  workflows/refine.md: c32008d5ac2f994754dafed954690d3288f6cb71397f44a1fa31067408a75f77
  workflows/slides.md: 208cb15bbe82af7902327fc41c6e5d2b1e8a74e0aef44a20542ed502e08409f0
  workflows/to-figma.md: d00b6e45e0c057f94e6dead06d70f78b6356eb1d0bb952bfec403460b1b3fff5
  workflows/why.md: 13b46daa75e15e60438da4c640410a3d8851ef83416a04098a7e5ba1759a67a3

Do not edit content between the BEGIN/END markers — it is regenerated
by `ui init --runtime codex --force`.
<!-- END ease-design -->
