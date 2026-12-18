import { describe, expect, it } from "vitest";

describe("store", () => {
  it("initializes the redux-persist store without throwing", async () => {
    // Regression test: redux-persist/lib/storage's CJS default export was
    // getting double-wrapped by Vite's dependency pre-bundler after the
    // Vite 8 bump, so `storage.getItem` didn't exist and persistStore()
    // threw at webview load time, leaving the sidebar permanently blank.
    const { persistor } = await import("./store");

    expect(persistor).toBeDefined();
  });
});
