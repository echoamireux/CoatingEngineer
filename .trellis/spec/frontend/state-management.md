# State Management

## Overview

There is no external state library. State is split among native page/component
`data`, non-rendered instance fields, synchronous WeChat local storage, static
CommonJS datasets, and small CloudBase reads.

## Rendered Page and Component State

- Declare initial WXML-bound values in `data` with stable shapes. Calculator
  pages initialize input strings, error/focus maps, modal flags, and result
  placeholders before rendering.
- Update rendered state with `this.setData`. Computed paths are common:

  ```js
  this.setData({
    [field]: value,
    [`errors.${field}`]: false,
    [`focus.${field}`]: true
  })
  ```

- For nested stage/material data, current code obtains the array, changes the
  intended item, then publishes the array with `setData({ stages: list })`, as
  in `pages/cost/index.js`. Other code uses copied arrays/objects where useful.
- Keep WXML result shapes stable. `pages/fluid/index.js` uses a `result` object;
  coating and cost pages use `'-'` as the not-yet-calculated display value.

Do not assign directly to `this.data.foo` without a subsequent `setData`; WXML
will not be synchronized reliably.

## Input and Derived State

- Form inputs are normally stored as strings because native input events return
  strings. Convert with `parseFloat` or `Number` only for validation/calculation.
- Clear the matching error key when a valid edit occurs. Focus handlers update
  the parallel `focus` map used by WXML classes.
- Calculator pages debounce automatic calculations by 500 ms. Silent automatic
  paths avoid success toasts and preserve independently calculated results;
  explicit buttons perform validation and user feedback. See
  `pages/coating/index.js#_initDebounce`, `pages/fluid/index.js#_runMathSilent`,
  and `pages/cost/index.js#_tryCalcMaterial`.
- Recompute dependent summaries after nested item changes. Cost page updates
  material, process, stage, accumulated, and final results in order.

## Non-Rendered Instance State

Timers, timestamps, canvas nodes, and rendering contexts live on the page or
component instance rather than in `data`. Examples are `_debouncedCalc`,
`lastTapTime`, and the chart component's `canvas`/`ctx` fields.

## Local Persistent State

Use `wx.getStorageSync`, `wx.setStorageSync`, and `wx.removeStorageSync` for the
small device-local datasets already used by the app:

- `theme`: shared dark/light preference managed by `utils/common.js`.
- `isLogin`: local access-gate flag read by `pages/home/index.js`.
- `app_history`: centralized calculation history managed by
  `utils/history.js`, newest first and capped at 50 records.
- `my_recipes`: saved mixture recipes owned by `pages/cost/index.js`.
- `handbook_*`: handbook cache keys owned by
  `pages/handbook/utils/offline-storage.js`.

Keep storage access centralized when a utility already owns the key. Do not
write `app_history` directly from pages; call `saveHistory`, `getHistory`,
`deleteHistory`, or `clearHistory`.

## History Restore Protocol

`pages/history/index.js` passes a selected record to a calculator through three
temporary keys:

```text
history_restore_data
history_restore_module
history_restore_type
```

The destination checks that the module matches, removes all temporary keys,
then restores with defaults. `pages/coating/index.js`, `pages/fluid/index.js`,
and `pages/cost/index.js` implement this handshake. Preserve all three sides
when changing history record shapes: producer, destination restore, and
`utils/history.js` migration/record contract.

## Server State

`pages/home/index.js#loadAppSettings` reads `app_settings` on every `onShow` so
administrator changes can take effect. It maps database keys to page state and
falls back to secure defaults when the read fails. Administrator mutations call
`updateSettings` and then update or refresh local page state.

There is no general server cache or synchronization layer. Calculation history
and recipes remain local despite the README roadmap mentioning future sync.

## Scenario: Handbook Registry And Cache Boundary

### 1. Scope / Trigger

Use this contract whenever a handbook module, article shape, search projection,
or cache schema changes. It prevents an older local cache from hiding content
that shipped with a newer application version.

### 2. Signatures

- `getHandbookDataMap() -> Record<moduleId, dataset>` owns the built-in cache payload.
- `isCacheValid() -> boolean` validates the stored envelope before any cached module is returned.
- `getCategoryData(categoryId) -> object|null` returns valid cached data or rebuilds from the registry.
- `preloadCache() -> boolean` rebuilds missing, expired, or version-mismatched cache data.

### 3. Contracts

The `handbook_cache` storage value is:

```js
{
  version: CACHE_VERSION,
  timestamp: Number,
  expireAt: Number,
  data: { [moduleId]: handbookDataset }
}
```

`pages/handbook/data/index.js` is the only built-in module registry. Pages,
search, and persistence must consume its projections instead of recreating a
private module list.

### 4. Validation & Error Matrix

- Missing cache, missing/non-object `data`, wrong version, or non-finite/expired
  `expireAt` -> treat as invalid, rebuild, and return current registry data.
- Valid cache missing the requested module -> rebuild, then return current
  registry data or `null` for an unknown module.
- Storage read/write throws -> return in-memory registry data; do not fail page rendering.

### 5. Good/Base/Bad Cases

- Good: current version plus future expiry returns the cached module.
- Base: no cache initializes the full seven-module registry and returns the requested module.
- Bad: a v1 cache containing stale `materials` data must never be returned after v2 ships.

### 6. Tests Required

