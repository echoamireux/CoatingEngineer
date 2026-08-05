# Backend Error Handling

## Function Result Contract

Database-backed callable functions resolve expected outcomes as plain objects:

```js
{ success: true, message: '验证通过' }
{ success: false, message: '口令错误' }
{ success: true, data: { settings, currentAccessCode } }
```

Callers in `pages/home/index.js` and `pages/admin/index.js` inspect
`res.result.success` and display `res.result.message` where appropriate. Keep
the `success` boolean stable; add optional `data` only for successful payloads.

## Validation and Domain Failures

- Reject missing input before database work. `verifyPasscode/index.js` returns
  `请输入口令` when `code` is empty.
- Authenticate administrator requests before dispatching `type` in
  `updateSettings/index.js`.
- Return a failure for unsupported commands rather than silently succeeding:
  `updateSettings` returns `未知操作类型`.
- Domain failures such as wrong or expired codes are normal resolved results,
  not thrown exceptions.

## SDK and Unexpected Failures

Wrap awaited database/OpenAPI operations in `try/catch` at the cloud-function
boundary:

```js
try {
  const result = await db.collection('access_codes').where({ code, enabled: true }).get()
  // map result to the public contract
} catch (err) {
  console.error('验证过程出错:', err)
  return { success: false, message: '服务异常，请稍后重试' }
}
```

`verifyPasscode` deliberately returns a generic service message.
`updateSettings` currently appends `err.message` to `操作失败`; callers already
expect that string contract. Do not expose stack traces or secret values.

`customerService/index.js#sendMsg` is different because it is an event-driven
best-effort reply helper: it catches and logs OpenAPI failures, while the entry
point returns completion markers such as `finish_text`.

## Client Transport Failures

`utils/common.js#callCloudFunction` rejects for no network, timeout, or SDK
failure. It marks timeout errors with `err.isTimeout`. Page callers own UI
cleanup and distinguish:

- `err.message.includes('网络')` for offline feedback.
- `err.isTimeout` for timeout feedback.
- all other exceptions as a generic service failure.

See `pages/home/index.js#handleModalConfirm` and
`pages/admin/index.js#callUpdateFunction` for the established pattern. Ensure
every loading indicator is hidden on success, domain failure, and catch paths.

## Application-Level Safety Net

`app.js` logs global page errors and unhandled promise rejections. It shows a
generic toast, with a specific network toast for `request:fail`. This is a last
resort, not a replacement for local handling around user-triggered async work.

## Common Mistakes

- Throwing a normal validation failure and forcing the page into its transport
  error branch.
- Returning a shape without `success`, breaking all existing consumers.
- Catching an SDK error without logging it or returning a failure result.
- Showing UI from a cloud function or relying on `app.js` for expected errors.
- Reading `res.result.data` before checking `res.result.success`.
- Leaving `wx.showLoading` active after a rejected request.
