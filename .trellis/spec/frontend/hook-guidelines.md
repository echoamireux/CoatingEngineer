# Behavior and Stateful Logic Guidelines

## No React Hooks

The filename is retained because Trellis expects it, but this native WeChat Mini
Program has no React hooks. Do not add `use*` functions, React lifecycle rules,
or hook dependencies. Stateful reuse is implemented with native `Behavior`,
page/component lifecycles, and CommonJS utilities.

## Behavior Pattern

Behaviors live in `behaviors/` and export a native behavior directly:

```js
module.exports = Behavior({
  data: {
    focus: {},
    errors: {}
  },
  methods: {
    clearError(key) {
      const next = { ...this.data.errors }
      delete next[key]
      this.setData({ errors: next })
    }
  }
})
```

Attach them through the `behaviors` array of a page. `pages/coating/index.js`
and `pages/fluid/index.js` include `formBehavior`; `pages/cost/index.js`
includes both `costCalcBehavior` and `formBehavior`.

## What Belongs in a Behavior

- Stateful interaction methods repeated by multiple pages, such as focus and
  error-map management in `behaviors/form-behavior.js`.
- A coherent set of page methods that depends on a known host data shape, such
  as staged cost calculation in `behaviors/cost-calc-behavior.js`, which expects
  `this.data.stages`, `taxMode`, `vatRate`, and `errors`.
- Behavior-owned default data only when every host should receive that shape.

Document implicit host requirements in the behavior or preserve the existing
method/data names so consumers remain compatible.

## What Belongs Elsewhere

- Pure formulas and validation belong in `utils/cost-calc.js` and
  `utils/validator.js`, where Node tests can call them without a Mini Program
  instance.
- Formatting, theme, debounce, and cloud invocation belong in
  `utils/common.js`.
- Logic used by only one page stays in that page. Examples include history
  restoration in `pages/coating/index.js`, fluid result orchestration in
  `pages/fluid/index.js`, and handbook search in `pages/handbook/index.js`.
- Reusable visual state plus markup belongs in a native component.

## Lifecycle Patterns

- Use `Page#onLoad` for one-time page initialization such as status-bar metrics,
  initial list creation, and debounce setup (`coating`, `cost`, handbook pages).
- Use `Page#onShow` for state that must refresh after navigation, such as local
  history restoration and remote application settings (`fluid`, `cost`,
  `home`).
- Use component `lifetimes.attached` for node-dependent initialization.
  `coating-window-chart` creates its canvas after attachment.
- Use property observers for component work driven by public property changes;
  the chart redraws after `theme` changes.

## Stateful Helpers Outside `data`

Instance-only values that should not render may be assigned to `this`:

- `_debouncedCalc` in calculator pages.
- `lastTapTime` in `pages/home/index.js`.
- `canvas`, `ctx`, dimensions, and DPR in
  `components/coating-window-chart/index.js`.

Rendered or WXML-bound values must remain in `data` and change through
`setData`.

## Avoiding Conflicts

Pages can override behavior methods. `pages/cost/index.js` currently defines
specialized input/focus/calculation methods in addition to including both
behaviors. Before adding a method to a behavior, search every consumer for the
same name and determine which implementation actually runs. Do not use behavior
order as an undocumented conflict-resolution mechanism.

## Common Mistakes

- Creating a behavior for a one-page helper with no reuse.
- Moving pure math into a behavior, making it harder to test.
- Adding behavior methods that assume undeclared host state.
- Defining the same method in a page and behavior without checking override
  semantics.
- Storing timers or canvas contexts in `data`, where serialization and WXML
  synchronization are unnecessary.
