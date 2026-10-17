import test from 'node:test';
import assert from 'node:assert/strict';
import {eligible,inspectText} from '../scripts/export-review.mjs';
test('review export only includes source and selected documents',()=>{
 for(const path of ['.env.local','.env.services.local','.env.localz','.git/config','.local/auth.json','docs/ACCOUNTS_SETUP.local.md','backups/schema.sql','public/session.local.json','scripts/credentials.json','supabase/.temp/token','node_modules/library/index.js','docs/unreviewed.md'])assert.equal(eligible(path),false,path);
 for(const path of ['src/lib/payments/worker.ts','src/lib/payments/square-secrets.ts','scripts/local-v3.mjs','supabase/migrations/202610160027_square.sql','tests/square-contract.test.ts','vercel.json','.github/workflows/verify.yml','docs/OPERATIONS_V5.md','PROMPT_PILOTO_V5.txt','package-lock.json','.env.example','docs/SQUARE_V4_STATUS.md'])assert.equal(eligible(path),true,path);
 assert.equal(inspectText(['postgresql','//user:password@server/database'].join(':')),true);
 assert.equal(inspectText('https://example.test/es/payer#'+'a'.repeat(64)),true);
 assert.equal(inspectText('https://example.test/es/pay#'+'a'.repeat(64)),true);
 assert.equal(inspectText('SQUARE_APPLICATION_SECRET='),false);
});
