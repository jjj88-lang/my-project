import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
    // Lets tests import server modules that are marked `import "server-only"`.
    conditions: ["react-server"],
  },
  ssr: { resolve: { conditions: ["react-server"] } },
  test: {
    environment: "node",
    include: ["test/**/*.test.ts"],
    testTimeout: 30_000,
    hookTimeout: 60_000,
    // Integration tests use the embedded database in memory; nothing touches disk or the network.
    env: { PGLITE_DIR: "memory", APP_SECRET: "test-secret-test-secret-test-secret-0000", NEXT_PUBLIC_SITE_URL: "http://localhost:3000" },
  },
});
