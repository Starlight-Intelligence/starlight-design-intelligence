import { fileURLToPath } from "node:url";
import { defineConfig } from "@playwright/test";

const url = "http://127.0.0.1:3187";

export default defineConfig({
  testDir: ".",
  testMatch: "**/*.e2e.ts",
  workers: 1,
  use: { baseURL: url, trace: "retain-on-failure" },
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3187",
    cwd: fileURLToPath(new URL("../", import.meta.url)),
    url,
  },
});
