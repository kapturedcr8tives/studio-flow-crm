# Testing Strategy for CRM (Vite React + Express + Supabase + Stripe)

This repo includes a production-ready testing stack covering unit, integration, E2E, and manual usability testing.

## Automated Tests

- **Unit (Vitest + RTL)**
  - Location: `src/__tests__/*.test.*`
  - Run: `npm run test` or `npm run test:unit`
  - JSDOM env via `vite.config.ts` and `src/setupTests.ts`.
  - Example added: `src/__tests__/clientForm.unit.test.tsx` validates React Hook Form + Zod logic for `ClientForm`.

- **Integration (Supabase)**
  - File: `src/__tests__/supabase.integration.test.ts`
  - Runs only if `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set.

- **E2E (Playwright)**
  - Location: `e2e/*.spec.ts`
  - Run: `npm run test:e2e`
  - Starts Vite dev on `:8080` and server on `:3001` via `playwright.config.ts`.

### Install & Setup

1. Copy `.env.example` to `.env.local` and set required keys.
2. Install dependencies:
   ```bash
   npm install
   npx playwright install --with-deps
   ```
3. Quality gates (CI parity):
   ```bash
   npm run typecheck
   npm run lint
   npm run format
   ```
4. Run unit/integration tests:
   ```bash
   npm run test
   ```
5. Run E2E tests:
   ```bash
   npm run test:e2e
   ```

### Realistic Mock Data & Validation

- Unit tests validate headers, payload shapes, and reducers/stores in `src/lib/store.tsx`.
- E2E uses label-based selectors and tolerates minor UI text changes; assertions check visible outcomes (list updates, navigation, URLs).

## Manual Usability Testing

See `MANUAL_TEST_PLAN.md` for scenarios, scripts, success criteria, and tooling to record sessions.

## CI/CD

- GitHub Actions workflow at `.github/workflows/ci.yml` runs unit/integration and E2E on PRs and pushes to `main`.
- Provide `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as repo secrets to enable Supabase tests.

## Troubleshooting

- If server not reachable in E2E, ensure port `3001` is free and Stripe env vars are optional.
- If Supabase tables absent locally, integration test will soft-skip inserts and still pass.
