create table public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 160),
  shopping_url text check (length(shopping_url) <= 4096 and shopping_url ~ '^https?://[^[:space:]/?#]+[^[:space:]]*$'),
  notes text not null default '' check (length(notes) <= 2000),
  created_at timestamptz not null default now()
);

alter table public.wishlist_items enable row level security;
revoke all on public.wishlist_items from public, anon, authenticated;
grant select, delete, insert (name, shopping_url, notes), update (name, shopping_url, notes)
  on public.wishlist_items to authenticated;

create function public.is_wishlist_owner() returns boolean
language sql stable security invoker set search_path = ''
as $$
  select coalesce(auth.uid() = '34c155dc-6362-4f69-b923-c6a2f6d1679b'::uuid
    and lower(auth.jwt()->>'email') = 'vincentle2021@gmail.com', false);
$$;
revoke all on function public.is_wishlist_owner() from public, anon;
grant execute on function public.is_wishlist_owner() to authenticated;

create policy wishlist_owner on public.wishlist_items for all to authenticated
  using ((select public.is_wishlist_owner()))
  with check ((select public.is_wishlist_owner()));
