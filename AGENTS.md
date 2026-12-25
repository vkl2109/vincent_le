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
