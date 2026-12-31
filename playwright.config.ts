import { defineConfig, devices } from '@playwright/test';

const chromium = process.env.CHROMIUM_PATH ? { launchOptions: { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] } } : {};
export default defineConfig({
  testDir: 'e2e',
  // Says how long each one took, so a journey that gets slower shows before it runs out of time.
  reporter: process.env.CI ? 'list' : 'dot',
  use: { baseURL: 'http://localhost:4173' },
  webServer: { command: 'node e2e/serve.mjs', url: 'http://localhost:4173', reuseExistingServer: true },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 763 }, ...chromium } },
    ...(process.env.CI ? [{ name: 'iphone', use: { ...devices['iPhone 14'] } }, { name: 'ipad', use: { ...devices['iPad (gen 7)'] } }] : []),
  ],
});
