import {defineConfig,devices} from '@playwright/test';
import privateConfig from './playwright.private.config';

const baseURL=process.env.PWA_BASE_URL||'http://127.0.0.1:3100';
if(!['http://127.0.0.1:3100','http://127.0.0.1:3001'].includes(baseURL)||process.env.NEXT_PUBLIC_SUPABASE_URL!=='http://127.0.0.1:54321')throw new Error('PWA journeys create synthetic records and require the isolated local Supabase stack.');
export default defineConfig({
 ...privateConfig,testDir:'./tests/pwa',outputDir:'./test-results/pwa',timeout:180000,
 use:{...privateConfig.use,baseURL},
 webServer:baseURL.endsWith(':3001')?undefined:{command:'npm start -- --hostname 127.0.0.1 --port 3100',url:`${baseURL}/es/login`,env:{APP_URL:baseURL},reuseExistingServer:false,timeout:120000},
 projects:[
  {name:'pwa-chrome',use:{...devices['Desktop Chrome'],channel:'chrome',viewport:{width:1440,height:1000}}},
  {name:'pwa-android',use:{...devices['Pixel 7'],channel:'chrome'}},
  {name:'pwa-webkit',use:{...devices['iPhone 13'],browserName:'webkit'}},
 ],
});
