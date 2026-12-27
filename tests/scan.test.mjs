import { expect, test, vi, afterEach } from "vitest";
import { routeScanLogin } from "../src/scanReturn";
afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
});
test("SandyScan forwards only a PKCE code and only for an initiated login", () => {
  const replace = vi.fn();
  const location = {
    origin: "https://vincentkle.com",
    pathname: "/sandyscan-login",
    hash: "#" + "a".repeat(43),
    replace,
  };
  vi.stubGlobal("location", location);
  vi.stubGlobal("document", { referrer: "https://example.org/" });
  routeScanLogin();
  expect(replace).not.toHaveBeenCalled();
  vi.stubGlobal("document", { referrer: "https://sandyscan.vercel.app/" });
  routeScanLogin();
  expect(
    new URL(replace.mock.calls[0][0]).searchParams.get("code_challenge"),
  ).toBe("a".repeat(43));
  location.pathname = "/";
  location.search = "?code=abc&next=https://example.org";
  routeScanLogin();
  expect(replace).toHaveBeenLastCalledWith(
    expect.objectContaining({ href: "https://sandyscan.vercel.app/?code=abc" }),
  );
  routeScanLogin();
  expect(replace).toHaveBeenCalledTimes(2);
});
