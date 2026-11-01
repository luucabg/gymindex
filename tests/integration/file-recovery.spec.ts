import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import sharp from 'sharp';
import {academy,login,maintenance} from './fixtures';
import {objectStore} from '../../src/lib/storage/store';
import {validateImage} from '../../src/lib/storage/validation';

// Failure injection must reach page.route; real cache behaviour has its PWA suite.
test.use({serviceWorkers:'block'});

test('interrupted photo finalization recovers the same bytes, rejects a conflict and remains private',async({page},info)=>{
 const owner=await academy(),session=randomUUID(),store=objectStore({provider:'local',root:process.env.LOCAL_UPLOAD_DIR!});
 expect((await owner.db.rpc('save_session',{p_org:owner.org.id,p_location:owner.location,p_id:session,p_title:'Recuperación de foto sintética',p_discipline:'BJJ',p_local_start:'2026-10-25T18:00',p_duration:60,p_status:'scheduled'})).error).toBeNull();
 await login(page,owner,`${owner.base}/classes/${session}`);const origin=new URL(page.url()).origin;
 const original=await sharp({create:{width:320,height:180,channels:3,background:'#315e8d'}}).png().toBuffer(),validated=await validateImage(original);
 for(const conflict of [false,true]){
  const reserved=await page.request.post('/api/files/reserve',{headers:{origin},data:{organization_id:owner.org.id,location_id:owner.location,session_id:session,purpose:'class_photo',size:original.length}});
  expect(reserved.status()).toBe(200);const {id,uploadUrl}=await reserved.json();
  expect((await page.request.put(uploadUrl,{headers:{origin,'Content-Type':'application/octet-stream'},data:original})).status()).toBe(204);
  const claim=await owner.db.rpc('claim_file_finalization',{p_id:id});expect(claim.error).toBeNull();expect(claim.data!.finalize_lease).toBeTruthy();
  const stored=conflict?(await validateImage(await sharp(original).negate().png().toBuffer())).bytes:validated.bytes;
  await store.put(claim.data!.final_key!,stored);
  maintenance(`update public.stored_objects set finalize_started_at=now()-interval '3 minutes' where id='${id}' and organization_id='${owner.org.id}';`);
  const result=await page.request.post(`/api/files/${id}/finalize`,{headers:{origin}});
  expect(result.status()).toBe(conflict?422:200);
  expect(Buffer.from(await store.get(claim.data!.final_key!)).equals(stored)).toBe(true);
  expect((await owner.db.from('stored_objects').select('status').eq('id',id).single()).data?.status).toBe(conflict?'rejected':'ready');
  expect((await page.request.get(`/api/files/${id}`)).status()).toBe(conflict?400:200);
 }
 await page.reload();await expect(page.getByRole('img',{name:'Foto privada de la clase',exact:true})).toHaveCount(1);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:info.outputPath('recovered-photo.png'),fullPage:true});await owner.db.auth.signOut();
});

test('a lost photo completion response retries the same object without another photo',async({page},info)=>{
 const owner=await academy(),session=randomUUID();
 expect((await owner.db.rpc('save_session',{p_org:owner.org.id,p_location:owner.location,p_id:session,p_title:'Respuesta perdida sintética',p_discipline:'BJJ',p_local_start:'2026-10-25T19:00',p_duration:60,p_status:'scheduled'})).error).toBeNull();
 await login(page,owner,`${owner.base}/classes/${session}`);
 let lost=false;
 await page.route('**/api/files/*/finalize',async route=>{if(lost)return route.continue();const response=await route.fetch();expect(response.status()).toBe(200);lost=true;await route.abort('failed');});
 const original=await sharp({create:{width:320,height:180,channels:3,background:'#315e8d'}}).png().toBuffer();
 const picker=page.waitForEvent('filechooser');await page.getByRole('button',{name:'Elegir de la galería',exact:true}).click();
 await (await picker).setFiles({name:'synthetic.png',mimeType:'image/png',buffer:original});
 await page.getByRole('button',{name:'Guardar foto',exact:true}).click();
 await expect.poll(()=>lost).toBe(true);
 await expect(page.locator('.photo-upload').getByRole('status')).toContainText('La foto sigue seleccionada');
 await page.getByRole('button',{name:'Guardar foto',exact:true}).click();
 await expect(page.getByRole('img',{name:'Foto privada de la clase',exact:true})).toBeVisible();
 const rows=await owner.db.from('stored_objects').select('id,status').eq('session_id',session);expect(rows.error).toBeNull();expect(rows.data).toHaveLength(1);expect(rows.data![0].status).toBe('ready');
 await page.screenshot({path:info.outputPath('lost-response-recovered.png'),fullPage:true});await owner.db.auth.signOut();
});

test('a transient missing upload releases finalization for retry without another reservation',async({page})=>{
 const owner=await academy(),store=objectStore({provider:'local',root:process.env.LOCAL_UPLOAD_DIR!});
 await login(page,owner,`${owner.base}/settings`);const origin=new URL(page.url()).origin;
 const image=await sharp({create:{width:256,height:256,channels:3,background:'#315e8d'}}).png().toBuffer();
 const reservation=await page.request.post('/api/files/reserve',{headers:{origin},data:{organization_id:owner.org.id,location_id:owner.location,purpose:'logo',size:image.length}});
 expect(reservation.status()).toBe(200);const {id}=await reservation.json();
 expect((await page.request.post(`/api/files/${id}/finalize`,{headers:{origin}})).status()).toBe(503);
 const stored=await owner.db.from('stored_objects').select('*').eq('id',id).single();expect(stored.data?.status).toBe('reserved');
 await store.put(stored.data!.staging_key,image);
 expect((await page.request.post(`/api/files/${id}/finalize`,{headers:{origin}})).status()).toBe(200);
 const location=await owner.db.from('locations').select('profile_photo_id').eq('id',owner.location).single();expect(location.error).toBeNull();expect(location.data?.profile_photo_id).toBe(id);
 await owner.db.auth.signOut();
});
