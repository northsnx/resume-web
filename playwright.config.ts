import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:39771";

export default defineConfig({
  testDir: "./tests",
  use: { baseURL, channel: process.env.PLAYWRIGHT_CHANNEL },
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 39771",
    url: baseURL,
  },
});
