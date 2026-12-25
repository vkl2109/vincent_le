alter table public.wishlist_items
  add column price_cents integer check (price_cents >= 0);

grant insert (price_cents), update (price_cents)
  on public.wishlist_items to authenticated;
