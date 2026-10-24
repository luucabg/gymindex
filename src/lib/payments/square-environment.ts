import {liveSaas} from './live-policy.mjs';

export type SquareEnvironment='sandbox'|'live';
// Preparation only. Changing deployment variables cannot authorise real charges.
// Enabling this requires a separate reviewed release and database authorisation.
export const squareLiveRelease=Object.freeze({origin:liveSaas.origin,database:liveSaas.database,project:liveSaas.project,application:'sq0idp-zD8lSM3HYbNX-vwjhSoRQw',enabled:false});
export const squareEndpoints=Object.freeze({
 sandbox:{api:'https://connect.squareupsandbox.com',sdk:'https://sandbox.web.squarecdn.com',payments:'https://api.squareupsandbox.com',pci:'https://pci-connect.squareupsandbox.com'},
 live:{api:'https://connect.squareup.com',sdk:'https://web.squarecdn.com',payments:'https://api.squareup.com',pci:'https://pci-connect.squareup.com'},
});
export function assertSquareApplication(application:string,environment:SquareEnvironment){
 const valid=environment==='sandbox'?application.startsWith('sandbox-'):environment==='live'&&/^sq0idp-[A-Za-z0-9_-]+$/.test(application);
 if(!valid)throw new Error('square_environment_mismatch');
}
export function liveSquareCandidateReady(env:NodeJS.ProcessEnv=process.env){
 return env.APP_ENV==='production'&&env.VERCEL==='1'&&env.VERCEL_ENV==='production'
  &&env.VERCEL_PROJECT_ID===squareLiveRelease.project&&env.APP_URL===squareLiveRelease.origin
  &&env.NEXT_PUBLIC_SUPABASE_URL===squareLiveRelease.database&&env.TUITION_PAYMENTS_PROVIDER==='square_live'
  &&env.SQUARE_APPLICATION_ID===squareLiveRelease.application&&Boolean(env.SQUARE_APPLICATION_SECRET)
  &&/^[a-f0-9]{64}$/.test(env.SQUARE_ENCRYPTION_KEY||'')&&Boolean(env.SQUARE_WEBHOOK_SIGNATURE_KEY)
  &&env.SQUARE_WEBHOOK_URL===`${squareLiveRelease.origin}/api/square/webhook`
  &&Boolean(env.SUPABASE_SECRET_KEY)&&Boolean(env.CRON_SECRET&&env.CRON_SECRET.length>=32);
}
