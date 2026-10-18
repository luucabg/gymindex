// Explicitly authorized SaaS installation. Tuition and Connect are not enabled here.
export const liveSaas = Object.freeze({
 origin:'https://gymindex.app',
 database:'https://wittvlzhyhxenabconnd.supabase.co',
 project:'prj_Vse8PqnZWSGmMLObqK2HXEKFYjoa',
 account:'acct_1URcU0L1q22tuLIq',
});
export function liveStripeReady(env=process.env){
 return env.APP_ENV==='production'&&env.VERCEL==='1'&&env.VERCEL_ENV==='production'
  &&env.VERCEL_PROJECT_ID===liveSaas.project&&env.APP_URL===liveSaas.origin
  &&env.NEXT_PUBLIC_SUPABASE_URL===liveSaas.database&&env.SAAS_PAYMENTS_PROVIDER==='stripe_live'
  &&env.STRIPE_EXPECTED_ACCOUNT_ID===liveSaas.account&&/^(sk|rk)_live_/.test(env.STRIPE_SECRET_KEY||'')
  &&/^whsec_/.test(env.STRIPE_WEBHOOK_SECRET||'');
}
