import {test,expect} from '@playwright/test';
import {createClient} from '@supabase/supabase-js';
import {randomUUID,randomBytes} from 'node:crypto';

test('real JWTs enforce tenant isolation, confirmed email and session revocation',async()=>{
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL!,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
 const options={auth:{persistSession:false,autoRefreshToken:false}};
 const admin=createClient(url,process.env.SUPABASE_SECRET_KEY!,options);
 const accounts=[];
 for(let index=0;index<2;index++){
  const email=`isolation+${randomUUID()}@example.test`,password=randomBytes(24).toString('base64url');
  const created=await admin.auth.admin.createUser({email,password,email_confirm:true});
  if(created.error)throw new Error('Synthetic isolation identity could not be created');
  const client=createClient(url,key,options);
  expect((await client.auth.signInWithPassword({email,password})).error).toBeNull();
  const organization=await client.rpc('create_organization',{p_name:`Isolation ${index}`,p_country:'ES',p_timezone:'Europe/Madrid',p_locale:'es',p_disciplines:['BJJ']});
  expect(organization.error).toBeNull();
  const org=organization.data as string,location=randomUUID(),student=randomUUID();
  expect((await client.rpc('save_location',{p_org:org,p_id:location,p_name:'Sede de aislamiento',p_timezone:'Europe/Madrid'})).error).toBeNull();
  expect((await client.rpc('save_student',{p_org:org,p_location:location,p_id:student,p_name:`Synthetic ${index}`,p_discipline:'BJJ',p_grade:'White',p_active:true})).error).toBeNull();
  accounts.push({client,org,location,student});
 }
 const [first,second]=accounts;
 try{
  const visible=await first.client.from('students').select('id');expect(visible.error).toBeNull();expect(visible.data).toEqual([{id:first.student}]);
  const foreign=await first.client.from('students').select('id').eq('organization_id',second.org);expect(foreign.error).toBeNull();expect(foreign.data).toEqual([]);
  const blocked=await first.client.rpc('save_student',{p_org:second.org,p_location:second.location,p_id:randomUUID(),p_name:'Blocked',p_discipline:'BJJ',p_grade:'',p_active:true});expect(blocked.error?.code).toBe('42501');
  const direct=await first.client.from('students').insert({id:randomUUID(),organization_id:first.org,location_id:first.location,name:'Blocked',discipline:'BJJ',grade:''});expect(direct.error?.code).toBe('42501');
  const platform=await first.client.rpc('platform_overview');expect(platform.error).not.toBeNull();
  const staleToken=(await first.client.auth.getSession()).data.session!.access_token;
  expect((await first.client.auth.signOut({scope:'local'})).error).toBeNull();
  const response=await fetch(`${url}/rest/v1/students?select=id`,{headers:{apikey:key,Authorization:`Bearer ${staleToken}`}});
  expect(response.status).toBe(200);expect(await response.json()).toEqual([]);
  const email=`unconfirmed+${randomUUID()}@example.test`,password=randomBytes(24).toString('base64url');
  const unconfirmed=await admin.auth.admin.createUser({email,password,email_confirm:false});if(unconfirmed.error)throw new Error('Unconfirmed fixture could not be created');
  const client=createClient(url,key,options);const denied=await client.auth.signInWithPassword({email,password});expect(denied.error?.code).toBe('email_not_confirmed');expect(denied.data.session).toBeNull();
 } finally {
  await first.client.auth.signOut();await second.client.auth.signOut();
 }
});
