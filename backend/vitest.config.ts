import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    env: {
      DATABASE_URL: "file:./test.db",
      JWT_SECRET: "vitest-secret-key",
      NODE_ENV: "test",
    },
    fileParallelism: false,
  },
});

