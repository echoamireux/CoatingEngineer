# Backend Quality Guidelines

## Baseline

Backend code is plain CommonJS JavaScript executed by WeChat CloudBase. Keep
changes small and function-local. There is no repository-wide linter, type
checker, backend framework, or automated CloudBase integration-test harness.

## Required Patterns

- Initialize `wx-server-sdk` with `cloud.DYNAMIC_CURRENT_ENV`.
- Await database and OpenAPI calls and catch them at the function boundary.
- Validate authentication and required input before privileged work.
- Return the established `{ success, message, data? }` shape from callable
  database functions.
- Keep collection names, setting keys, event `type` values, and client callers
  synchronized.
- Keep deployment dependencies and permissions in each function's own
  `package.json` and `config.json`.
- Keep real credentials in ignored files. Maintain a tracked example such as
  `cloudfunctions/updateSettings/secret.example.js` when configuration shape
  changes.

## Verification

Run lightweight checks from the repository root:

```bash
node --check cloudfunctions/verifyPasscode/index.js
node --check cloudfunctions/updateSettings/index.js
node --check cloudfunctions/customerService/index.js
node tests/unit.test.js
```

`tests/unit.test.js` is a custom synchronous Node test script, not Jest. It
primarily covers shared calculations, validation, selected page behavior, and a
style regression. It does not execute real CloudBase queries.

For a cloud-function change, manually verify in the intended CloudBase
environment when possible:

- success and expected domain-failure results;
- database permission and collection availability;
- client loading/toast behavior for rejected transport calls;
- function deployment includes its local dependencies and required ignored
  secret file.

Current `cloudfunctions/customerService/package.json` has a placeholder failing
`npm test` script, and the other function packages define no test script. Do not
claim per-function automated tests exist.

## Review Checklist

- Does every caller send the exact event fields the function destructures?
- Does every response branch preserve `success` and expected payload fields?
- Are `app_settings` defaults defined for old or partially initialized data?
- Is every `access_codes` query constrained by `enabled: true` where intended?
- Can a missing query result be handled without indexing an empty array?
- Are credentials absent from tracked files, returned data, and new logs?
- Are async failures caught without masking a domain failure as success?
- If multiple writes were added, is the lack of transaction semantics
  acceptable and explicit?

## Forbidden Patterns

- Hardcoded production credentials in tracked JavaScript.
- Direct privileged collection access from a Mini Program page.
- Fire-and-forget database writes whose result or failure is ignored.
- New response conventions that coexist with `{ success, message, data? }` for
  the same caller family.
- Adding an ORM, router, or shared framework solely to wrap the existing three
  small functions.

## Reference Examples

- `cloudfunctions/verifyPasscode/index.js` for input validation and generic
  operational failure handling.
- `cloudfunctions/updateSettings/index.js` for command dispatch, defaults, and
  a query-then-update/add settings write.
- `utils/common.js#callCloudFunction` plus `pages/admin/index.js` for the full
  cloud-to-page error path.
