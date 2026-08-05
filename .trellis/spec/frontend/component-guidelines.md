# Native Component Guidelines

## Component Contract

Declare reusable UI with the native `Component` constructor. A component keeps
public inputs in `properties`, internal render state in `data`, lifecycle logic
in `lifetimes`, and callable handlers in `methods`.

`components/ui-form-field/index.js` is the smallest complete example:

```js
Component({
  properties: {
    value: { type: String, optionalTypes: [Number], value: '' },
    fieldName: { type: String, value: '' },
    isError: { type: Boolean, value: false }
  },
  data: { isFocused: false },
  methods: {
    onInput(e) {
      this.triggerEvent('input', {
        value: e.detail.value,
        field: this.data.fieldName
      })
    }
  }
})
```

Use runtime property descriptors and defaults. `ui-icon` uses `String` and
`Number` properties; `coating-window-chart` uses a property observer to redraw
when `theme` changes.

## Parent/Child Data Flow

- Pass rendered values and validation flags from the page to the component.
  `ui-form-field` receives `value` and `isError` but keeps only focus state
  locally.
- Emit user actions with `this.triggerEvent`. `ui-form-field` emits `input`,
  `focus`, and `blur`; `confirm-modal` emits `confirm` and `cancel`.
- Bind custom events with Mini Program syntax such as `bind:input="bindInput"`.
  Handlers may read the stable identifier from `e.detail.field` when
  `fieldName` is supplied, or from `e.currentTarget.dataset` when the WXML
  intentionally declares `data-field`/`data-index`.
- Do not mutate a parent's data object from a component. The parent handles the
  event and calls `setData`.

## Composition

- Enable `options.multipleSlots` for named-slot components. `ui-card` exposes
  default, `header-left`, and `header-right` slots; `ui-form-field` exposes a
  `right-icon` slot.
- Use `wx:if`, `wx:else`, `wx:for`, and an explicit `wx:key` for conditional and
  repeated native markup. `pages/handbook/detail/index.wxml` demonstrates
  nested loops with renamed `wx:for-item` variables.
- For overlays, bind the mask to cancel and use `catchtap` inside the modal to
  stop propagation, as in `confirm-modal/confirm-modal.wxml`.
- Use `data-*` attributes for compact command payloads such as stage, material
  index, direction, mode, and route. Keep the handler and template names in
  sync.

## JSON Registration

Every component JSON file includes:

```json
{
  "component": true,
  "usingComponents": {}
}
```

Declare nested components there. Declare page-local components in the page's
`index.json`. `pages/handbook/detail/index.json` registers `latex-formula`,
`coating-window-chart`, `standard-card`, and `ui-icon`.

## Styling

- Use component-local WXSS and global theme variables with fallbacks, for
  example `var(--card-bg, #1f2937)` in `ui-card/index.wxss`.
- Use `rpx` for Mini Program layout/touch sizing and `px` where platform chrome
  or canvas drawing requires physical CSS pixels.
- Components inherit theme tokens from the containing page. The navigation bar
  explicitly uses `"styleIsolation": "apply-shared"`; do not change isolation
  casually because it alters global/component style interaction.
- Use `customStyle` only where the existing component exposes it. Keep major
  reusable visual rules in WXSS rather than proliferating inline style strings.

## Accessibility and Interaction

- Preserve semantic `button` controls for primary form commands.
- Icon-only or custom navigation controls need an accessible label when the
  native element does not supply one. `navigation-bar.wxml` uses `aria-role`
  and `aria-label` for back, home, and loading states.
- Maintain visible focus/error state for form fields and use text toasts for
  validation failures; color alone should not be the only user feedback.
- Keep touch targets stable. `ui-form-field` uses a fixed `72rpx` input height,
  and confirmation actions use fixed-height buttons.

## Common Mistakes

- Using a property name that the component does not declare. Prefer the actual
  `fieldName` contract when relying on `e.detail.field`.
- Forgetting `"component": true` or a nested `usingComponents` entry.
- Calling a page method directly from a child instead of emitting an event.
- Using browser DOM APIs; native components use selector queries and canvas
  nodes, as shown by `coating-window-chart/index.js`.
- Letting a modal-card tap bubble to the mask cancellation handler.
- Adding a theme color without a fallback or without checking both `.dark` and
  `.light` containers.
