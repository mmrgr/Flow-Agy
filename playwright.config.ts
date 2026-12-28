import { defineConfig } from '@playwright/test'
import fs from 'node:fs'
const exe = process.env.LOCALAPPDATA + '/ms-playwright/chromium-1259/chrome-win64/chrome.exe'
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  workers: 1,
  use: {
    viewport: { width: 1100, height: 940 },
    launchOptions: fs.existsSync(exe) ? { executablePath: exe } : {},
  },
})
