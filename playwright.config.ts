import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4175/wangdao-408-learning/",
    launchOptions: { executablePath: process.env.CHROMIUM },
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4175 --strictPort",
    url: "http://127.0.0.1:4175/wangdao-408-learning/",
    reuseExistingServer: !process.env.CI,
  },
});

