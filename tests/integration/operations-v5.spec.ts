import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {academy,login} from './fixtures';

test('V5 inbox: all pages, location/search/status filters, contact and locale, no mobile overflow',async({page},info)=>{
 const actor=await academy(),second=randomUUID();
 expect((await actor.db.rpc('save_location',{p_org:actor.org.id,p_id:second,p_name:'Sede segunda',p_timezone:'Europe/Madrid'})).error).toBeNull();
 for(let i=0;i<45;i++)expect((await actor.db.rpc('save_student',{p_org:actor.org.id,p_location:i<30?actor.location:second,p_id:randomUUID(),p_name:`Prueba ${String(i).padStart(2,'0')}`,p_discipline:'BJJ',p_grade:'',p_active:true})).error).toBeNull();
 await login(page,actor,actor.base);await expect(page).toHaveURL(new URL(actor.base,'http://127.0.0.1:3001').href);
 const inbox=page.locator('.billing-attention');await expect(inbox).toContainText('45 resultados');await expect(inbox.locator('.billing-issues > li')).toHaveCount(30);await expect(inbox.locator('.billing-issues > li').first()).toContainText('Prueba 44');
 await inbox.getByRole('link',{name:'Siguiente',exact:true}).click();await expect(inbox).toContainText('Página 2 / 2');await expect(inbox.locator('.billing-issues > li')).toHaveCount(15);
 await inbox.getByLabel('Alumno',{exact:true}).fill('Prueba 44');await inbox.getByRole('button',{name:'Filtrar',exact:true}).click();await expect(inbox).toContainText('1 resultados');await expect(inbox.locator('.billing-issues > li')).toHaveCount(1);
 await inbox.getByText('Registrar contacto',{exact:true}).click();await inbox.getByLabel('Nota interna').fill('Contacto sintético. Pendiente de asignar cuota.');await inbox.getByRole('button',{name:'Guardar nota',exact:true}).click();await expect(inbox.locator('.form-message[role=status]')).toContainText('Guardado');
 await inbox.getByRole('combobox',{name:'Estado',exact:true}).selectOption('reviewed');await inbox.getByRole('button',{name:'Filtrar',exact:true}).click();await expect(inbox).toContainText('Revisado, causa pendiente');
 await page.goto(`${actor.base}/payments?location=${second}`);await expect(inbox).toContainText('15 resultados');
 for(const locale of ['en','pt']){await page.goto(`/${locale}/app/o/${actor.org.slug}?incident_search=Prueba+44`);await expect(inbox.locator('.billing-issues > li')).toHaveCount(1);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await page.goto(actor.base);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 mkdirSync('.local/v5/screenshots',{recursive:true});await page.screenshot({path:`.local/v5/screenshots/inbox-${info.project.name}.png`,fullPage:false});
 for(const route of ['files','billing','mail'])expect((await page.request.post(`/api/cron/${route}`,{data:{}})).status()).toBe(401);
});
