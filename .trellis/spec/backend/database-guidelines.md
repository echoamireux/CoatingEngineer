# CloudBase Database Guidelines

## Storage Technology

The project uses the CloudBase NoSQL database through `wx-server-sdk` in cloud
functions and `wx.cloud.database()` for the public settings read on the home
page. There is no ORM, SQL schema, migration runner, or transaction abstraction.

## Current Collections and Shapes

### `access_codes`

Observed fields:

- `code`: access code string.
- `enabled`: boolean used by all active-code queries.
- `expiresAt`: optional value parsed by `new Date(...)` during verification.
- `name`: optional diagnostic label logged after successful verification.

`cloudfunctions/verifyPasscode/index.js` matches both `code` and `enabled`.
`cloudfunctions/updateSettings/index.js` reads or updates the first enabled
record for administrator operations.

### `app_settings`

Each document is a key/value record:

```js
{ key: 'require_passcode', value: true }
{ key: 'show_reward', value: false }
{ key: 'passcode_hint', value: '' }
```

Database keys use snake_case. Client page state maps them to camelCase names,
for example `require_passcode` to `requirePasscode` in
`pages/home/index.js#loadAppSettings`.

## Query Patterns

- Create `db` once at module scope in a database-using cloud function.
- Use exact `where` objects and await the SDK promise:

  ```js
  const result = await db.collection('access_codes').where({
    code,
    enabled: true
  }).get()
  ```

- Treat query results as arrays in `result.data`; check `data.length` before
  reading index `0`, as in `verifyPasscode/index.js` and
  `updateSettings/index.js`.
- Use `.limit(1)` when only one active record is needed for display. The current
  administrator load does this for `access_codes`.
- Put write fields under the SDK's `data` property:

  ```js
  await db.collection('app_settings').where({ key }).update({
    data: { value }
  })
  ```

- The current settings upsert is explicit: query by `key`, update matching
  documents if present, otherwise add `{ key, value }`. Preserve this behavior
  when adding setting keys.

## Schema Evolution

There are no migration files. Compatibility is handled at read time with
defaults. `updateSettings/index.js` supplies defaults for missing
`require_passcode`, `show_reward`, and `passcode_hint`; `pages/home/index.js`
also falls back when settings cannot be loaded.

When adding a setting:

1. Choose a snake_case database key.
2. Add a default to every reader that must tolerate older environments.
3. Update the administrator load/apply path and any write control.
4. Search for the key across `cloudfunctions/`, `pages/`, and tests before
   considering the data contract complete.

## Consistency and Concurrency

No transaction or batch abstraction is currently used. Existing operations are
single-collection reads/writes, except `get_all_settings`, which performs two
independent reads. Do not imply atomicity across those calls. If a future change
requires cross-document invariants, add an explicit CloudBase transaction in
the owning function and document the changed behavior.

## Common Mistakes

- Querying `access_codes` from a page, which bypasses the established privileged
  cloud-function boundary.
- Assuming a singleton document exists without checking `data.length`.
- Adding a setting without read-time defaults for existing deployments.
- Passing update fields without the CloudBase `{ data: ... }` wrapper.
- Renaming a database key without updating its camelCase mapping in the page.
- Treating local storage in `utils/history.js` as CloudBase data; calculation
  history is currently device-local and has no cloud sync.
