import {defineConfig,devices} from '@playwright/test';

const baseURL=process.env.GYMINDEX_PUBLIC_BASE_URL||'http://127.0.0.1:3000';
if(!['http://127.0.0.1:3000','http://127.0.0.1:3001','https://gymindex.app','https://staging.gymindex.app'].includes(baseURL))throw new Error('Public browser checks require an explicitly allowed Gymindex origin.');

// These journeys only read pages and edit the in-memory public demonstrations.
// They never submit registration, sign-in, payment or student forms.
export default defineConfig({
 testDir:'./tests/e2e',testMatch:/public-(site|header|entry)\.spec\.ts/,
 outputDir:'./test-results/public',reporter:'list',workers:1,
 use:{baseURL,trace:'retain-on-failure'},
 webServer:process.env.GYMINDEX_PUBLIC_BASE_URL?undefined:{
  command:'npm run dev',url:baseURL+'/es',reuseExistingServer:false,timeout:120000,
  env:{APP_ENV:'development',APP_URL:baseURL,SAAS_PAYMENTS_PROVIDER:'disabled',TUITION_PAYMENTS_PROVIDER:'disabled',FACIAL_RECOGNITION_ENABLED:'false',MAIL_PROVIDER:'local'},
 },
 projects:[
  {name:'public-desktop',use:{...devices['Desktop Chrome'],channel:'chrome',viewport:{width:1440,height:1000}}},
  {name:'public-mobile',use:{...devices['iPhone 13'],defaultBrowserType:'chromium',channel:'chrome'}},
  // WebKit's default Tab behavior skips links. Preserve and run the original
  // keyboard case in both Chrome projects, and exercise touch/Escape here.
  {name:'public-webkit',grepInvert:/Keyboard navigation and reduced motion preserve all content/,use:{...devices['iPhone 13'],browserName:'webkit'}},
 ],
});
