import {defineConfig,devices} from '@playwright/test';
const baseURL=process.env.QJ_E2E_BASE_URL||'http://127.0.0.1:4173';
const target=new URL(baseURL);
if(!['127.0.0.1','localhost','[::1]'].includes(target.hostname))throw Error('E2E tests only run against a local fixture server.');
export default defineConfig({
 testDir:'./tests/e2e',testMatch:'**/*.spec.ts',fullyParallel:false,workers:1,
 timeout:45_000,expect:{timeout:12_000},retries:process.env.CI?1:0,
 reporter:[['list'],['html',{open:'never',outputFolder:'playwright-report'}]],
 outputDir:'test-results',
 use:{baseURL,trace:'retain-on-failure',screenshot:'only-on-failure',serviceWorkers:'block'},
 projects:[{name:'api',testMatch:'api.spec.ts'},{name:'desktop-chromium',testIgnore:'api.spec.ts',use:{...devices['Desktop Chrome']}},{name:'mobile-chromium',testIgnore:'api.spec.ts',use:{...devices['iPhone 13'],browserName:'chromium'}}],
 webServer:process.env.QJ_E2E_EXTERNAL_SERVER==='1'?undefined:{
  command:'node tests/e2e/seed.mjs && node --import ./scripts/sites-env.mjs ./node_modules/vite/bin/vite.js --host 127.0.0.1 --port 4173 --strictPort',
  url:baseURL,reuseExistingServer:false,timeout:120_000,env:{QJ_E2E:'1'},
 },
});
