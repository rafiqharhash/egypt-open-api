# `@egypt-open-api/core`

Zero-dependency TypeScript utilities for Egyptian developer workflows.

## National ID Module

Provides structural parsing and validation for 14-digit Egyptian National IDs:

- `parseNationalId(id)` — returns `{ valid: true, data }` or `{ valid: false, error }` with structured error codes (`INVALID_TYPE`, `INVALID_LENGTH`, `INVALID_FORMAT`, `INVALID_CENTURY`, `INVALID_DATE`, `INVALID_GOVERNORATE`).
- `isValidNationalId(id)` — boolean wrapper around `parseNationalId(id)`.

### Guarantees & Limitations

- **Privacy:** National IDs are never logged, stored, or persisted anywhere. Parsed output omits the raw ID string.
- **Structure-only validation:** Validates 14 ASCII digits, century digit (`2` or `3`), calendar birth date (including leap years), governorate code, and gender digit. Does **not** verify check digits or real-world existence.
- **Deterministic dates:** Valid calendar dates in `1900–2099` are accepted without comparing against the system clock (future dates are not rejected).
