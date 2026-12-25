// Restore the requesting route before React Router reads the initial URL.
// Keep the PKCE code intact for Supabase to exchange on the protected page.
export function restoreAuthRoute() {
  if (location.pathname !== '/') return
  const params = new URLSearchParams(location.search)
  if (!params.has('code') && !params.has('error')) return
  const path = sessionStorage.getItem('google-return-path')
  sessionStorage.removeItem('google-return-path')
  if (!path || !/^\/(?!\/)[^\\?#\s]+$/.test(path)) return
  const target = new URL(path, location.origin)
  if (target.origin !== location.origin) return
  history.replaceState(history.state, '', target.href + location.search + location.hash)
}

restoreAuthRoute()
