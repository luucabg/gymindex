import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import sharp from 'sharp';
import {academy} from './fixtures.ts';
test('Local Supabase accepts one signature when two different requests race, and replays the winner',async()=>{
 assert.equal(process.env.APP_ENV,'development');assert.equal(process.env.NEXT_PUBLIC_SUPABASE_URL,'http://127.0.0.1:54321');
 const a=await academy(),student=randomUUID(),policy=randomUUID();
 try{
  assert.equal((await a.db.rpc('save_student',{p_org:a.org.id,p_location:a.location,p_id:student,p_name:'Synthetic Student',p_discipline:'Judo',p_grade:'White',p_active:true})).error,null);
  assert.equal((await a.db.rpc('publish_biometric_policy',{p_id:policy,p_location:a.location,p_locale:'en',p_controller:'Synthetic Controller',p_address:'Synthetic Address 10',p_email:'privacy@example.test',p_terms:'Synthetic conditions for local concurrency testing only. Optional attendance recognition and a manual alternative. No real biometric data is processed.',p_months:12,p_reviewed:true})).error,null);
  const png=await sharp({create:{width:200,height:80,channels:4,background:'#202a33'}}).png().toBuffer();
  const args={p_student:student,p_policy:policy,p_signer:'Synthetic Student',p_role:'adult',p_identity:'123A',p_witness:'Synthetic Witness',p_signature:`data:image/png;base64,${png.toString('base64')}`,p_explicit:true,p_checked:true};
  const requests=[{...args,p_id:randomUUID()},{...args,p_id:randomUUID()}];
  const results=await Promise.all(requests.map(request=>a.db.rpc('sign_biometric_consent',request)));
  assert.equal(results.filter(result=>!result.error).length,1);assert.match(results.find(result=>result.error)!.error!.message,/already_signed/);
  const winner=results.findIndex(result=>!result.error);assert.equal((await a.db.rpc('sign_biometric_consent',requests[winner])).data,requests[winner].p_id);
  assert.equal((await a.db.from('biometric_consents').select('id').eq('student_id',student)).data!.length,1);
 }finally{await a.db.auth.signOut();}
});
