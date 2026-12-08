import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir:'./tests', fullyParallel:false,
  use:{baseURL:process.env.SCREENWISE_URL || 'http://127.0.0.1:4173', headless:true, launchOptions:process.env.PLAYWRIGHT_CHROME_PATH?{executablePath:process.env.PLAYWRIGHT_CHROME_PATH}:{}},
  webServer:process.env.SCREENWISE_URL ? undefined : {command:'npm run dev -- --host 127.0.0.1 --port 4173',url:'http://127.0.0.1:4173',reuseExistingServer:!process.env.CI},
});
