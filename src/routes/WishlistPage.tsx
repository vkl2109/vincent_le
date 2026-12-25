import { useEffect, useRef, useState } from 'react'
import { db } from '../auth'
import { OwnerOnly } from '../components/Account'
import './wishlist.css'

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
  return <OwnerOnly>
    <section className="wishlist">
      <title>Wishlist · Vincent Le</title>
      <Items />
    </section>
  </OwnerOnly>
}

function Items() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [formError, setFormError] = useState('')

  function openEditor(item: Item | null) {
    setEdit(item)
    setFormError('')
    setError('')
    dialog.current?.showModal()
  }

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
    if (!name) return setFormError('Enter an item name.')
    if (raw && !url) return setFormError('Use a valid http or https shopping link without credentials.')
    const values = { name, shopping_url: url?.href ?? null, notes: String(fields.get('notes')).trim() }
    setBusy(true)
    const table = db.from('wishlist_items')
    const result = await (edit ? table.update(values).eq('id', edit.id) : table.insert(values)).select().single<Item>()
    setBusy(false)
    if (result.error) return setFormError('Could not save the item. Please try again.')
    const saved = result.data
    setItems(list => edit ? list!.map(i => i.id === edit.id ? saved : i) : [saved, ...list!])
    dialog.current?.close()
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
    <div className="wish-row">
      <h1>Wishlist</h1>
      <button className="add-wish" aria-label="Add item" aria-haspopup="dialog" disabled={busy}
        onClick={() => openEditor(null)}>
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M4 12h16M12 4v16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </div>
    <dialog ref={dialog} className="item-modal" aria-labelledby="item-title"
      onCancel={e => { if (busy) e.preventDefault() }}
      onClose={e => { e.currentTarget.querySelector('form')?.reset(); setEdit(null); setFormError('') }}>
      <form key={edit?.id ?? 'new'} onSubmit={e => { e.preventDefault(); void save(e.currentTarget) }}>
        <fieldset disabled={busy} className="wish-panel">
          <h2 id="item-title">{edit ? 'Edit item' : 'Add item'}</h2>
          <label>Item name<input name="name" required maxLength={160} defaultValue={edit?.name} /></label>
          <label>Shopping link (optional)<input name="url" type="url" placeholder="https://" maxLength={4096} defaultValue={edit?.shopping_url ?? ''} /></label>
          <label>Notes (optional)<textarea name="notes" rows={2} maxLength={2000} defaultValue={edit?.notes} /></label>
          {formError && <p role="alert">{formError}</p>}
          <div>
            <button className="primary">{edit ? 'Save changes' : 'Add item'}</button>
            <button type="button" onClick={() => dialog.current?.close()}>Cancel</button>
          </div>
        </fieldset>
      </form>
    </dialog>
    {error && <p role="alert">{error}</p>}
    {items.map(item => {
      const link = shoppingLink(item.shopping_url ?? '')
      return <article className="wish-row" key={item.id}>
        <div>
          <h2>{item.name}</h2>
          {link && <a href={link.href} target="_blank" rel="noopener noreferrer">{link.hostname} ↗</a>}
          {item.notes && <p>{item.notes}</p>}
        </div>
        <div>
          <button disabled={busy} onClick={() => openEditor(item)}>Edit</button>
          <button disabled={busy} onClick={() => remove(item)}>Delete</button>
        </div>
      </article>
    })}
  </>
}
