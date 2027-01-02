import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeAll, afterAll, afterEach, expect, test } from "vitest";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { screen } from "@testing-library/dom";
const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
import { api } from "../src/api.ts";
import { db } from "../src/auth.ts";
import { AccountProvider, OwnerOnly } from "../src/components/Account.tsx";
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from "@tanstack/react-router";
function MemoryRouter({ initialEntries = ["/"], children }) {
  const root = createRootRoute({ component: () => children });
  const routeTree = root.addChildren(["/", "/wishlist", "/submit"].map(path =>
    createRoute({ getParentRoute: () => root, path })));
  return h(RouterProvider, { router: createRouter({
    routeTree, history: createMemoryHistory({ initialEntries }),
  }) });
}
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
import { createElement as h, act } from "react";
import { createRoot } from "react-dom/client";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const endpoint = "http://127.0.0.1:59998/";
test.each([
  "GET vincent/owner",
  "GET vincent/wishlist",
  "POST vincent/wishlist",
  "PATCH vincent/wishlist/fixture",
  "DELETE vincent/wishlist/fixture",
])("%s propagates denied access", async (key) => {
  const [method, path] = key.split(" ");
  let received = false;
  server.use(
    http.all(endpoint + path, ({ request }) => {
      received = request.method === method;
      return HttpResponse.json({ error: "Forbidden" }, { status: 403 });
    }),
  );
  const result = await api[method]("/" + path.replace("/fixture", "/{id}"), { params: { path: { id: "fixture" } } });
  expect(received).toBe(true);
  expect(result.response.status).toBe(403);
  expect(result.data).toBeUndefined();
});
test("access failure keeps private content hidden", async () => {
  const root = createRoot(
    document.body.appendChild(document.createElement("main")),
  );
  const previous = db.auth.onAuthStateChange;
  db.auth.onAuthStateChange = (callback) => {
    callback("INITIAL_SESSION", { user: { id: "test" } });
    return { data: { subscription: { unsubscribe() {} } } };
  };
  server.use(
    http.get(endpoint + "vincent/owner", () =>
      HttpResponse.json({ error: "offline" }, { status: 503 }),
    ),
  );
  try {
    await act(async () =>
      root.render(
        h(QueryClientProvider, { client: new QueryClient() },
        h(
          MemoryRouter,
          { initialEntries: ["/wishlist"] },
          h(
            AccountProvider,
            null,
            h(OwnerOnly, { loading: "Loading" }, "Secret"),
          ),
        ),
        ),
      ),
    );
    await screen.findByText(/verify/i);
    expect(screen.queryByText("Secret")).toBeNull();
  } finally {
    await act(async () => root.unmount());
    db.auth.onAuthStateChange = previous;
  }
});

test("account changes discard private lists and the old permission", async () => {
  const client = new QueryClient();
  const root = createRoot(document.body.appendChild(document.createElement("main")));
  const previous = db.auth.onAuthStateChange;
  let emit;
  db.auth.onAuthStateChange = callback => {
    emit = id => callback("SIGNED_IN", { user: { id } });
    emit("first");
    return { data: { subscription: { unsubscribe() {} } } };
  };
  let allowed = true;
  server.use(http.get(endpoint + "vincent/owner", () => HttpResponse.json(allowed)));
  try {
    await act(async () => root.render(h(QueryClientProvider, { client }, h(MemoryRouter, null, h(AccountProvider, null, h(OwnerOnly, { loading: "Loading" }, "Secret"))))));
    await screen.findByText("Secret");
    client.setQueryData(["wishlist", "private"], ["First user"]);
    allowed = false;
    await act(async () => emit("second"));
    expect(screen.queryByText("Secret")).toBeNull();
    expect(client.getQueryData(["wishlist", "private"])).toBeUndefined();
    expect(client.getQueryData(["access", "first"])).toBeUndefined();
  } finally {
    await act(async () => root.unmount());
    db.auth.onAuthStateChange = previous;
    client.clear();
  }
});
