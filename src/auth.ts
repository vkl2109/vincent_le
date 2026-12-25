import { createClient } from '@supabase/supabase-js'

export const db = createClient(
  'https://qpygzecioddopfvegved.supabase.co',
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  { auth: { flowType: 'pkce', storageKey: 'vincent-wishlist' } },
)

export function signInWithGoogle() {
  sessionStorage.setItem('google-return-path', location.pathname)
  return db.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: location.origin + '/', queryParams: { prompt: 'select_account' } },
  })
}
