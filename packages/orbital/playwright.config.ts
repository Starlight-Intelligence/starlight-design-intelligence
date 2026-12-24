import { defineConfig, devices } from '@playwright/test'

const port = 4317
// The whole browser, because it spaces letters the way visitors see them. The small one that comes
// with the tests rounds their widths, and then every picture is a little off.
const browser = { channel: 'chromium', launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } }

export default defineConfig({
  testDir: 'e2e',
  outputDir: 'e2e/.results',
  fullyParallel: true,
  timeout: 90_000,
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['json', { outputFile: 'e2e/.report/report.json' }]],
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure', ...browser },
  webServer: { command: 'node scripts/serve.mjs', url: `http://localhost:${port}/company/`, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'tablet', use: { ...devices['iPad (gen 7)'], defaultBrowserType: 'chromium' }, testMatch: /look/ },
    { name: 'phone', use: { ...devices['Pixel 7'] }, testIgnore: /parts|gallery/ },
    { name: 'still', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, contextOptions: { reducedMotion: 'reduce' } }, testMatch: /still/ },
  ],
})
