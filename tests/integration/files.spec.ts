import {test, expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import sharp from 'sharp';
import {academy, login} from './fixtures';

test('private class image uploads, survives reload and rejects other academies, replacement and invalid content', async ({page, browser}) => {
 const owner = await academy(), sessionId = randomUUID();
 expect((await owner.db.rpc('save_session', {p_org: owner.org.id, p_location: owner.location, p_id: sessionId, p_title: 'Clase de archivos sintética', p_discipline: 'BJJ', p_local_start: '2026-10-20T18:00', p_duration: 60, p_status: 'scheduled'})).error).toBeNull();
 await login(page, owner, `${owner.base}/classes/${sessionId}`);
 const image = await sharp({create: {width: 320, height: 180, channels: 3, background: '#34617d'}}).png().toBuffer();
 await page.getByLabel('Imagen privada', {exact: true}).setInputFiles({name: 'synthetic.png', mimeType: 'image/png', buffer: image});
 await page.getByRole('button', {name: 'Subir imagen', exact: true}).click();
 const preview = page.getByRole('img', {name: 'Foto privada de la clase', exact: true});
 await expect(preview).toBeVisible();
 await expect(page.getByRole('heading',{name:'Foto recibida',exact:true})).toBeVisible();
 expect((await owner.db.from('class_sessions').select('photo_status').eq('id',sessionId).single()).data?.photo_status).toBe('uploaded');
 await expect.poll(() => preview.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBe(320);
 const path = await preview.getAttribute('src');
 if (!path?.startsWith('/api/files/')) throw new Error('Private image route missing');
 const response = await page.request.get(path);
 expect(response.status()).toBe(200);
 expect(response.headers()['cache-control']).toContain('no-store');
 expect(response.headers()['content-type']).toBe('image/webp');
 expect((await sharp(await response.body()).metadata()).format).toBe('webp');
 await page.reload();
 await expect(preview).toBeVisible();
 const origin = new URL(page.url()).origin;
 expect((await page.request.post(`${path}/finalize`, {headers: {origin}})).status()).toBe(200);
 expect((await page.request.put(path, {headers: {origin}, data: image})).status()).toBe(400);
 expect((await page.request.post(`${path}/finalize`, {headers: {origin: 'https://untrusted.example'}})).status()).toBe(403);
 const stranger = await academy();
 const otherContext = await browser.newContext({baseURL: origin});
 try {
  expect((await otherContext.request.get(path)).status()).toBe(401);
  const otherPage = await otherContext.newPage();
  await login(otherPage, stranger, stranger.base);
  expect((await otherPage.request.get(path)).status()).toBe(400);
  expect((await otherPage.request.post(`${path}/finalize`, {headers: {origin}})).status()).toBe(400);
 } finally { await otherContext.close(); await stranger.db.auth.signOut(); }
 await page.getByLabel('Imagen privada', {exact: true}).setInputFiles({name: 'invalid.png', mimeType: 'image/png', buffer: Buffer.from('not an image')});
 await page.getByRole('button', {name: 'Subir imagen', exact: true}).click();
 await expect(page.getByRole('status')).toContainText('No se ha podido guardar');
 await expect(preview).toHaveCount(1);
 const objects = await owner.db.from('stored_objects').select('status').eq('session_id', sessionId);
 expect(objects.error).toBeNull();
 expect(objects.data?.filter(o => o.status === 'ready')).toHaveLength(1);
 await owner.db.auth.signOut();
});
