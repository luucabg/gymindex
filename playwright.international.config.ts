import {defineConfig,devices} from '@playwright/test';
import {assertLocalIntegration} from './tests/local-environment';
assertLocalIntegration();

export default defineConfig({
 testDir:'./tests/integration',
 testMatch:['international.spec.ts','onboarding.spec.ts','registration.spec.ts','saas-billing.spec.ts'],
 workers:1,fullyParallel:false,timeout:150000,expect:{timeout:15000},reporter:'list',
 outputDir:'.local/international-qa',
 use:{baseURL:'http://127.0.0.1:3001',actionTimeout:15000,trace:'off',screenshot:'off',video:'off'},
 webServer:{command:'node scripts/local-v3.mjs script --payments-disabled scripts/international-test-server.mjs',url:'http://127.0.0.1:3001/es',reuseExistingServer:false,timeout:120000},
 projects:[
  {name:'international-desktop',use:{channel:'chrome',viewport:{width:1440,height:1000}}},
  {name:'international-webkit',use:{...devices['iPhone 13'],browserName:'webkit'}},
 ],
});
