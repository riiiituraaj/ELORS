import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 45000,
  workers: 1,
  use: {
    baseURL: process.env.BASE_URL || "http://127.0.0.1:3042",
    channel: process.env.PW_CHANNEL || "chrome",
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
    viewport: { width: 1366, height: 850 },
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
  },
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: "npm run start -- -H 127.0.0.1 -p 3042",
        url: "http://127.0.0.1:3042",
        env: { ELORS_REQUEST_WEBHOOK: "" },
        reuseExistingServer: false,
      },
});
