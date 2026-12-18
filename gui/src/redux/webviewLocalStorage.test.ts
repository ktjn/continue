import { describe, expect, it } from "vitest";
import { webviewLocalStorage } from "./webviewLocalStorage";

describe("webviewLocalStorage", () => {
  it("round-trips values through getItem/setItem", async () => {
    await webviewLocalStorage.setItem("foo", "bar");
    await expect(webviewLocalStorage.getItem("foo")).resolves.toBe("bar");
  });

  it("returns null for a missing key", async () => {
    await expect(webviewLocalStorage.getItem("does-not-exist")).resolves.toBe(
      null,
    );
  });

  it("removes a value", async () => {
    await webviewLocalStorage.setItem("baz", "qux");
    await webviewLocalStorage.removeItem("baz");
    await expect(webviewLocalStorage.getItem("baz")).resolves.toBe(null);
  });
});
