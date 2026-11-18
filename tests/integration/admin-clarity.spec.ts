import {test,expect,type Page} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {academy,identity,login,maintenance} from './fixtures';

async function switchLocation(page:Page,name:string){
 await page.getByLabel('Cambiar de sede',{exact:true}).click();
 await page.getByRole('navigation',{name:'Elegir sede'}).getByRole('link',{name,exact:true}).click();
}

test('daily actions lead to the selected location, before reports and charts',async({page},testInfo)=>{
 const actor=await academy(),second=randomUUID(),student=randomUUID(),session=randomUUID();
 expect((await actor.db.rpc('save_location',{p_org:actor.org.id,p_id:second,p_name:'Segunda sede ficticia',p_timezone:'Europe/Dublin'})).error).toBeNull();
 expect((await actor.db.rpc('save_student',{p_org:actor.org.id,p_location:actor.location,p_id:student,p_name:'Alumno ficticio de recepción',p_discipline:'BJJ',p_grade:'Blanco',p_active:true})).error).toBeNull();
 const tomorrow=new Date(Date.now()+86400000).toISOString().slice(0,10);
 expect((await actor.db.rpc('save_session',{p_org:actor.org.id,p_location:actor.location,p_id:session,p_title:'Clase ficticia de mañana',p_discipline:'BJJ',p_local_start:`${tomorrow}T18:00`,p_duration:60,p_status:'scheduled'})).error).toBeNull();
 // Only this newly created synthetic academy receives a fixture incident.
 expect((await actor.admin.from('billing_incidents').insert({organization_id:actor.org.id,location_id:actor.location,student_id:student,kind:'payment_failed',subject:'admin-clarity-'+randomUUID()})).error).toBeNull();
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await login(page,actor,`${actor.base}?location=${actor.location}`);
 await expect(page.getByRole('heading',{name:'Próximas clases'})).toBeVisible();
 const agenda=await page.locator('.overview-daily').boundingBox(),stats=await page.locator('.overview-stats').boundingBox();
 expect(agenda!.y+agenda!.height).toBeLessThan(stats!.y);
 await expect(page.getByRole('heading',{name:'Para empezar'})).toHaveCount(0);
 const incidents=await actor.db.rpc('billing_incident_page',{p_org:actor.org.id,p_location:actor.location});
 expect(incidents.error).toBeNull();expect(incidents.data.total).toBeGreaterThan(0);
 await expect(page.locator('#overview-attention-title')).toHaveText(`${incidents.data.total} ${incidents.data.total===1?'aviso pendiente':'avisos pendientes'}`);
 await page.screenshot({path:testInfo.outputPath('overview.png'),fullPage:true});
 await page.getByRole('link',{name:'Revisar avisos',exact:true}).click();
 await expect(page).toHaveURL(new RegExp(`/payments\\?view=attention&location=${actor.location}`));
 await expect(page.locator('.billing-attention')).toContainText('Alumno ficticio de recepción');
 await page.getByRole('link',{name:'gymindex, ir al resumen',exact:true}).click();
 await page.locator('.overview-heading-actions').getByRole('link',{name:'Ver clases',exact:true}).click();
 await expect(page).toHaveURL(new RegExp(`/classes\\?view=sessions&location=${actor.location}`));
 await page.getByRole('link',{name:'gymindex, ir al resumen',exact:true}).click();
 await page.getByRole('link',{name:'Foto de clase',exact:true}).click();
 await expect(page).toHaveURL(new RegExp(`/photos\\?location=${actor.location}`));
 await switchLocation(page,'Segunda sede ficticia');
 await expect(page).toHaveURL(new RegExp(`/photos\\?location=${second}`));
 await expect(page.getByRole('heading',{name:'Fotos de clase',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.locator('.account-avatar').click();
 await expect(page.locator('#account')).toHaveAttribute('open','');
 await switchLocation(page,'Sede sintética');
 await expect(page).toHaveURL(new RegExp(`/settings\\?location=${actor.location}`));
 expect(errors).toEqual([]);
});

test('settings are discoverable, preserve drafts and reveal existing direct links',async({page},testInfo)=>{
 const errors:string[]=[];
 page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
 const actor=await academy();await login(page,actor,`${actor.base}/settings`);
 const groups=page.locator('.settings-group');
 await expect(groups).toHaveCount(6);
 await expect(page.locator('.settings-group[open]')).toHaveCount(0);
 await page.screenshot({path:testInfo.outputPath('settings.png'),fullPage:true});
 // The account shortcut must also work without a full navigation from Settings.
 await page.locator('.account-avatar').click();
 await expect(page.locator('#account')).toHaveAttribute('open','');
 const summary=page.locator('#account > summary');
 await summary.click();await page.locator('.account-avatar').click();
 await expect(page.locator('#account')).toHaveAttribute('open','');
 await page.getByText('Cambiar correo de acceso',{exact:true}).click();
 const input=page.getByLabel('Nuevo correo de acceso');await input.fill('borrador@example.test');
 await summary.click();await expect(input).toBeHidden();await summary.click();
 await expect(input).toHaveValue('borrador@example.test');
 for(const [hash,target] of [['team-logo','#team'],['data-export','#data-export'],['subscription','#subscription'],['sports','#sports']]){
  await page.goto(`${actor.base}/settings#${hash}`);
  await page.reload();
  await expect(page.locator(target)).toHaveAttribute('open','');
 }
 await expect(page.getByRole('checkbox',{name:'BJJ',exact:true})).toBeChecked();
 await page.goto(`${actor.base}/settings?checkout=returned`);
 await expect(page.locator('#subscription')).toHaveAttribute('open','');
 for(const [locale,label] of [['en','Team and locations'],['pt','Equipa e locais']]){
  await page.goto(`/${locale}/app/o/${actor.org.slug}/settings`);
  await expect(page.getByRole('heading',{name:label,exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.setViewportSize({width:320,height:740});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await expect(page.locator('.settings-list')).toHaveAttribute('aria-busy','false');
 const firstSection=groups.first().locator('summary').first();await firstSection.focus();await expect(firstSection).toBeFocused();await page.keyboard.press('Enter');
 await expect(groups.first()).toHaveAttribute('open','');
 await page.keyboard.press('Enter');await expect(groups.first()).not.toHaveAttribute('open','');
 expect(errors).toEqual([]);
});

test('coach shortcuts keep financial and owner controls private',async({page})=>{
 const actor=await academy(),coach=await identity('clarity-coach');
 // Only the isolated local fixture can provision memberships directly.
 maintenance(`insert into public.organization_memberships(organization_id,user_id,role) values('${actor.org.id}','${coach.id}','instructor'); insert into public.staff_location_scopes values('${actor.org.id}','${coach.id}','${actor.location}');`);
 await login(page,coach,actor.base);
 await expect(page.getByRole('link',{name:'Foto de clase',exact:true})).toBeVisible();
 await expect(page.locator('.overview-heading-actions').getByRole('link',{name:'Ver clases',exact:true})).toBeVisible();
 await expect(page.locator('.overview-heading-actions')).not.toContainText('Añadir alumno');
 await expect(page.locator('.overview-stat.income,.overview-attention')).toHaveCount(0);
 await page.goto(`${actor.base}/settings`);
 await expect(page.locator('.settings-group')).toHaveCount(5);
 await page.locator('#sports > summary').click();
 await expect(page.getByRole('button',{name:'Guardar deportes'})).toHaveCount(0);
 await page.locator('.team-identity').click();
 await expect(page.locator('#team')).toHaveAttribute('open','');
 await expect(page.getByRole('heading',{name:'Descargar tus datos',exact:true})).toHaveCount(0);
 await page.goto(`${actor.base}/payments`);
 await expect(page.locator('main h1')).toHaveText('404');
});

test('view-only owners can still find subscription and export their records',async({page})=>{
 const actor=await academy();
 expect((await actor.db.rpc('save_student',{p_org:actor.org.id,p_location:actor.location,p_id:randomUUID(),p_name:'Alumno ficticio exportable',p_discipline:'BJJ',p_grade:'Blanco',p_active:true})).error).toBeNull();
 maintenance(`update public.saas_accounts set trial_ends_at=now()-interval '1 day' where organization_id='${actor.org.id}'`);
 await login(page,actor,actor.base);
 await expect(page.locator('.overview-heading-actions')).not.toContainText('Añadir alumno');
 await page.locator('.trial-banner').getByRole('link',{name:'Configuración',exact:true}).click();
 await expect(page.locator('#subscription')).toHaveAttribute('open','');
 await page.goto(`${actor.base}/settings#data-export`);
 const download=page.waitForEvent('download');
 await page.getByRole('button',{name:'Alumnos en CSV',exact:true}).click();
 const file=await download;
 const {readFile}=await import('node:fs/promises');
 expect(await readFile((await file.path())!,'utf8')).toContain('Alumno ficticio exportable');
});
