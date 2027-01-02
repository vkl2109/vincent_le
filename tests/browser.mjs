import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createServer } from "vite";
import { endpoints } from "./inventory.mjs";
const seen = new Set(),
  errors = [];
const id = "11111111-1111-4111-8111-111111111111";
const exp = Math.floor(Date.now() / 1000) + 3600;
const session = {
  user: {
    id,
    email: "fixture@example.test",
    app_metadata: {},
    user_metadata: {},
    aud: "authenticated",
    role: "authenticated",
  },
  access_token:
    "eyJhbGciOiJIUzI1NiJ9." +
    Buffer.from(JSON.stringify({ sub: id, exp })).toString("base64url") +
    ".YWJj",
  refresh_token: "fixture",
  expires_at: exp,
  token_type: "bearer",
};
const server = await createServer({
  mode: "test",
  envDir: false,
  define: {
    "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify("fixture"),
  },
  server: { host: "127.0.0.1", port: 0, hmr: false },
});
let browser, page;
try {
  await server.listen();
  const origin = server.resolvedUrls.local[0].replace(/\/$/, "");
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });
  page = await browser.newPage({ serviceWorkers: "block" });
  page.setDefaultTimeout(12000);
  page.on("pageerror", (err) => errors.push(String(err)));
  const find = (s) => page.locator(s);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  const calls = [];
  let viewer = false, denied = false,
    fail = false;
  await page.route("**/*", async (route) => {
    const req = route.request(),
      url = new URL(req.url()),
      method = req.method();
    if (url.hostname === "images.example.com") {
      if (url.pathname === "/missing.jpg")
        return route.fulfill({ status: 404 });
      if (url.pathname === "/book.jpg" && !req.headers().authorization && !req.headers().referer)
        return route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"/>' });
      return route.abort();
    }
    if (url.origin === origin) return route.continue();
    if (url.origin !== "https://api.vincentkle.com")
      return route.abort();
    const headers = {
      "access-control-allow-origin": "*",
      "access-control-allow-headers":
        req.headers()["access-control-request-headers"] || "*",
      "access-control-allow-methods": "POST, GET, PATCH, DELETE, OPTIONS",
    };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const path = url.pathname.slice(1);
    const key = method + " " + path.replace("/" + id, "/:id");
    try {
      assert.ok(endpoints.has(key), key);
      assert.equal(
        req.headers().authorization,
        "Bearer " + session.access_token,
      );
      const data = req.postDataJSON() ?? {};
      calls.push({ key, data });
      if (fail === "revoked" && method === "DELETE")
        return route.fulfill({ headers, status: 403, json: { error: "denied" } });
      const json = await respond(key, data);
      if (fail === key)
        return route.fulfill({
          headers,
          json: { error: "offline" },
          status: 503,
        });
      seen.add(key);
      return route.fulfill({ headers, json });
    } catch (error) {
      errors.push(String(error));
      return route.fulfill({ headers, status: 500, json: {} });
    }
  });
  const access = "vincent/owner",
    list = "vincent/wishlist";
  let rows = [];
  async function respond(key, data) {
    if (key === "GET " + access) return viewer ? "viewer" : !denied;
    if (key === "GET " + list) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return rows;
    }
    if (key === "POST " + list || key === "PATCH " + list + "/:id") {
      assert.deepEqual(data, {
        name: key.startsWith("POST") ? "Book" : "Edited",
        price_cents: 1250,
        notes: "",
        shopping_url: key.startsWith("POST") ? "https://shop.example.com/book?tracking=1#details" : "https://shop.example.com/missing",
      });
      const image_url = key.startsWith("POST")
        ? "https://images.example.com/book.jpg" : "https://images.example.com/missing.jpg";
      return (rows[0] = { ...data, id, image_url });
    }
    if (key === "DELETE " + list + "/:id") return rows.pop();
    // VIDEO_API
    throw Error(key);
  }
  await page.goto(origin + "/portfolio");
  await find('footer a[href="https://auth.vincentkle.com/account"]').waitFor();
  await find('[aria-label="SandyScan links"] a[href="https://sandyscan.vercel.app/"]').waitFor();
  await page.goto(origin + "/wishlist");
  const client = "2ffef569-0972-4c39-bf14-217b9c403a9d";
  const authorize = "https://auth.vincentkle.com/login";
  await page.route(authorize + "**", (route) =>
    route.fulfill({ body: "Consent" }),
  );
  async function begin() {
    const [request] = await Promise.all([
      page.waitForRequest(authorize + "**"),
      page
        .getByRole("dialog")
        .getByRole("button", { name: "Sign in", exact: true })
        .click(),
    ]);
    await page.waitForURL(authorize + "**");
    const params = new URL(request.url()).searchParams;
    assert.equal(params.get("redirect_uri"), origin + "/wishlist");
    assert.equal(params.get("client_id"), client);
    assert.equal(params.get("scope"), "openid email offline_access");
    assert.equal(params.get("code_challenge_method"), "S256");
    assert.ok(params.get("state") && params.get("nonce"));
    return params;
  }
  let grants = 0;
  const params = await begin();
  await page.route("https://auth.vincentkle.com/token", async (route) => {
    const body = new URLSearchParams(route.request().postData());
    assert.equal(body.get("client_id"), client);
    assert.equal(body.has("client_secret"), false);
    const headers = { "access-control-allow-origin": origin };
    grants++;
    if (body.get("grant_type") === "refresh_token") {
      assert.equal(body.get("refresh_token"), "fixture");
      return route.fulfill({
        headers,
        json: { ...session, expires_in: 3600, refresh_token: "rotated" },
      });
    }
    assert.equal(body.get("code"), "fixture");
    assert.equal(
      createHash("sha256")
        .update(body.get("code_verifier"))
        .digest("base64url"),
      params.get("code_challenge"),
    );
    const part = (obj) =>
      Buffer.from(JSON.stringify(obj)).toString("base64url");
    const claims = {
      sub: id,
      aud: client,
      nonce: params.get("nonce"),
      exp,
      iat: exp - 3600,
      iss: "https://qpygzecioddopfvegved.supabase.co/auth/v1",
    };
    const id_token = part({ alg: "ES256" }) + "." + part(claims) + ".YWJj";
    return route.fulfill({
      headers,
      json: { ...session, id_token, expires_in: 30 },
    });
  });
  await page.goto(origin + "/wishlist?code=fixture&state=" + params.get("state"));
  await find('[aria-label="Loading wishlist"]').waitFor();
  assert.equal(page.url(), origin + "/wishlist");
  await click("Add item");
  assert.equal(grants, 2);
  await find("[name=name]").fill("Book");
  await find("[name=price]").fill("12.50");
  await find("[name=url]").fill("https://shop.example.com/book?tracking=1#details");
  fail = "POST " + list;
  await find("dialog[open] button.primary").click();
  await page.getByText(/Could not save/).waitFor();
  fail = false;
  await find("dialog[open] button.primary").click();
  const thumbnail = find(".wish-image");
  await page.waitForFunction(() => document.querySelector(".wish-image")?.naturalWidth > 0);
  for (const width of [375, 1024]) {
    await page.setViewportSize({ width, height: 800 });
    const image = await thumbnail.boundingBox();
    const title = await find(".wish-card h2").boundingBox();
    assert.ok(image.x + image.width <= title.x && title.x + title.width <= width);
  }
  await click("Edit Book");
  await find("[name=url]").fill("https://shop.example.com/missing");
  await find("[name=name]").fill("Edited");
  await click("Save changes");
  await find(".wish-card a[href$='/missing']").waitFor();
  await thumbnail.waitFor({ state: "detached" });
  fail = "revoked";
  await click("Delete Edited");
  await click("Delete");
  await page.getByText(/Wishlist access expired/).waitFor();
  assert.equal(await find('[aria-label="Edit Edited"]').count(), 0);
  fail = false;
  await click("Check access");
  await click("Delete Edited");
  await click("Delete");
  await find('[aria-label="Edit Edited"]').waitFor({ state: "detached" });
  assert.equal(rows.length, 0);
  fail = "GET " + list;
  await page.reload();
  await page.getByText(/Could not load items/).waitFor();
  fail = false;
  await click("Retry");
  await find('[aria-label="Add item"]:enabled').waitFor();
  denied = true;
  const reads = calls.filter((c) => c.key === "GET " + list).length;
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(await find('[aria-label="Add item"]:enabled').count(), 0);
  assert.equal(calls.filter((c) => c.key === "GET " + list).length, reads);
  denied = false;

  viewer = true;
  rows = [{ id, name: "Visible book", notes: "Gift", shopping_url: "https://shop.example.com/book", image_url: null, price_cents: 1250 }];
  const beforeViewer = calls.length;
  await page.reload();
  await page.getByText("Visible book").waitFor();
  await find(".wish-card a[href='https://shop.example.com/book']").waitFor();
  assert.match(await find(".wish-total").innerText(), /12\.50/);
  assert.equal(await find(".wishlist button, .wishlist dialog, .account-modal[open]").count(), 0);
  assert.ok(calls.slice(beforeViewer).every(({ key }) => key.startsWith("GET ")));
  viewer = false;
  denied = true;
  await page.reload();
  await page.getByText("This account does not have access.").waitFor();
  assert.equal(await find(".wish-card").count(), 0);
  await begin();
  await page.goto(origin + "/wishlist?code=fixture&state=unrelated");
  await page.getByRole("dialog", { name: "Sign in" }).getByText(/Sign-in was cancelled/).waitFor();
  assert.equal(grants, 2);
  assert.equal(await find(".wish-card").count(),0);
  assert.deepEqual(seen, endpoints);
  assert.deepEqual(errors, []);
  console.log("Browser coverage", JSON.stringify([...seen].sort()));
} catch (e) {
  console.error(
    errors,
    await page
      ?.locator("body")
      .innerText({ timeout: 1000 })
      .catch(() => ""),
  );
  throw e;
} finally {
  await browser?.close();
  await server.close();
}
