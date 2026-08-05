# JavaScript Data Contracts and Runtime Validation

## Language Reality

The project is plain ES6+ JavaScript, not TypeScript. The WeChat project config
enables ES6 compilation, and modules use CommonJS `require`/`module.exports`.
Do not add TypeScript annotations, interfaces, generics, JSX, or type-only build
steps to isolated files.

Type safety comes from stable object shapes, native component property types,
runtime validation, conversion at input boundaries, and focused tests.

## Component Property Types

Define public component inputs with native descriptors and defaults:

```js
properties: {
  name: { type: String, value: '' },
  size: { type: Number, value: 40 },
  value: { type: String, optionalTypes: [Number], value: '' },
  isError: { type: Boolean, value: false }
}
```

Examples are `components/ui-icon/index.js` and
`components/ui-form-field/index.js`. Keep WXML attribute names identical to the
declared property names.

## Input Conversion and Validation

- Native inputs produce strings. Preserve strings in form state, then use
  `parseFloat`/`Number` in validation and formulas.
- Reject non-finite or invalid intermediate results before publishing them.
  `utils/common.js#formatNumber` maps `NaN` and infinity to `'-'`;
  `pages/fluid/index.js` guards zero/invalid rheology and geometry.
- Use `utils/validator.js` for shared rules:
  `validateRequired`, `validatePercentage`, `validatePositive`, and
  `hasRangeError`.
- Validation functions accept an error-map object and write either `true` for a
  missing/invalid value or `'range'` for an out-of-range percentage. WXML uses
  those keys for error classes; cost calculation uses `hasRangeError` to choose
  the toast.
- Some domain forms have page-specific validation because their valid fields
  depend on the selected model or calculation mode. `pages/coating/index.js`
  validates composite layers and glue modes; `pages/fluid/index.js` builds
  missing-field lists for pipe and slot calculations.

## Stable Data Shapes

Preserve these cross-file contracts:

- Formatted fluid number from `formatNumberObj`:
  `{ b, p, pSup, s }`, where `b` is display base, `p` exponent, and `s` marks
  scientific notation.
- History record from `utils/history.js`:
  `{ id, module, type, moduleName, time, timestamp, data, rawData }`, with
  `data` shaped as `[{ k, v }]`.
- Cloud callable result:
  `{ success, message, data? }`, nested under `res.result` on the client.
- Cost stage: `{ name, yield, materials, process, ...derivedCosts }`; each
  material's fields depend on `type === 'glue'` or `'film'`.
- Handbook sections are data-driven objects whose `type` selects WXML rendering
  branches in `pages/handbook/detail/index.wxml`.
- Handbook modules are registered only in `pages/handbook/data/index.js`.
  `pages/handbook/utils/content-schema.js` normalizes legacy summary/detail
  pairs and inline articles to one shape before detail rendering or search.
- Existing metadata-free articles normalize to `legacy-unreviewed`. New inline
  or reviewed articles require a recognizable source (or an explicit
  `internal-experience` marker), at least one applicability scope, limitations,
  and only supported section types.

When changing one of these shapes, search every producer, WXML consumer,
persistence path, restore path, and test.

## Documentation

Shared utilities use JSDoc for parameters and return values in
`utils/common.js`, `utils/history.js`, and `utils/validator.js`. Continue that
pattern for exported helpers or non-obvious object contracts. Page event
handlers usually rely on clear `data-*` names instead of formal annotations.

## Common Mistakes

- Comparing numeric input before converting it, or forgetting that `''` and
  `'0'` have different domain meaning.
- Returning a number where WXML/result persistence expects a formatted string
  or `{ b, p, s }` object.
- Renaming an error key without updating the WXML binding.
- Assuming `res.result.data` exists on failure.
- Saving class instances, timers, canvas nodes, or other non-serializable values
  to `data` or local storage.
- Introducing a second validation convention instead of extending
  `utils/validator.js` when the rule is genuinely shared.
