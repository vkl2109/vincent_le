import { useId } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { wishlist, type Item, type WishInput } from '../data';

export function useWishlist() {
  const client = useQueryClient();
  // Private lists live only for this authorized view, even if an earlier write finishes late.
  const key = ['wishlist', useId()] as const;
  const list = useQuery({ queryKey: key, queryFn: wishlist.list, gcTime: 0 });
  async function updateCache(update: (items: Item[]) => Item[]) {
    await client.cancelQueries({ queryKey: key });
    client.setQueryData<Item[]>(key, (items) => items && update(items));
  }
  const write = useMutation({
    mutationFn: ({ id, values }: { id?: string; values: WishInput }) =>
      id ? wishlist.update(id, values) : wishlist.create(values),
    onSuccess: (saved, { id }) =>
      updateCache((items) =>
        id ? items.map((item) => (item.id === id ? saved : item)) : [saved, ...items],
      ),
  });
  const deletion = useMutation({
    mutationFn: wishlist.remove,
    onSuccess: (_, id) => updateCache((items) => items.filter((item) => item.id !== id)),
  });
  const denied = [list.error, write.error, deletion.error].some(
    (error) => error && 'status' in error && (error.status === 401 || error.status === 403),
  );
  return { list, write, deletion, denied, busy: write.isPending || deletion.isPending };
}
