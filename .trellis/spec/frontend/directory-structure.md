# Frontend Directory Structure

## Application Layout

```text
app.js / app.json / app.wxss       # application lifecycle, page registry, globals
pages/
├── home/index.*                   # top-level menu and access gate
├── coating/index.*                # coating/coil calculators
├── fluid/index.*                  # fluid calculators
├── cost/index.*                   # staged cost calculator
├── history/index.*                # shared local history UI
├── admin/index.*                  # CloudBase settings administration
├── tools/converter/index.*        # nested utility page
└── handbook/
    ├── index.*                    # handbook search/categories
    ├── category/index.*
    ├── detail/index.*
    ├── custom/index.*             # local custom knowledge management/import/export
    ├── custom-edit/index.*        # custom knowledge editor and safe preview
    ├── data/index.js              # single module registry and projections
    ├── data/*.js                  # CommonJS content datasets
    ├── utils/content-schema.js    # normalization and runtime validation
    ├── utils/custom-knowledge.js  # custom contract, storage, CRUD, import/export
    └── utils/offline-storage.js   # handbook-specific persistence
components/<name>/                 # reusable native components
behaviors/*.js                     # shared Page/Component behaviors
utils/*.js                         # pure calculations and platform utilities
styles/*.wxss                      # shared style modules
images/                            # bitmap and SVG assets
tests/unit.test.js                 # custom Node test suite
```

`index.*` means the native four-file bundle:

- `index.js`: `Page({...})` or `Component({...})` logic.
- `index.wxml`: markup and event/data bindings.
- `index.wxss`: bundle-local styles and shared imports.
- `index.json`: component registration and page/component metadata.

Some older shared components use descriptive filenames instead of `index.*`,
for example `components/confirm-modal/confirm-modal.*` and
`components/navigation-bar/navigation-bar.*`. Preserve the convention already
used by the component being edited.

## Page Organization

- Register every page route in `app.json`. Routes omit file extensions, such as
  `pages/tools/converter/index`.
- Keep feature-specific state, lifecycle methods, event handlers, and orchestration
  in the page's JS file. Examples: `pages/coating/index.js`,
  `pages/fluid/index.js`, and `pages/cost/index.js`.
- Put static handbook datasets under `pages/handbook/data/` because they are
  owned only by that feature. Register datasets once in
  `pages/handbook/data/index.js`; handbook pages, search, and offline storage
  consume that registry through an explicit `require('./data/index')` or
  `require('../data/index')` path instead of importing individual datasets,
  defining private module maps, or relying on directory-entry resolution.
  Node resolves `require('./data')` to `data/index.js`, but the native WeChat
  Mini Program runtime does not; directory-style imports can compile in Node
  tests and still produce a runtime `module '.../data.js' is not defined`
  error in Developer Tools.
- `pages/handbook/data/adhesive.js` is an unregistered historical snapshot.
  New adhesive chemistry, curing, antistatic, or formulation-additive content
  belongs in the registered `materials.js` data (or a sub-dataset explicitly
  merged by `materials.js`), never in `adhesive.js` alone. Otherwise Node source
  inspection can find the article while category/search/detail pages cannot.
- Put reusable calculation, validation, formatting, theme, cloud-call, and
  history logic under `utils/`. `utils/cost-calc.js` and `utils/validator.js`
  are pure enough for Node tests; `utils/common.js` also contains platform
  wrappers.
- Put stateful cross-page method reuse under `behaviors/`, not in a hypothetical
  hooks directory.

## Component Organization

- Reusable UI lives under `components/` and is declared with `Component`.
- A component JSON file contains `"component": true` and declares any nested
  components in `usingComponents`.
- Register globally reused components in `app.json` (`navigation-bar`,
  `confirm-modal`) or page-locally in that page's JSON (`ui-card`,
  `ui-form-field`, `ui-icon`).
- Components are referenced by absolute Mini Program paths in registries, for
  example `"ui-icon": "/components/ui-icon/index"`.

## Styles and Assets

- Global theme tokens live in `app.wxss`.
- Shared form/navigation/icon rules live in `styles/form.wxss`,
  `styles/nav-header.wxss`, and `styles/icon.wxss`.
- Page WXSS imports a shared file when needed, for example
  `pages/handbook/detail/index.wxss` imports `styles/nav-header.wxss`.
- Keep component styles beside the component. Use `images/` for application
  assets and reference them with Mini Program paths.

## Naming

- Page and component directories are lowercase, generally kebab-case for
  multiword components (`ui-form-field`, `coating-window-chart`).
- Shared JS modules use kebab-case filenames (`cost-calc.js`,
  `form-behavior.js`) and CommonJS exports.
- Page state and handlers are mostly camelCase. Formula variables may retain
  domain notation such as `pipe_Q`, `glue_rho_wet`, and `result_diameter` when
  those names are already paired with WXML and history data.
- WXML classes are kebab-case; `data-*` fields map UI events to page handlers.

## Common Mistakes

- Adding only JS/WXML and forgetting the corresponding JSON registration.
- Adding a page directory without adding its route to `app.json`.
- Putting feature-only handbook data in global `utils/`.
- Importing the handbook registry with `require('./data')` or
  `require('../data')`; always name the `/index` entry explicitly for the
  native Mini Program resolver.
- Adding new handbook content only to legacy `pages/handbook/data/adhesive.js`;
  it is not part of the module registry and will not appear in the product.
- Creating React-style `hooks/`, JSX, CSS modules, or a `src/` hierarchy that
  the native runtime does not use.
- Moving one file of a four-file bundle without updating registry paths and
  imports.

## Reference Bundles

- `components/ui-form-field/index.*`: small property/event component.
- `pages/coating/index.*`: page using shared UI components and behavior.
- `pages/handbook/detail/index.*`: data-driven page with nested components.
- `pages/tools/converter/index.*`: nested page path and reusable form controls.
