# Frontend Development Guidelines

> Project-specific conventions for the native WeChat Mini Program client.

## Scope

This is not a React or TypeScript application. The UI uses native `Page`,
`Component`, and `Behavior` definitions, WXML templates, WXSS styles, JSON
registries, CommonJS modules, and WeChat `wx.*` APIs.

## Guidelines Index

| Guide | Description | Status |
|-------|-------------|--------|
| [Directory Structure](./directory-structure.md) | Page/component four-file bundles and shared modules | Complete |
| [Component Guidelines](./component-guidelines.md) | Native component properties, events, slots, WXML, and WXSS | Complete |
| [Behavior Guidelines](./hook-guidelines.md) | `Behavior` reuse and lifecycle/stateful logic (no React hooks) | Complete |
| [State Management](./state-management.md) | `data`, `setData`, storage, history, and cloud state | Complete |
| [Quality Guidelines](./quality-guidelines.md) | Tests, manual checks, accessibility, and styling | Complete |
| [JavaScript Data Contracts](./type-safety.md) | Runtime validation and documented object shapes | Complete |
| [Fluid Calculation Contract](./fluid-calculation-contract.md) | Rheology formulas, unit boundaries, terminology, and UI traceability | Complete |

## Pre-Development Checklist

Before changing client code:

1. Read the guideline for every affected layer.
2. Inspect all four files in the target page or component bundle.
3. Search registrations in `app.json` and page/component `index.json` files.
4. Search shared `utils/`, `behaviors/`, and `styles/` before duplicating logic.
5. Trace WXML bindings through `data-*`, event `detail`, handler, validation,
   `setData`, derived result, persistence, and restore behavior.
6. Run `node tests/unit.test.js`; use WeChat Developer Tools for rendering and
   device API flows.
7. For changes under `pages/fluid/` or `utils/fluid-calc.js`, read
   `fluid-calculation-contract.md` before editing formulas, units, labels, or
   history fields.

All documentation in this directory is written in English. Existing source
comments and user-facing copy are predominantly Chinese and should remain
consistent with their surrounding file.
