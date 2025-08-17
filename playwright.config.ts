import { defineConfig } from '@playwright/test';

const external = process.env.E2E_EXTERNAL_SERVERS === '1';

export default defineConfig({
  testDir: './e2e',
  timeout: 90_000,
  workers: 1,
  use: {
    baseURL: 'http://localhost:8080',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: external
    ? []
    : [
        {
          // Use dev server to enable /api proxy to backend
          command: 'npm run dev',
          url: 'http://localhost:8080',
          reuseExistingServer: false,
          timeout: 120_000,
          stdout: 'pipe',
          stderr: 'pipe',
        },
        {
          command: 'node server/index.js',
          url: 'http://localhost:3001/api/health',
          reuseExistingServer: false,
          timeout: 120_000,
          stdout: 'pipe',
          stderr: 'pipe',
        },
      ],
});
