// Use the approved callback while SandyScan's production origin awaits allowlisting.
// The browser holds only a challenge and a short-lived, tab-local destination flag.
// Never forward a token, arbitrary URL or a wishlist callback.
export function routeScanLogin() {
  if (location.origin !== 'https://vincentkle.com') return
  const key = 'sandyscan-login-until'
  if (location.pathname === '/sandyscan-login') {
    const challenge = location.hash.slice(1)
    if (!/^[\w-]{43}$/.test(challenge) || document.referrer !== 'https://sandyscan.vercel.app/') return
    sessionStorage.setItem(key, String(Date.now() + 600000))
    const url = new URL('https://qpygzecioddopfvegved.supabase.co/auth/v1/authorize')
    url.search = new URLSearchParams({
      provider: 'google', redirect_to: location.origin + '/', prompt: 'select_account',
      code_challenge: challenge, code_challenge_method: 's256',
    }).toString()
    location.replace(url)
    return
  }
  const until = Number(sessionStorage.getItem(key))
  sessionStorage.removeItem(key)
  if (location.pathname !== '/' || !(until > Date.now())) return
  const params = new URLSearchParams(location.search)
  const code = params.get('code')
  const target = new URL('https://sandyscan.vercel.app/')
  if (code) target.searchParams.set('code', code)
  else if (params.has('error') || location.hash.includes('error=')) target.searchParams.set('error', 'access_denied')
  else return
  location.replace(target)
}
routeScanLogin()
