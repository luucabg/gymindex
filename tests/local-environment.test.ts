import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assertLocalIntegration} from './local-environment.ts';

test('synthetic integration fixtures reject hosted targets even when development and test flags are set',()=>{
 const local={APP_ENV:'development',E2E_PRIVATE_ENABLED:'1',NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:54321',SUPABASE_PROJECT_REF:'gymindex-local',SUPABASE_SECRET_KEY:'synthetic',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'synthetic'};
 assert.doesNotThrow(()=>assertLocalIntegration(local));
 for(const target of ['wittvlzhyhxenabconnd','qvwxeownfajlfqtkrdtr','other']){
  assert.throws(()=>assertLocalIntegration({...local,NEXT_PUBLIC_SUPABASE_URL:`https://${target}.supabase.co`,SUPABASE_PROJECT_REF:target}),/hosted projects are not allowed/);
 }
 for(const patch of [{APP_ENV:'production'},{E2E_PRIVATE_ENABLED:''},{VERCEL:'1'},{SUPABASE_PROJECT_REF:'other'},{SUPABASE_SECRET_KEY:''},{NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:''},{NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:54321.example.test'}])assert.throws(()=>assertLocalIntegration({...local,...patch}));
});
