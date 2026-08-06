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
- Page-level validation functions accept an error-map object and write either
  `true` for a missing/invalid value or `'range'` for an out-of-range
  percentage. WXML uses those keys for error classes. Pure cost calculations
  return structured `errorCode` values, and the cost page maps those codes to
  field errors and user-facing toasts.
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

### Handbook Reviewed Article Contract

Use this contract for new inline handbook content and for any article whose
`reviewStatus` is not `legacy-unreviewed`:

```js
{
  id: 'stable-article-id',
  revision: 1,
  reviewStatus: 'reviewed',
  reviewedAt: 'YYYY-MM-DD',
  sources: [{ title, organization, documentId?, type }],
  applicability: {
    substrates: [], adhesiveSystems: [], processes: [], testMethods: [],
    conditions: [], limitations: ['明确限制或成立条件']
  },
  relatedArticles: [{
    moduleId: 'testing',
    itemId: 'stable-target-id',
    title: '目标文章标题',
    reason: '为什么需要关联阅读'
  }],
  sections: [{ type: 'text|table|formula|list|tip|diagram|standard-card|analysis-block|custom-coating-window' }]
}
```

`validateHandbook()` runs after the full module registry is assembled. It must
reject duplicate or missing IDs, unsupported section types, malformed source /
applicability arrays, and `relatedArticles` targets that do not resolve to an
existing `moduleId/itemId`. Keep target IDs stable; display titles and reasons
are search/UI projections, not routing keys.

Formula sections are rendered by `components/latex-formula/index.js`, whose
supported command map is intentionally small. When adding or changing a
formula, use the existing parser-compatible command subset and run the
production parser against every registered article formula. A test that only
enumerates the latest article batch is insufficient because older modules can
silently introduce an unsupported command.

Testing and reliability articles should read as executable SOPs rather than
glossary entries. Include the purpose, sample/pre-treatment, equipment or
fixture, controlled conditions with units, calculation/report fields, failure
modes or interpretation, interference factors, source, and applicability
limitations. Use explicit "example starting point" language for non-universal
conditions, and never turn a customer threshold or accelerated-aging result
into a universal pass line or lifetime guarantee.

When handbook content changes, increment `CACHE_VERSION` in
`pages/handbook/utils/offline-storage.js` in the same logical commit. A stale
local envelope must fail `isCacheValid()` and rebuild from the single registry;
pages and search must not read a private dataset map.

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

## Custom Handbook Entry Contract

Untrusted clipboard and file JSON is decoded only by
`pages/handbook/utils/custom-knowledge.js`. A valid entry uses a `user:` ID,
`reviewStatus: 'user-custom'`, ISO-8601 timestamps, a positive revision, and
only these section shapes:

```js
{ type: 'text', title?: string, content: string }
{ type: 'list', title?: string, items: string[] }
{ type: 'formula', title?: string, formula: string, description?: string }
{ type: 'tip', tipType: 'info' | 'warning', content: string }
```

Import validation rejects unknown package, entry, and section fields; wrong
schema versions; non-`user:` IDs; duplicate IDs; unsupported or duplicate
section types; non-JSON values; malformed timestamps; and configured size,
count, or text limits. The same 512 KB package ceiling applies before local
storage writes so a valid stored dataset cannot export into a file that its own
import boundary rejects. Do not normalize arbitrary HTML, WXML, scripts, custom
components, or future section objects into a valid entry.

The export envelope is
`{ schemaVersion: 1, exportedAt: ISO-8601, entries: CustomEntry[] }`. Import is
all-or-nothing. Default ID conflicts create a new `user:` ID; overwrite may
replace only an existing custom entry with the same ID and the page must ask
for a second confirmation.
