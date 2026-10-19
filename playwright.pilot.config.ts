import {defineConfig} from '@playwright/test';
import operations from './playwright.operations-ux.config';
export default defineConfig({...operations,testMatch:['pilot-readiness.spec.ts','inventory.spec.ts','platform.spec.ts','onboarding.spec.ts','academy.spec.ts','ux-audit.spec.ts','student-import.spec.ts','student-opening.spec.ts','schedules.spec.ts','timetable.spec.ts'],outputDir:'.local/pilot/results'});
