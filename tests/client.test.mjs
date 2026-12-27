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
import { MemoryRouter } from "react-router";
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
import { createElement as h, act } from "react";
import { createRoot } from "react-dom/client";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const endpoint = "http://127.0.0.1:59999/functions/v1/api/";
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
