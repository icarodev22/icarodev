import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  timeout: 45_000,
  fullyParallel: true,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:4174", trace: "off" },
  webServer: {
    command: "node scripts/serve.mjs out",
    env: { PORT: "4174" },
    url: "http://localhost:4174",
    reuseExistingServer: true,
  },
});
