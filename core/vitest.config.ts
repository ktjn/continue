import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Preserve Vitest 4 behavior: many existing tests manage mock
    // state explicitly (resetAllMocks/restoreAllMocks in afterEach)
    // rather than relying on Vitest 5's new clearMocks-before-each.
    clearMocks: false,
    globalSetup: "./test/vitest.global-setup.ts",
    setupFiles: "./test/vitest.setup.ts",
    fileParallelism: false,
    include: ["**/*.vitest.ts"],
  },
});
