import {defineConfig,devices} from '@playwright/test';
import base from './playwright.private.config';

// Critical private journeys without external provider requests. Sandbox payment
// scenarios have their own configurations and must not run with payments disabled.
export default defineConfig({...base,
 testMatch:['onboarding.spec.ts','academy.spec.ts','student-management.spec.ts','student-import.spec.ts','student-opening.spec.ts','previous-paid-period.spec.ts','student-account.spec.ts','schedules.spec.ts','attendance-register.spec.ts','inventory.spec.ts','billing-v3.spec.ts','student-pause.spec.ts','student-photos.spec.ts','face-review.spec.ts','remote-consent.spec.ts','tuition-availability.spec.ts','simple-coach.spec.ts','academy-view.spec.ts','admin-clarity.spec.ts','navigation.spec.ts','operations-ux.spec.ts','files.spec.ts','file-recovery.spec.ts','complimentary-access.spec.ts'],
 outputDir:'.local/release-test-results',
 use:{...base.use,trace:'retain-on-failure',screenshot:'only-on-failure'},
 webServer:{...base.webServer,command:'node scripts/local-v3.mjs start --payments-disabled',url:'http://127.0.0.1:3001/es',reuseExistingServer:false,timeout:120000},
 projects:[
  {name:'release-desktop',use:{...devices['Desktop Chrome'],channel:'chrome',launchOptions:{args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']}}},
  {name:'release-mobile',use:{...devices['iPhone 13'],browserName:'webkit',viewport:{width:320,height:844}}},
 ],
});
