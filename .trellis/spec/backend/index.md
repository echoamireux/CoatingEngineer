# Backend Development Guidelines

> Project-specific conventions for the WeChat CloudBase backend.

## Scope

The backend is a small set of independently deployed CloudBase functions under
`cloudfunctions/`. There is no HTTP router, service layer, ORM, or migration
framework. Client-to-cloud calls are normally wrapped by
`utils/common.js#callCloudFunction`.

## Guidelines Index

| Guide | Description | Status |
|-------|-------------|--------|
| [Directory Structure](./directory-structure.md) | Cloud function layout and client/backend boundary | Complete |
| [Database Guidelines](./database-guidelines.md) | CloudBase collections, queries, and schema evolution | Complete |
| [Error Handling](./error-handling.md) | Function result contracts and transport failures | Complete |
| [Quality Guidelines](./quality-guidelines.md) | Review and verification expectations | Complete |
| [Logging Guidelines](./logging-guidelines.md) | Current `console`-based logging conventions | Complete |

## Pre-Development Checklist

Before changing backend behavior:

1. Read the guideline for the affected concern.
2. Inspect the target function's `index.js`, `package.json`, and `config.json`.
3. Search both the cloud function and its callers in `pages/` and `utils/`.
4. Preserve the `{ success, message, data? }` contract expected by callers.
5. Check collection names and document field names against all readers and writers.
6. Keep real secrets in ignored local files and examples in tracked template files.

All documentation in this directory is written in English. User-facing strings
remain Chinese where that matches the application.
