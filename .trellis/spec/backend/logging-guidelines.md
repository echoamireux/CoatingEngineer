# Logging Guidelines

## Current Mechanism

The repository uses the native `console` methods. There is no logging library,
JSON formatter, request ID middleware, or remote error-reporting integration.
Cloud-function output is collected by the CloudBase runtime; client output is
visible in WeChat Developer Tools.

## Levels

- `console.log`: successful initialization and major execution milestones.
  Examples include CloudBase initialization in `app.js`, successful passcode
  verification in `verifyPasscode/index.js`, and customer-service dispatch
  stages in `customerService/index.js`.
- `console.warn`: recoverable degradation where a fallback/default is used.
  `pages/home/index.js` warns when public settings fail to load or when local
  fallback configuration is absent; `utils/common.js` warns when network-state
  inspection fails but still attempts the request.
- `console.error`: caught operation failures and global safety-net failures.
  Examples are `updateSettings/index.js`, `sendMsg` in the customer-service
  function, and `app.js#onError`.

## Message Format

Logging is human-readable Chinese text with contextual values passed as
separate arguments:

```js
console.warn('获取应用设置失败，使用默认值:', err)
console.error('验证过程出错:', err)
```

Several current messages use a visual status/stage prefix such as `✅`, `❌`,
or `👉 3.`. When editing an existing flow, retain its local style and stage
numbering. Do not introduce a competing structured logger for one function.

## What to Log

- CloudBase initialization or capability failure.
- The operation or stage that failed, together with the caught error object.
- A fallback decision that changes behavior, such as default settings or local
  verification.
- Customer-service event routing and OpenAPI send success/failure when
  diagnosing that event-driven function.

## Sensitive Data

Do not add logs for administrator passwords, access-code input, the contents of
`secret.js`, or local fallback codes. Keep those values out of both client and
cloud logs.

`customerService/index.js` currently logs the full incoming event, sender ID,
and message content for diagnostics. Treat this as function-specific existing
behavior, not a pattern to copy to authentication/settings flows. Any change to
that logging should account for user-message privacy.

## Error Reporting Status

`app.js#reportError` is only a placeholder that logs locally. Do not describe
errors as remotely reported unless an actual reporting backend is added and
verified.

## Common Mistakes

- Logging a credential-bearing `event` in `verifyPasscode` or `updateSettings`.
- Using `console.log` for a caught failure that should be searchable as an error.
- Logging only `err.message` when the full error object is needed for CloudBase
  diagnostics.
- Copying verbose customer-service payload logging into unrelated functions.
- Assuming the emoji prefix is machine-readable metadata; it is presentation
  only.
