# Backend Directory Structure

## Runtime Model

The server side uses WeChat CloudBase functions. Each direct child of
`cloudfunctions/` is a standalone Node.js deployment unit with its own
dependencies and CloudBase permissions.

```text
cloudfunctions/
├── customerService/
│   ├── index.js       # customer-service event handler and OpenAPI call
│   ├── package.json   # function-local wx-server-sdk dependency
│   └── config.json    # function permissions
├── updateSettings/
│   ├── index.js       # authenticated app_settings/access_codes writes
│   ├── secret.js      # ignored local administrator credential
│   ├── secret.example.js
│   ├── package.json
│   └── config.json
└── verifyPasscode/
    ├── index.js       # access_codes lookup
    ├── package.json
    └── config.json
```

## Function Organization

- Initialize `wx-server-sdk` once at module scope with the current deployment
  environment. `verifyPasscode/index.js` and `updateSettings/index.js` both use:

  ```js
  const cloud = require('wx-server-sdk')
  cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
  const db = cloud.database()
  ```

- Export one async entry point as `exports.main`. Keep short function-specific
  helpers in the same file; `customerService/index.js` keeps `sendMsg` beside
  the event handler.
- Keep each function's dependency manifest local. All current functions depend
  on `wx-server-sdk`; there is no root `package.json`.
- Use `config.json` for CloudBase/OpenAPI permissions. Do not move permissions
  into application code.
- A function folder is camelCase and matches the name passed by the client,
  such as `callCloudFunction('verifyPasscode', ...)` in `pages/home/index.js`
  and `callCloudFunction('updateSettings', ...)` in `pages/admin/index.js`.

## Client/Backend Boundary

- Privileged validation and writes stay in cloud functions. Access-code lookup
  is in `cloudfunctions/verifyPasscode/index.js`; settings and code updates are
  in `cloudfunctions/updateSettings/index.js`.
- Public application settings are read directly from CloudBase by
  `pages/home/index.js`. This is the only current direct client database read.
- Network checking, timeout handling, and `wx.cloud.callFunction` are shared in
  `utils/common.js#callCloudFunction` rather than reimplemented for each page.
- Page code owns loading indicators, toasts, and local state. Cloud functions
  return data and messages; they do not call Mini Program UI APIs.

## Adding Backend Work

For a new independent cloud operation, create
`cloudfunctions/<camelCaseName>/index.js`, `package.json`, and `config.json`.
If an operation belongs to the existing settings command family, extend the
`type` dispatch in `updateSettings/index.js` and update its callers instead of
creating an unrelated routes/services hierarchy.

## Do Not Introduce

- Express-style routes, controllers, or an ORM: none exist in this repository.
- A shared root dependency assumption: CloudBase deploys each function folder.
- Tracked credentials. `.gitignore` excludes
  `cloudfunctions/updateSettings/secret.js`; only `secret.example.js` is a
  shareable template.
- Direct client access to `access_codes` or privileged writes that bypass
  `updateSettings`.

## Reference Implementations

- `cloudfunctions/verifyPasscode/index.js`: compact query-only function.
- `cloudfunctions/updateSettings/index.js`: authenticated command dispatch and
  settings upsert.
- `cloudfunctions/customerService/index.js`: event dispatch plus a local OpenAPI
  helper.
- `utils/common.js`: client-side cloud invocation boundary.
