import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

// The deployment itself runs these checks against its own checkout. There is no
// bypass based on a previous CI run or on an environment flag.
export const releaseChecks=[
 ['configuration','scripts/check-deployment.mjs'],
 ['unit','--experimental-strip-types','--test','tests/*.test.ts'],
 ['database','--experimental-strip-types','--test','--test-concurrency=1','tests/db/*.test.ts'],
 ['database-types','scripts/generate-types.mjs'],
 ['route-types','node_modules/next/dist/bin/next','typegen'],
 ['types','node_modules/typescript/bin/tsc','--noEmit'],
 ['lint','node_modules/eslint/bin/eslint.js','.'],
 ['build','node_modules/next/dist/bin/next','build'],
];
export function verifyRelease(run){
 const types=readFileSync('src/lib/db/database.types.ts');
 for(const [name,...args] of releaseChecks){
  const status=run(name,args);
  if(status!==0)throw Error('release_check_failed:'+name);
  if(name==='database-types'&&!types.equals(readFileSync('src/lib/db/database.types.ts')))throw Error('release_check_failed:stale_database_types');
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  console.log('Release verification for checkout '+(process.env.VERCEL_GIT_COMMIT_SHA||'local'));
  verifyRelease((name,args)=>{
   console.log('Checking '+name);
   const env={...process.env};
   if(['unit','database','database-types'].includes(name)){
    for(const key of Object.keys(env))if(/^(SUPABASE_|NEXT_PUBLIC_SUPABASE_|STRIPE_|SQUARE_|R2_|RESEND_|AWS_)/.test(key))delete env[key];
    Object.assign(env,{APP_ENV:'development',PAYMENTS_PROVIDER:'disabled',SAAS_PAYMENTS_PROVIDER:'disabled',TUITION_PAYMENTS_PROVIDER:'disabled',FACIAL_RECOGNITION_ENABLED:'false'});
   }
   return spawnSync(process.execPath,args,{stdio:'inherit',env}).status;
  });
  console.log('Release verification passed for this checkout. Browser and external provider evidence remain separate.');
 }catch(error){console.error(error.message);process.exitCode=1;}
}
