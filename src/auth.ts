import { createClient } from '@supabase/supabase-js'

export const db = createClient(
  'https://api.vincentkle.com',
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  { auth: { flowType: 'pkce', storageKey: 'vincent-wishlist' } },
)

export function signInWithGoogle(returnPath = '/wishlist') {
  sessionStorage.setItem('google-return-path', returnPath)
  return db.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: location.origin + '/', queryParams: { prompt: 'select_account' } },
  })
}
