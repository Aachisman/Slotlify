import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    // Runs once before all tests: builds a fresh test database.
    globalSetup: "./tests/globalSetup.js",
    // Runs before each test file: points the app at the test database.
    setupFiles: ["./tests/setup.js"],
    // API tests share one database, so test files run one at a time.
    fileParallelism: false,
    coverage: {
      provider: "v8",
      include: ["src/**/*.js"],
      exclude: ["src/index.js", "src/db/seed.js"],
      reporter: ["text", "lcov"],
    },
  },
});
