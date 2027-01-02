import { ProductImage } from '../components/ProductImage';
import { useWishlist } from '../hooks/useWishlist';
import { useRef, useState } from 'react';
import type { Item } from '../data';
import { OwnerOnly, WishlistAccess } from '../components/Account';
import './wishlist.css';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function shoppingLink(value: string) {
  try {
    const url = new URL(value);
    if (
      ['http:', 'https:'].includes(url.protocol) &&
      !url.username &&
      !url.password &&
      url.href.length <= 4096
    )
      return url;
  } catch {
    /* Invalid URL */
  }
  return null;
}

function WishlistHeader({ onAdd, busy }: { onAdd?: () => void; busy?: boolean }) {
  return (
    <div className="wish-row">
      <h1>Wishlist</h1>
      <OwnerOnly>
        <button
          className="add-wish"
          aria-label="Add item"
          aria-haspopup="dialog"
          disabled={!onAdd || busy}
          onClick={onAdd}
        >
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 12h16M12 4v16"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </OwnerOnly>
    </div>
  );
}

function WishlistLoading() {
  return (
    <>
      <WishlistHeader />
      <div role="status" aria-label="Loading wishlist" className="wish-skeletons">
        {[62, 48, 74].map((width) => (
          <div className="wish-card" aria-hidden="true" key={width}>
            <div>
              <span style={{ width: width + '%' }} />
              <span className="skeleton-link" />
            </div>
            <div className="wish-row">
              <span className="skeleton-price" />
              <div className="wish-actions">
                <span />
                <span />
              </div>
            </div>
          </div>
        ))}
        <div className="wish-total wish-row" aria-hidden="true">
          <span className="skeleton-price" />
          <span />
        </div>
      </div>
    </>
  );
}

export function WishlistPage() {
  return (
    <section className="wishlist">
      <title>Wishlist · Vincent Le</title>
      <WishlistAccess loading={<WishlistLoading />}>
        <Items />
      </WishlistAccess>
    </section>
  );
}

