import {stagingSquareReady} from './staging-policy.mjs';
import {liveSquareCandidateReady,squareLiveRelease} from './square-environment.ts';
export function squareConfigured(env:NodeJS.ProcessEnv=process.env){
 if(squareLiveRelease.enabled&&liveSquareCandidateReady(env))return true;
 if(stagingSquareReady(env))return true;
 try{
  const app=new URL(env.APP_URL||''),db=new URL(env.NEXT_PUBLIC_SUPABASE_URL||'');
  return env.APP_ENV==='development'&&!env.VERCEL&&env.TUITION_PAYMENTS_PROVIDER==='square_sandbox'
   &&['127.0.0.1','localhost'].includes(app.hostname)&&['127.0.0.1','localhost'].includes(db.hostname)
   &&/^sandbox-sq0idb-[A-Za-z0-9_-]+$/.test(env.SQUARE_APPLICATION_ID||'')&&Boolean(env.SQUARE_APPLICATION_SECRET)
   &&/^[a-f0-9]{64}$/.test(env.SQUARE_ENCRYPTION_KEY||'');
 }catch{return false;}
}
export function squareConfig(env:NodeJS.ProcessEnv=process.env){
 if(!squareConfigured(env))throw new Error('square_not_configured');
 return {environment:env.TUITION_PAYMENTS_PROVIDER==='square_live'?'live' as const:'sandbox' as const,applicationId:env.SQUARE_APPLICATION_ID!,secret:env.SQUARE_APPLICATION_SECRET!,key:env.SQUARE_ENCRYPTION_KEY!,redirectUri:new URL('/api/square/oauth/callback',env.APP_URL).href};
}
