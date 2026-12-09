import { defineConfig } from '@playwright/test';

const remote = process.env.SITE_URL;
const port = process.env.PLAYWRIGHT_PORT || '4174';
const local = 'http://127.0.0.1:' + port + '/portfolio/';
if (remote && !remote.startsWith('https://')) throw new Error('SITE_URL 須使用 HTTPS。');

export default defineConfig({
  testDir: 'tests',
  reporter: process.env.CI ? [['line'], ['html', { open: 'never' }]] : 'list',
  workers: 2,
  use: {
    baseURL: remote ? new URL(remote.replace(/\/?$/, '/')).href : local,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    channel: process.env.BROWSER_CHANNEL || 'chrome'
  },
  webServer: remote ? undefined : {
    command: 'node scripts/preview.mjs',
    env: { PREVIEW_PREFIX: '/portfolio', PREVIEW_PORT: port },
    url: local,
    reuseExistingServer: false
  }
});
