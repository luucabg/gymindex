export function assertLocalIntegration(env:Partial<NodeJS.ProcessEnv>=process.env){
 if(env.APP_ENV!=='development'||env.E2E_PRIVATE_ENABLED!=='1'||env.VERCEL||
  env.NEXT_PUBLIC_SUPABASE_URL!=='http://127.0.0.1:54321'||env.SUPABASE_PROJECT_REF!=='gymindex-local'||
  !env.SUPABASE_SECRET_KEY||!env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY){
  throw new Error('Synthetic integration tests require the isolated local Supabase stack. Use scripts/local-v3.mjs; hosted projects are not allowed.');
 }
}
