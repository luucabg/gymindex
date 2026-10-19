import {defineConfig} from '@playwright/test';
import operations from './playwright.operations-ux.config';
export default defineConfig({...operations,testMatch:['pilot-readiness.spec.ts','inventory.spec.ts','platform.spec.ts','onboarding.spec.ts','academy.spec.ts'],outputDir:'.local/pilot/results'});
