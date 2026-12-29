# Agent instructions for vincent_le

## Backend ownership

Make all backend changes in [vkl2109/vincentle_backend](https://github.com/vkl2109/vincentle_backend). Before editing, read its current [AGENTS.md](https://github.com/vkl2109/vincentle_backend/blob/main/AGENTS.md) and inspect the relevant migrations and functions. This applies even when the request starts in this repository.

Wishlist storage, ownership policies and database permissions belong in the backend. Keep browser sign-in and wishlist UI integration here.

Keep database migrations, SQL functions, RLS policies, grants, triggers, scheduled jobs, Edge Functions and Supabase configuration in the backend repository only. Do not add duplicate backend sources here or put privileged credentials in frontend code, Git or logs.

## Releases

1. For backend work, follow the backend repository's tests and release instructions. Commit and push backend changes to its main branch when releasing to main.
2. Deploy those changes through Supabase MCP in the same task. Verify that the project URL matches `https://qpygzecioddopfvegved.supabase.co` (vincentle2021) before writing. Do not rely on the connector name. Apply pending migrations in order, deploy affected Edge Functions including shared dependencies, and verify production.
3. Keep the existing client working during rollout. Deploy and verify backend prerequisites before pushing a frontend that depends on them. For frontend-only changes, skip Supabase deployment.
4. Report commits and verification for each affected repository. If backend access or deployment is blocked, report what remains pending. A frontend push or Vercel build does not deploy Supabase. Do not rely on GitHub Actions or local hooks for backend releases.

## Endpoint test requirements

- Use Node 24, `npm ci` and `npx playwright install chromium` (or set CHROMIUM_PATH to a local Chromium executable). Run `npm test` and `npm run build` plus `npm run lint` before pushing.
- Add browser assertions for every new API method, path or action, including the outbound payload and user-visible result. Exercise loading, empty, denied, failure and retry states where applicable. Keep test credentials synthetic and intercept external network calls. Never run test writes against production.
- `npm run test:coverage` compares Playwright traffic with the source inventory. Update tests/inventory.mjs for new transport or dispatch patterns. `npm run test:client` runs Vitest, Testing Library and MSW checks.
- For API changes, add matching tests in vkl2109/vincentle_backend and run `node tests/api/check-all.mjs` there with all five checkouts.

## Generated API contracts

Use the scoped api.generated.d.ts produced by vincentle_backend/scripts/sync-clients.mjs; never hand-edit or duplicate API response types. Call the generated operations through the existing typed transport. Preserve all auth/session boundaries; wedding browser operations continue through the signed-cookie Vercel gateway. On a contract change, regenerate all affected clients, typecheck and run the complete five-repository backend test:all gate. Push coordinated changes only after successful checks and verify the backend release through Supabase MCP per backend AGENTS.md. Do not modify the Swift compatibility API to satisfy web client typing.

## Web client structure

Keep provider setup in `src/main.tsx`, page composition in `src/routes/` and reusable UI in `src/components/`. Use `src/auth.ts` for the Supabase session, `src/api.ts` for authenticated HTTP, and `src/data.ts` for typed endpoint calls. Keep generated contracts at the path configured by the backend sync script. The browser inventory checks endpoint placement.

## TanStack Query

Use one QueryClientProvider per app, useQuery for server reads and useMutation for writes. Keep form drafts and dialog state local. Update the affected cache from successful replies or refetch the affected query. Keep private data in memory, clear it across account changes, and never persist credentials. Use the existing typed transport and generated contracts. Keep authentication callbacks and user-triggered popups outside background retries.

## Routes and private data

Keep wishlist code lazy and mount useWishlist only inside the authorized view. Clear permission and wishlist queries when accounts change. Test account switches, denied access and retry after a failed read. Reserve the wildcard route for missing URLs and give route failures a recovery action.

Treat a wishlist 401 or 403 on any read or write as access loss. Hide cached rows and open editors immediately and recheck access before displaying them again. Keep ordinary network errors retryable.

Keep the SandyScan portfolio link on its verified production domain. SandyScan handles its own Google sign-in. Never forward OAuth codes or tokens between sites.

Treat only literal true from GET /vincent/owner as write access. The "viewer" response permits wishlist reading only. Keep all editor controls and dialogs inside OwnerOnly and retain backend row-level enforcement.

## Security maintenance

Group routine Dependabot minor and patch updates monthly. Review major upgrades separately. Keep security updates enabled independently of the monthly schedule. Review lockfile changes and run the full tests before merging. Keep framing, base URI and object restrictions enforced. Check report-only CSP in browser devtools for Google login and external wishlist images before enforcing additional directives. Keep server credentials out of the browser.
