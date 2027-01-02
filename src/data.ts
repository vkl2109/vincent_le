import type { operations } from './api.generated';
import { api } from './api';

async function requireData<T>(
  result: Promise<{ data?: T; error?: unknown; response: Response }>,
): Promise<T> {
  const { data, error, response } = await result;
  if (error || data === undefined) {
    throw Object.assign(new Error('Request failed'), { status: response.status });
  }
  return data;
}

export const ownerAccess = () => requireData(api.GET('/vincent/owner'));

export type Item =
  operations['get_vincent_wishlist']['responses'][200]['content']['application/json'][number];
export type WishInput =
  operations['post_vincent_wishlist']['requestBody']['content']['application/json'];

export const wishlist = {
  list: () => requireData(api.GET('/vincent/wishlist')),
  create: (body: WishInput) => requireData(api.POST('/vincent/wishlist', { body })),
  update: (id: string, body: WishInput) =>
    requireData(api.PATCH('/vincent/wishlist/{id}', { params: { path: { id } }, body })),
  remove: (id: string) =>
    requireData(api.DELETE('/vincent/wishlist/{id}', { params: { path: { id } } })),
};