function Items() {
  const dialog = useRef<HTMLDialogElement>(null);
  const confirmation = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState<Item | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [formError, setFormError] = useState('');

  function openEditor(item: Item | null) {
    setEdit(item);
    setFormError('');
    dialog.current?.showModal();
  }

  const [edit, setEdit] = useState<Item | null>(null);
  const { list, write, deletion, denied, busy } = useWishlist();
  const items = list.data;
  const error = list.isError && (
    <p role="alert">
      Could not load items.{' '}
      <button disabled={list.isFetching} onClick={() => list.refetch()}>
        Retry
      </button>
    </p>
  );

  function save(form: HTMLFormElement) {
    const fields = new FormData(form);
    const name = String(fields.get('name')).trim();
    const raw = String(fields.get('url')).trim();
    const url = shoppingLink(raw);
    if (!name) return setFormError('Enter an item name.');
    if (raw && !url)
      return setFormError('Use a valid http or https shopping link without credentials.');
    const price = String(fields.get('price')).trim();
    if (price && (!/^\d+(\.\d{1,2})?$/.test(price) || Number(price) > 21474836.47))
      return setFormError('Enter a price from 0 to 21,474,836.47 with up to two decimal places.');
    const cents = price ? Math.round(Number(price) * 100) : null;
    const values = {
      name,
      price_cents: cents,
      shopping_url: url?.href ?? null,
      notes: String(fields.get('notes')).trim(),
    };
    write.mutate(
      { id: edit?.id, values },
      {
        onSuccess() {
          dialog.current?.close();
          setEdit(null);
        },
        onError: () => setFormError('Could not save the item. Please try again.'),
      },
    );
  }

  function remove(item: Item) {
    setDeleteError('');
    deletion.mutate(item.id, {
      onSuccess() {
        confirmation.current?.close();
      },
      onError: () => setDeleteError('Could not delete the item. Please try again.'),
    });
  }

  if (denied)
    return (
      <p role="alert">
        Wishlist access expired. <button onClick={() => location.reload()}>Check access</button>
      </p>
    );
  if (!items)
    return error ? (
      <>
        <WishlistHeader />
        {error}
      </>
    ) : (
      <WishlistLoading />
    );
  const total = items.reduce((sum, item) => sum + (item.price_cents ?? 0), 0);
  const missing = items.filter((item) => item.price_cents == null).length;
  return (
    <>
      <WishlistHeader onAdd={() => openEditor(null)} busy={busy} />
      <OwnerOnly>
        <dialog
          ref={dialog}
          className="item-modal"
          aria-labelledby="item-title"
          onCancel={(e) => {
            if (busy) e.preventDefault();
          }}
          onClose={(e) => {
            e.currentTarget.querySelector('form')?.reset();
            setEdit(null);
            setFormError('');
          }}
        >
          <form
            key={edit?.id ?? 'new'}
            onSubmit={(e) => {
              e.preventDefault();
              void save(e.currentTarget);
            }}
          >
            <fieldset disabled={busy} className="wish-panel">
              <h2 id="item-title">{edit ? 'Edit item' : 'Add item'}</h2>
              <label>
                Item name
                <input name="name" required maxLength={160} defaultValue={edit?.name} />
              </label>
              <label>
                Price in USD (optional)
                <input
                  name="price"
                  inputMode="decimal"
                  placeholder="0.00"
                  defaultValue={
                    edit?.price_cents == null ? '' : (edit.price_cents / 100).toFixed(2)
                  }
                />
              </label>
              <label>
                Shopping link (optional)
                <input
                  name="url"
                  type="url"
                  placeholder="https://"
                  maxLength={4096}
                  defaultValue={edit?.shopping_url ?? ''}
                />
              </label>
              <label>
                Notes (optional)
                <textarea name="notes" rows={2} maxLength={2000} defaultValue={edit?.notes} />
              </label>
              {formError && <p role="alert">{formError}</p>}
              <div>
                <button className="primary">{edit ? 'Save changes' : 'Add item'}</button>
                <button type="button" onClick={() => dialog.current?.close()}>
                  Cancel
                </button>
              </div>
            </fieldset>
          </form>
        </dialog>
        <dialog
          ref={confirmation}
          className="item-modal"
          aria-labelledby="delete-title"
          onCancel={(e) => {
            if (busy) e.preventDefault();
          }}
          onClose={() => {
            setPending(null);
            setDeleteError('');
          }}
        >
          <div className="wish-panel">
            <h2 id="delete-title">Delete item?</h2>
            <p>Remove “{pending?.name}” from your wishlist? This can’t be undone.</p>
            {deleteError && <p role="alert">{deleteError}</p>}
            <div className="wish-actions">
              <button disabled={busy} onClick={() => confirmation.current?.close()}>
                Cancel
              </button>
              <button
                className="confirm-delete"
                disabled={busy || !pending}
                onClick={() => pending && remove(pending)}
              >
                {busy ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </dialog>
      </OwnerOnly>
      {error}
      {items.map((item) => {
        const link = shoppingLink(item.shopping_url ?? '');
        return (
          <article className="wish-card" key={item.id}>
            {link && item.image_url && <ProductImage key={item.image_url} src={item.image_url} />}
            <div>
              <h2>{item.name}</h2>
              {link && (
                <a href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.hostname} ↗
                </a>
              )}
              {item.notes && <p>{item.notes}</p>}
            </div>
            <div className="wish-row">
              <strong>
                {item.price_cents == null ? 'No price' : usd.format(item.price_cents / 100)}
              </strong>
              <OwnerOnly>
                <div className="wish-actions">
                  <button
                    title="Edit"
                    aria-label={'Edit ' + item.name}
                    aria-haspopup="dialog"
                    disabled={busy}
                    onClick={() => openEditor(item)}
                  >
                    <svg
                      aria-hidden="true"
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m4 16 12-12a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4" />
                    </svg>
                  </button>
                  <button
                    title="Delete"
                    className="trash"
                    aria-label={'Delete ' + item.name}
                    aria-haspopup="dialog"
                    disabled={busy}
                    onClick={() => {
                      setPending(item);
                      confirmation.current?.showModal();
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="19"
                      height="19"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" />
                    </svg>
                  </button>
                </div>
              </OwnerOnly>
            </div>
          </article>
        );
      })}
      <div className="wish-total" aria-live="polite">
        <div className="wish-row">
          <span>Total</span>
          <strong>{usd.format(total / 100)}</strong>
        </div>
        {missing > 0 && (
          <p>
            Excludes {missing} unpriced {missing === 1 ? 'item' : 'items'}.
          </p>
        )}
      </div>
    </>
  );
}