- Mock `wx.getStorageSync`/`wx.setStorageSync` and assert an old version causes exactly one rebuild.
- Assert the returned module is the registry dataset rather than the stale fixture.
- Run `validateHandbook()` and search/deep-link regressions whenever the registry changes.

### 7. Wrong vs Correct

```js
// Wrong: consumes stale data before validating the envelope.
const cache = wx.getStorageSync(CACHE_KEY)
if (cache.data[category]) return cache.data[category]

// Correct: validity gates every cached read.
if (isCacheValid()) {
  const cache = wx.getStorageSync(CACHE_KEY)
  if (cache.data[category]) return cache.data[category]
}
initCache()
return allData[category] || null
```

## Common Mistakes

- Persisting a derived display string without the raw inputs needed to restore.
- Changing history record fields without updating all save, display, migration,
  and restore consumers.
- Treating `0` as empty where zero is valid; cost process `wasteLen` explicitly
  accepts zero.
- Putting non-serializable canvas/timer objects in `data` or local storage.
- Replacing secure CloudBase-setting defaults with undefined UI state.
- Triggering a toast on every debounced calculation instead of keeping the
  automatic path silent.
- Returning `handbook_cache.data[category]` before checking cache version,
  expiry, and envelope shape.

## Scenario: Local Custom Handbook Knowledge

### 1. Scope / Trigger

Use this contract whenever custom handbook entries, their local storage,
import/export, or runtime handbook projection changes. The key safety boundary
is that a failed read must not be reinterpreted as an intentionally empty
dataset before a write or backup.

### 2. Signatures

- `readStoreResult(platform) -> { ok, store, error? }` distinguishes an absent
  key from unreadable or invalid stored data.
- `getEntries(options) -> CustomEntry[]` is a render-safe projection and may
  return an empty list after a read failure.
- `saveEntryFromForm(form, options)` and `deleteEntry(id, options)` return
  `{ ok: false, error }` without writing when `readStoreResult` fails.
- `serializeExportPackage(options) -> string` throws when the source store
  cannot be read safely; UI callers must catch it and show a failure state.
- `applyImport(source, strategy, options)` returns a structured failure phase:
  `read`, `validate`, `snapshot`, `write`, or `restore`.

### 3. Contracts

- `pages/handbook/utils/custom-knowledge.js` exclusively owns
  `handbook_custom_knowledge_v1` and `handbook_custom_knowledge_snapshot_v1`.
- Custom entries must never be added to `getHandbookDataMap()` or
  `handbook_cache`. Built-in cache rebuilds and version changes therefore do
  not overwrite user content.
- Pages call the utility CRUD/import/export functions instead of reading or
  writing either key directly.
- Every candidate store is fully validated before `setStorageSync`.
- The serialized local/export package and each import are capped at 512 KB and
  200 entries. A successful local save must remain exportable and accepted by
  the same import contract.
- JSON import saves the current store under the snapshot key before the main
  write. If the main write throws, restore the previous store and report the
  exact `snapshot`, `write`, or `restore` phase; never display success after a
  failed write.
- A malformed stored package is treated as unavailable for rendering. Do not
  merge partially valid records or silently write a replacement while reading.
- Rendering may safely fall back to an empty projection after a storage read or
  envelope validation failure, but every CRUD/import mutation and export must
  stop instead of treating that failure as an empty store; otherwise a
  transient read error can overwrite data or create a false empty backup.
- `pages/handbook/data/index.js#getHandbookModules()` appends a fresh `custom`
  projection to the seven immutable built-in modules. `handbookModules` and
  `getHandbookDataMap()` remain built-in-only contracts.

### 4. Validation & Error Matrix

- Missing storage key -> valid empty store; creation and import may proceed.
- Storage API throws, envelope fields are unknown, timestamps are invalid,
  entries are duplicated/invalid, or limits are exceeded -> rendering receives
  an empty projection; CRUD, import, and export stop with the read error.
- Invalid import JSON/version/fields/sections/count/size -> `phase: 'validate'`;
  no snapshot or main-store write.
- Snapshot write fails -> `phase: 'snapshot'`; main store remains untouched.
- Main write fails and restore succeeds -> `phase: 'write', restored: true`.
- Main write and restore both fail -> `phase: 'restore', restored: false`; UI
  warns the user not to continue editing.

### 5. Good / Base / Bad Cases

- Good: a valid store exports, imports, searches, and renders the same entries
  without entering `handbook_cache`.
- Base: no storage key projects an empty custom module and permits the first
  local entry to be created.
- Bad: a transient read exception or damaged envelope must never produce a
  successful save, import, delete, or empty backup.

### 6. Tests Required

- Assert CRUD keeps stable IDs, increments revisions, and physically deletes.
- Assert export-clear-import preserves every entry and safe section exactly.
- Assert malformed packages and limit violations leave the original store
  byte-for-byte unchanged.
- Assert read exceptions and invalid stored envelopes block CRUD, import, and
  export rather than replacing the original value.
- Assert import write failures preserve the snapshot and restore the old store.
- Assert custom search/detail work while `getHandbookDataMap()` and
  `handbook_cache` remain built-in-only.

### 7. Wrong vs Correct

```js
// Wrong: read failure becomes an empty store, then a later write loses data.
const store = readStore(platform)
writeStore(store.entries.concat(nextEntry), { platform })

// Correct: rendering may degrade, but a mutation or backup requires a safe read.
const result = readStoreResult(platform)
if (!result.ok) return { ok: false, error: result.error }
writeStore(result.store.entries.concat(nextEntry), { platform })
```
