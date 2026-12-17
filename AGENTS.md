# Working on this repo

Built from the Valxel template for a web app (React, TypeScript, Vite). README.md explains the design; this file is
what to know before changing it.

## Commands

```bash
npm ci
npm test               # unit tests with coverage
npm run test:contract  # writes the pacts the services verify
npm run lint && npm run typecheck && npm run format:check
```

Run them before you call a change done.

## Where a change goes

| To change        | Edit                                                                                                                           |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Screens          | `src/App.tsx` and a folder per area (`chat/`)                                                                                  |
| Calls to the API | `api.get<T>(path)` from `src/api/client.ts`, or a typed method beside it; add a pact test for each new call (`*.pact.test.ts`) |
| Sign-in          | `src/auth.ts` (through the BFF: no tokens in the browser)                                                                      |
| End-to-end tests | `e2e/`                                                                                                                         |

## Conventions

- New behavior goes behind the feature's flag (`flags.ts`); count what the goal measures with `events.ts`.
- Tokens never reach the browser; calls go through the BFF.
- Every control has an accessible name; keep the e2e accessibility checks passing.
- Screens are built from `@valxel/ui/web` (valxel-platform/valxel-ui, pinned by tag): tokens only, no literal colors or sizes. Change a component there, not here.
- No PHI in logs, events or error reports.

## Don't edit

- `src/flags.ts`, `src/cohorts.ts`, `src/events.ts`, `src/errors.ts`, `src/telemetry.ts`: platform code; change it in the template.
- `.github/workflows/security.yml` and `.github/scripts/`: managed by the platform.
