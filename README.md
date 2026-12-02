# Egypt Open API

An open-source TypeScript monorepo providing zero-dependency core utilities (`@egypt-open-api/core`) and a lightweight REST API (`apps/api`) for common Egyptian developer workflows.

## Features (Roadmap)

1. **National IDs Parsing & Structural Validation** — Extract birth date, gender, and governorate from 14-digit Egyptian National IDs.
2. **Governorates & Cities** — Bilingual (Arabic & English) reference data.
3. **Official Holidays** — Versioned JSON holiday schedules with explicit sources and expected-date markers for lunar holidays.
4. **Prayer Times** — Deterministic calculation (Egyptian General Authority of Survey method).

## Privacy & Validation Guarantees

- **Zero Persistence / Zero Logging:** National IDs are **never** logged, stored, cached, or persisted anywhere by `@egypt-open-api/core` or the REST API. All parsing and validation happen strictly in memory.
- **Structural Validation Only:** National ID validation checks structure only (14 ASCII digits, valid century digit `2` or `3`, valid calendar birth date, valid governorate code, and gender from the 13th digit). It does **not** verify check-digit algorithms or confirm whether an ID exists in any government registry.
- **Deterministic Date Checks:** Calendar validity (including leap years) is verified deterministically; future dates within `1900–2099` are not rejected against the system clock.

## Monorepo Structure

```text
egypt-open-api/
├── packages/
│   └── core/        # @egypt-open-api/core (zero runtime dependencies, ESM + CJS)
└── apps/
    └── api/         # REST API wrapper around @egypt-open-api/core (upcoming)
```

## Requirements

- **Node.js** `>= 22.0.0`
- **pnpm** `>= 10.0.0`

## Development

```bash
pnpm install
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
```

## Contributing

- Follow [Conventional Commits](https://www.conventionalcommits.org/).
- Keep one feature per branch with small, focused commits.

## License

[MIT](./LICENSE)
