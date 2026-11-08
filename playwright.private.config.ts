import {defineConfig,devices} from '@playwright/test';
import {assertLocalIntegration} from './tests/local-environment.ts';
try{process.loadEnvFile('.env.local');}catch{}
assertLocalIntegration();
export default defineConfig({
 testDir:'./tests/integration',outputDir:'./test-results/private',workers:1,fullyParallel:false,timeout:180000,expect:{timeout:15000},reporter:'list',
 use:{baseURL:'http://127.0.0.1:3001',actionTimeout:15000,trace:'off',screenshot:'off',video:'off'},
 webServer:{command:'node scripts/local-v3.mjs dev --payments-disabled',url:'http://127.0.0.1:3001/es',reuseExistingServer:true,timeout:120000},
 projects:[{name:'private-desktop',use:{...devices['Desktop Chrome'],channel:'chrome'}},{name:'private-mobile',use:{...devices['iPhone 13'],defaultBrowserType:'chromium',channel:'chrome'}},{name:'private-webkit-navigation',testMatch:['navigation.spec.ts','admin-clarity.spec.ts','student-price.spec.ts'],use:{...devices['iPhone 13'],browserName:'webkit'}}],
});
