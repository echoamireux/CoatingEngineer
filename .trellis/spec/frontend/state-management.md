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
