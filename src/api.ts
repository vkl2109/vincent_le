import createApiClient from "openapi-fetch";
import type { paths } from "./api.generated";
import { db } from "./auth";

const apiOrigin = "https://api.vincentkle.com";
const directOrigin = "https://qpygzecioddopfvegved.supabase.co/functions/v1/api";
let readiness: Promise<boolean> | undefined;

// Decide before sending credentials or a write. Never replay a failed mutation.
async function send(request: Request, headers = request.headers) {
  readiness ??= globalThis.fetch(apiOrigin + "/ready.txt", {
    credentials: "omit", redirect: "error", signal: AbortSignal.timeout(2500),
  }).then(async response => response.ok && (await response.text()).trim() === "vincentkle-api-v1")
    .catch(() => false);
  if (await readiness) {
    return globalThis.fetch(new Request(request, { headers, redirect: "error" }));
  }
  return globalThis.fetch(directOrigin + request.url.slice(apiOrigin.length), {
    method: request.method, headers, signal: request.signal, redirect: "error",
    body: request.body ? await request.arrayBuffer() : undefined,
  });
}

export const api = createApiClient<paths>({
  baseUrl: apiOrigin,
  fetch: async (request) => {
    try {
      const { data: { session }, error } = await db.auth.getSession();
      if (error) throw error;
      const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
      const headers = new Headers(request.headers);
      headers.set("apikey", key);
      headers.set("Authorization", "Bearer " + (session?.access_token ?? key));
      return await send(request, headers);
    } catch {
      return Response.json({ error: "Network unavailable" }, { status: 503 });
    }
  },
});
