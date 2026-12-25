import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import './wishlist.css'

const db = createClient(
  'https://qpygzecioddopfvegved.supabase.co',
  'sb_publishable_r92CQdpKynSqAXttzry2oQ_0agpWROd',
  { auth: { flowType: 'pkce', storageKey: 'vincent-wishlist' } },
)

type Item = { id: string; name: string; shopping_url: string | null; notes: string }

function shoppingLink(value: string) {
  try {
    const url = new URL(value)
    if (['http:', 'https:'].includes(url.protocol) && !url.username && !url.password && url.href.length <= 4096)
      return url
  } catch { /* Invalid URL */ }
  return null
}

export function WishlistPage() {
  const [state, setState] = useState<'loading' | 'guest' | 'owner' | 'denied' | 'error'>('loading')
  useEffect(() => {
    let active = true
    let version = 0
    const { data } = db.auth.onAuthStateChange((event, session) => {
      const check = ++version
      if (!session) {
        setState('guest')
        return
      }
      if (event !== 'TOKEN_REFRESHED') setState('loading')
      // Run outside the auth callback so the session lock is released first.
      setTimeout(async () => {
        if (!active || version !== check) return
        const result = await db.rpc('is_wishlist_owner')
        if (active && version === check)
          setState(result.error ? 'error' : result.data === true ? 'owner' : 'denied')
      }, 0)
    })
    return () => { active = false; data.subscription.unsubscribe() }
  }, [])

  async function login() {
    const { error } = await db.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: location.origin + '/wishlist', queryParams: { prompt: 'select_account' } },
    })
    if (error) setState('error')
  }

  return (
    <section className="wishlist">
      <title>Wishlist · Vincent Le</title>
      <div className="wish-row">
        <h1>Wishlist</h1>
        {state === 'owner' && <button onClick={async () => {
          const { error } = await db.auth.signOut({ scope: 'local' })
          if (error) setState('error')
        }}>Sign out</button>}
      </div>
      {state === 'loading' ? <p>Checking access…</p> : state === 'owner' ? <Items /> : (
        <div className="wish-panel">
          <p>{state === 'denied' ? 'This account does not have access.' :
            state === 'error' ? 'Could not verify access. Please try again.' : 'Sign in to view your private wishlist.'}</p>
          <button className="primary" onClick={login}>Continue with Google</button>
        </div>
      )}
    </section>
  )
}

function Items() {
  const [items, setItems] = useState<Item[] | null>(null)
  const [edit, setEdit] = useState<Item | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    db.from('wishlist_items').select('*').order('created_at', { ascending: false }).then(result => {
      if (!active) return
      if (result.error) setError('Could not load items. Refresh to try again.')
      else setItems(result.data)
    })
    return () => { active = false }
  }, [])

  async function save(form: HTMLFormElement) {
    const fields = new FormData(form)
    const name = String(fields.get('name')).trim()
    const raw = String(fields.get('url')).trim()
    const url = shoppingLink(raw)
    if (!name) return setError('Enter an item name.')
    if (raw && !url) return setError('Use a valid http or https shopping link without credentials.')
    const values = { name, shopping_url: url?.href ?? null, notes: String(fields.get('notes')).trim() }
    setBusy(true)
    const table = db.from('wishlist_items')
    const result = await (edit ? table.update(values).eq('id', edit.id) : table.insert(values)).select().single<Item>()
    setBusy(false)
    if (result.error) return setError('Could not save the item. Please try again.')
    const saved = result.data
    setItems(list => edit ? list!.map(i => i.id === edit.id ? saved : i) : [saved, ...list!])
    form.reset()
    setEdit(null)
    setError('')
  }

  async function remove(item: Item) {
    if (!confirm('Delete “' + item.name + '”?')) return
    setBusy(true)
    const result = await db.from('wishlist_items').delete().eq('id', item.id).select('id').single()
    setBusy(false)
    if (result.error) return setError('Could not delete the item. Please try again.')
    setItems(list => list!.filter(i => i.id !== item.id))
    if (edit?.id === item.id) setEdit(null)
    setError('')
  }

  if (!items) return <p role="status">{error || 'Loading items…'}</p>
  return <>
    <form key={edit?.id ?? 'new'} onSubmit={e => { e.preventDefault(); void save(e.currentTarget) }}>
      <fieldset disabled={busy} className="wish-panel">
        <label>Item name<input name="name" required maxLength={160} defaultValue={edit?.name} /></label>
        <label>Shopping link (optional)<input name="url" type="url" placeholder="https://" maxLength={4096} defaultValue={edit?.shopping_url ?? ''} /></label>
        <label>Notes (optional)<textarea name="notes" rows={2} maxLength={2000} defaultValue={edit?.notes} /></label>
        <div>
          <button className="primary">{edit ? 'Save changes' : 'Add item'}</button>
          {edit && <button type="button" onClick={() => { setEdit(null); setError('') }}>Cancel</button>}
        </div>
      </fieldset>
    </form>
    {error && <p role="alert">{error}</p>}
    <p>{items.length === 0 ? 'Your wishlist is empty.' : items.length + (items.length === 1 ? ' item' : ' items')}</p>
    {items.map(item => {
      const link = shoppingLink(item.shopping_url ?? '')
      return <article className="wish-row" key={item.id}>
        <div>
          <h2>{item.name}</h2>
          {link && <a href={link.href} target="_blank" rel="noopener noreferrer">{link.hostname} ↗</a>}
          {item.notes && <p>{item.notes}</p>}
        </div>
        <div>
          <button disabled={busy} onClick={() => {
            setEdit(item)
            setError('')
            document.querySelector<HTMLInputElement>('.wishlist input')?.form?.scrollIntoView({ block: 'center' })
          }}>Edit</button>
          <button disabled={busy} onClick={() => remove(item)}>Delete</button>
        </div>
      </article>
    })}
  </>
}
