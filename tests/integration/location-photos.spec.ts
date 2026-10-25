import {test,expect} from '@playwright/test';
import sharp from 'sharp';
import {mkdirSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {academy,login} from './fixtures';

test('location profile photo is optimized, private, persistent, replaceable and removable',async({page,browser},testInfo)=>{
 const owner=await academy();
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await login(page,owner,`${owner.base}/team?edit=${owner.location}`);
 const editor=page.getByRole('region',{name:'Foto de perfil de la sede'});
 const photo=()=>editor.locator('.location-photo img');
 const upload=async(color:string)=>{
  const before=await photo().count()?await photo().getAttribute('src'):null;
  const image=await sharp({create:{width:2400,height:1800,channels:3,background:color}}).jpeg().withMetadata().toBuffer();
  await expect(editor.getByRole('button',{name:'Elegir de la galería',exact:true})).toBeEnabled();
  await editor.getByLabel('Imagen privada',{exact:true}).setInputFiles({name:'synthetic.jpg',mimeType:'image/jpeg',buffer:image});
  await expect(editor.locator('.photo-selection')).toContainText('KB');
  await editor.getByRole('button',{name:'Guardar foto de perfil',exact:true}).click();
  await expect(editor.getByRole('status')).toContainText('Foto guardada');
  await expect(photo()).toBeVisible();
  if(before)await expect(photo()).not.toHaveAttribute('src',before);
  await expect.poll(()=>photo().evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBe(256);
  return (await photo().getAttribute('src'))!;
 };
 const first=await upload('#254e75');
 mkdirSync('.local/qa',{recursive:true});
 await editor.scrollIntoViewIfNeeded();await page.screenshot({path:`.local/qa/location-photo-${testInfo.project.name}.png`});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const origin=new URL(page.url()).origin;
 const response=await page.request.get(first);
 expect(response.status()).toBe(200);expect(response.headers()['cache-control']).toBe('private, max-age=300');
 const bytes=await response.body(),meta=await sharp(bytes).metadata();
 expect(bytes.length).toBeLessThanOrEqual(65536);expect(meta.width).toBe(256);expect(meta.height).toBe(256);expect(meta.exif).toBeUndefined();
 await page.reload();await expect(photo()).toHaveAttribute('src',first);
 const outsider=await academy(),other=await browser.newContext({baseURL:origin});
 try{
  expect((await other.request.get(first)).status()).toBe(401);
  const otherPage=await other.newPage();await login(otherPage,outsider,outsider.base);
  expect((await other.request.get(first)).status()).toBe(400);
  expect((await other.request.delete(first,{headers:{origin}})).status()).toBe(400);
 }finally{await other.close();await outsider.db.auth.signOut();}
 await editor.getByLabel('Imagen privada',{exact:true}).setInputFiles({name:'bad.png',mimeType:'image/png',buffer:Buffer.from('invalid')});
 await expect(editor.getByRole('status')).toContainText('No se ha podido guardar');await expect(photo()).toHaveAttribute('src',first);
 const second=await upload('#754b25');expect(second).not.toBe(first);
 expect((await page.request.get(first)).status()).toBe(400);
 expect((await page.request.delete(second,{headers:{origin:'https://untrusted.example'}})).status()).toBe(403);
 await editor.getByRole('button',{name:'Quitar foto actual',exact:true}).click();
 await expect(photo()).toHaveCount(0);await page.reload();await expect(photo()).toHaveCount(0);
 expect((await page.request.get(second)).status()).toBe(400);
 const location=await owner.db.from('locations').select('profile_photo_id').eq('id',owner.location).single();
 expect(location.error).toBeNull();expect(location.data?.profile_photo_id).toBeNull();
 const objects=await owner.db.from('stored_objects').select('id,expires_at,bytes').eq('location_id',owner.location).eq('purpose','logo');
 expect(objects.error).toBeNull();expect(objects.data).toHaveLength(2);
 for(const object of objects.data!){expect(new Date(object.expires_at).getTime()).toBeLessThanOrEqual(Date.now());expect(object.bytes).toBeLessThanOrEqual(65536);}
 expect(errors).toEqual([]);await owner.db.auth.signOut();
});

test('profile preparation falls back when the browser cannot encode WebP',async({page})=>{
 const owner=await academy();
 await page.addInitScript(()=>{
  const original=HTMLCanvasElement.prototype.toBlob;
  HTMLCanvasElement.prototype.toBlob=function(callback,type,quality){original.call(this,callback,type==='image/webp'?'image/png':type,quality);};
 });
 await login(page,owner,`${owner.base}/team?edit=${owner.location}`);
 const bytes=await sharp(randomBytes(256*256*3),{raw:{width:256,height:256,channels:3}}).png().toBuffer();
 expect(bytes.length).toBeGreaterThan(65536);
 const editor=page.getByRole('region',{name:'Foto de perfil de la sede'});
 await editor.getByLabel('Imagen privada',{exact:true}).setInputFiles({name:'synthetic-noise.png',mimeType:'image/png',buffer:bytes});
 await editor.getByRole('button',{name:'Guardar foto de perfil',exact:true}).click();
 await expect(editor.getByRole('status')).toContainText('Foto guardada');
 const photo=editor.locator('.location-photo img');await expect(photo).toBeVisible();
 await expect.poll(()=>photo.evaluate((image:HTMLImageElement)=>image.naturalWidth)).toBe(256);
 const result=await page.request.get((await photo.getAttribute('src'))!);
 expect(result.status()).toBe(200);expect((await result.body()).length).toBeLessThanOrEqual(65536);
 await editor.getByRole('button',{name:'Quitar foto actual',exact:true}).click();await expect(photo).toHaveCount(0);
 await owner.db.auth.signOut();
});
