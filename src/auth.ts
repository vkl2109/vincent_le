import createApiClient from "openapi-fetch";
import type { paths } from "./api.generated";
import { createClient } from '@supabase/supabase-js'

export const db = createClient(
  'https://qpygzecioddopfvegved.supabase.co',
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  { auth: { flowType: 'pkce', storageKey: 'vincent-wishlist' } },
)
// Keep authentication and the HTTP transport in one place; routes are generated from OpenAPI.
export const api = createApiClient<paths>({
  baseUrl: "https://qpygzecioddopfvegved.supabase.co/functions/v1/api",
  fetch: async (request) => {
    try {
      const { data: { session }, error } = await db.auth.getSession();
      if (error) throw error;
      const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
      const headers = new Headers(request.headers);
      headers.set("apikey", key);
      headers.set("Authorization", "Bearer " + (session?.access_token ?? key));
      return await globalThis.fetch(new Request(request, { headers, redirect: "error" }));
    } catch {
      return Response.json({ error: "Network unavailable" }, { status: 503 });
    }
  },
});


export function signInWithGoogle(returnPath = '/wishlist') {
  sessionStorage.setItem('google-return-path', returnPath)
  return db.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: location.origin + '/', queryParams: { prompt: 'select_account' } },
  })
}
