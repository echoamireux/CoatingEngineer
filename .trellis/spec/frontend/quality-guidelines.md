# Frontend Quality Guidelines

## Current Tooling

The project has no root package manager scripts, linter configuration, static
type checker, or full UI automation suite. Quality relies on source review, a
custom Node test file, WeChat Developer Tools compilation, and device/simulator
checks for native APIs and visual behavior.

## Automated Checks

Run from the repository root:

```bash
node tests/unit.test.js
```

`tests/unit.test.js` provides a small local `test`/`expect` harness. It covers:

- number formatting and parsing in `utils/common.js`;
- cost formulas in `utils/cost-calc.js`;
- shared validation in `utils/validator.js`;
- important parameter-completeness edge cases;
- selected `pages/cost/index.js` event behavior using mocked `Page`, `Behavior`,
  `getApp`, and `wx` globals;
- handbook registry, content normalization, source/applicability validation,
  search routing, legacy deep-link anchors, cache migration, and a WXSS no-wrap
  regression.

Add pure calculation and validator cases directly to this suite. For page logic,
capture the `Page` config and call the handler with a minimal mock, following
the cost input tests. A test must invoke production behavior or inspect a real
source artifact; do not add a test that only proves a duplicated fixture.

Use `node --check <changed-file.js>` for syntax-only checks when a changed JS
file depends too heavily on the WeChat runtime to require directly in Node.

## Manual WeChat Verification

Use WeChat Developer Tools for changes involving:

- WXML/WXSS compilation, component registry resolution, slots, and custom
  events;
- dark/light theme propagation and custom navigation safe areas;
- `wx.cloud`, storage, image preview, vibration, canvas, and navigation APIs;
- input keyboard types, focus/error styles, debounce timing, modal masks, and
  touch behavior;
- page lifecycle behavior after navigating to history and back.

Check narrow phone layouts and both themes for visual changes. Calculator
results and units must remain readable, and sticky headers/modals must not hide
actions.

## Implementation Requirements

- Keep formulas and reusable validation in utilities so they remain testable.
- Preserve explicit and debounced calculation paths. Automatic calculation is
  silent; explicit actions provide validation feedback.
- Clear field errors on valid input and protect division/geometry domains from
  zero, `NaN`, and infinity.
- Use `confirm-modal` for destructive clear/delete operations. Cost, coating,
  fluid, and history pages already follow this pattern.
- Keep `usingComponents` and page routes synchronized with WXML usage.
- Use theme variables from `app.wxss`/local theme classes and preserve component
  fallbacks.
- Keep repeated WXML loops keyed with the best stable key present in the data
  (`id`, `label`, `symbol`, or the established index when no stable ID exists).

## Accessibility Review

- Preserve `aria-role`/`aria-label` on custom navigation controls in
  `components/navigation-bar/navigation-bar.wxml`.
- Ensure inputs retain visible labels, units, placeholders, focus state, and
  error state.
- Do not rely on color alone for errors; calculator pages also show missing-field
  text or toasts.
- Keep button/tap targets large enough for touch and preserve `hover-class` or
  active feedback where already provided.
- Verify repeated handbook content has readable hierarchy and does not wrap
  formula symbols incorrectly.

## Review Checklist

- Did all four files in an affected bundle remain consistent?
- Do WXML event names, `data-*` fields, component properties, and JS handlers
  agree exactly?
- Does every `setData` path exist in the initialized state or intentionally add
  a known nested key?
- Are input strings parsed and validated before arithmetic?
- Are result placeholders and persisted raw data compatible with history
  restore?
- Do async UI paths hide loading indicators and show a useful failure state?
- Were both dark and light themes and custom navigation spacing considered?
- Does `node tests/unit.test.js` pass, and was WeChat-only behavior manually
  identified if it could not be automated?

## Forbidden Patterns

- React/Vue component syntax, React hooks, JSX, or browser DOM APIs.
- TypeScript-only syntax in runtime `.js` files.
- Direct mutation of rendered state without a publishing `setData` call.
- Duplicating a shared calculation or validator inside multiple pages.
- Destructive actions without confirmation.
- Claiming a browser or Node test validates native WeChat rendering when it
  only checks JavaScript/source text.
