import {defineConfig,devices} from '@playwright/test';
try{process.loadEnvFile('.env.local');}catch{}
const url=process.env.NEXT_PUBLIC_SUPABASE_URL||'',ref=process.env.SUPABASE_PROJECT_REF;
if(process.env.APP_ENV!=='development'||process.env.E2E_PRIVATE_ENABLED!=='1'||!process.env.SUPABASE_SECRET_KEY||!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||(!url.startsWith('http://127.0.0.1:')&&url!==`https://${ref}.supabase.co`)){
 throw new Error('Private integration tests require an explicitly selected development Supabase project and E2E_PRIVATE_ENABLED=1.');
}
export default defineConfig({
 testDir:'./tests/integration',outputDir:'./test-results/private',workers:1,fullyParallel:false,timeout:180000,expect:{timeout:15000},reporter:'list',
 use:{baseURL:'http://127.0.0.1:3000',actionTimeout:15000,trace:'off',screenshot:'off',video:'off'},
 webServer:{command:'npm run dev',url:'http://127.0.0.1:3000/es',reuseExistingServer:true,timeout:120000},
 projects:[{name:'private-desktop',use:{...devices['Desktop Chrome'],channel:'chrome'}},{name:'private-mobile',use:{...devices['iPhone 13'],defaultBrowserType:'chromium',channel:'chrome'}},{name:'private-webkit-navigation',testMatch:['navigation.spec.ts','admin-clarity.spec.ts'],use:{...devices['iPhone 13'],browserName:'webkit'}}],
});
