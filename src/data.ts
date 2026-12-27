import type { operations } from "./api.generated";
import { api } from "./api";

export const ownerAccess = () => api.GET("/vincent/owner");

export type Item = operations["get_vincent_wishlist"]["responses"][200]["content"]["application/json"][number];
type WishInput = operations["post_vincent_wishlist"]["requestBody"]["content"]["application/json"];

export const wishlist = {
  list: () => api.GET("/vincent/wishlist"),
  create: (body: WishInput) => api.POST("/vincent/wishlist", { body }),
  update: (id: string, body: WishInput) =>
    api.PATCH("/vincent/wishlist/{id}", { params: { path: { id } }, body }),
  remove: (id: string) => api.DELETE("/vincent/wishlist/{id}", { params: { path: { id } } }),
};
