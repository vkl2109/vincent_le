import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ownerAccess } from "../data";
import { db, signIn, ready } from '../auth'
import './account.css'

type Access = 'loading' | 'guest' | 'owner' | 'viewer' | 'denied' | 'error'
const Account = createContext<{ state: Access; act: () => void; busy: boolean }>({
  state: 'loading', act: () => {}, busy: false,
})

export function AccountProvider({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const confirmation = useRef<HTMLDialogElement>(null)
  const leavingWishlist = useRef(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const wishlist = pathname.replace(/\/$/, '') === '/wishlist'
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const client = useQueryClient();
  const [uid, setUid] = useState<string | null>();
  useEffect(() => {
    void ready.then(ok => {
      if (!ok) setMessage('Sign-in was cancelled or expired. Please try again.')
    })
    let previous: string | null = null;
    const { data } = db.auth.onAuthStateChange((event, session) => {
      const id = session?.user.id ?? null;
      if (previous && previous !== id) {
        client.removeQueries({ queryKey: ["wishlist"] });
        client.removeQueries({ queryKey: ["access", previous] });
      }
      if (id && previous === id && event === "TOKEN_REFRESHED") {
        void client.invalidateQueries({ queryKey: ["access", id] });
      }
      previous = id;
      setUid(id);
    });
    return () => data.subscription.unsubscribe();
  }, [client]);
  const permission = useQuery({
    queryKey: ["access", uid],
    queryFn: ownerAccess,
    enabled: !!uid,
    retry: false,
    gcTime: 0,
  });
  const state: Access = uid === null ? "guest" : permission.isPending ? "loading"
    : permission.isError ? "error" : permission.data === true ? "owner"
    : permission.data === "viewer" ? "viewer" : "denied";
  const canView = state === "owner" || state === "viewer";

  useEffect(() => {
    // The session can emit SIGNED_OUT before the router finishes leaving /wishlist.
    if (!wishlist) leavingWishlist.current = false
    if (wishlist && !leavingWishlist.current && state !== 'loading' && !canView) dialog.current?.showModal()
    else dialog.current?.close()
  }, [state, wishlist, canView])

  function act() {
    setMessage('')
    if (state === 'guest') dialog.current?.showModal()
    else confirmation.current?.showModal()
  }

  async function signOut() {
    leavingWishlist.current = wishlist
    setBusy(true)
    setMessage('')
    try {
      await db.auth.signOut()
      confirmation.current?.close()
      if (wishlist) void navigate('/', { replace: true })
    } catch {
      leavingWishlist.current = false
      setMessage('Could not sign out. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function login() {
    setBusy(true)
    try {
      await signIn()
    } catch {
      setBusy(false)
      setMessage('Could not start sign-in. Please try again.')
    }
  }

  return (
    <Account.Provider value={{ state, act, busy }}>
      {children}
      <dialog ref={confirmation} className="account-modal" aria-labelledby="sign-out-title"
        onCancel={event => { if (busy) event.preventDefault() }} onClose={() => setMessage('')}>
        <h2 id="sign-out-title">Are you sure you want to sign out?</h2>
        {message && <p role="alert">{message}</p>}
        <div className="sign-out-actions">
          <button disabled={busy} onClick={() => confirmation.current?.close()}>Cancel</button>
          <button disabled={busy} onClick={signOut}>{busy ? 'Signing out…' : 'Sign out'}</button>
        </div>
      </dialog>
      <dialog ref={dialog} className="account-modal" aria-label="Sign in" onClose={() => {
        setMessage('')
        if (wishlist && !canView) void navigate('/', { replace: true })
      }}>
        <button className="account-close" aria-label="Close" onClick={() => dialog.current?.close()}>×</button>
        {state === 'denied' && <>
          <p>This account does not have access.</p>
          <p>To switch accounts, sign out at <a href="https://auth.vincentkle.com/" target="_blank" rel="noopener noreferrer">Vincent Auth</a> first.</p>
        </>}
        {state === 'error' && <p>Could not verify your account. <button onClick={() => permission.refetch()}>Retry</button></p>}
        {message && <p role="alert">{message}</p>}
        {!canView && <button className="google-login" disabled={busy} onClick={login}>
          <GoogleLogo />
          Continue with Vincent Auth
        </button>}
      </dialog>
    </Account.Provider>
  )
}

export function WishlistAccess({ children, loading }: { children: ReactNode; loading: ReactNode }) {
  const { state } = useContext(Account)
  if (state === 'loading') return loading
  return state === 'owner' || state === 'viewer' ? children : null
}

export function OwnerOnly({ children, loading }: { children: ReactNode; loading?: ReactNode }) {
  const { state } = useContext(Account)
  if (state === 'loading') return loading ?? null
  return state === 'owner' ? children : null
}

function GoogleLogo() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.6 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.94a5.08 5.08 0 0 1-2.2 3.34v2.77h3.56c2.09-1.92 3.3-4.76 3.3-8.12Z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.55-2.76c-.99.66-2.25 1.05-3.73 1.05-2.86 0-5.29-1.93-6.16-4.53H2.17v2.84A11 11 0 0 0 12 23Z"/>
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.17a11 11 0 0 0 0 9.88Z"/>
      <path fill="#EA4335" d="M12 5.37c1.62 0 3.07.56 4.21 1.65l3.15-3.15A10.58 10.58 0 0 0 12 1a11 11 0 0 0-9.83 6.06L5.84 9.9C6.71 7.3 9.14 5.37 12 5.37Z"/>
    </svg>
  )
}

export function AccountButton({ beforeAction }: { beforeAction?: () => void }) {
  const { state, act, busy } = useContext(Account)
  return <button type="button" className="account-action" disabled={busy || state === 'loading'}
    onClick={() => { beforeAction?.(); act() }}>
    <GoogleLogo />
    {state === 'guest' || state === 'loading' ? 'Sign in' : 'Sign out'}
  </button>
}
