import {test,expect} from '@playwright/test';
import {createHmac,randomUUID} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {academy, identity, invitation, login, client, maintenance} from './fixtures';

function totp(secret:string, time=Date.now()){
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits='';
 for(const char of secret.toUpperCase().replace(/=+$/,''))bits+=alphabet.indexOf(char).toString(2).padStart(5,'0');
 const key=Buffer.from(bits.match(/.{8}/g)!.map(byte=>parseInt(byte,2)));
 const counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(Math.floor(time/30000)));
 const hash=createHmac('sha1',key).update(counter).digest(),offset=hash[hash.length-1]&15;
 return String((hash.readUInt32BE(offset)&0x7fffffff)%1000000).padStart(6,'0');
}

test('platform MFA, pilot invitation, first location and administrator navigation',async({page,browser},testInfo)=>{
 const runtimeErrors:string[]=[];
 page.on('pageerror',error=>runtimeErrors.push(error.message.replace(/[A-Za-z0-9_+/=-]{48,}/g,'[redacted]')));
 page.on('console',message=>{if(message.type()==='error'&&!message.text().startsWith('Failed to load resource'))runtimeErrors.push(message.text().replace(/[A-Za-z0-9_+/=-]{48,}/g,'[redacted]'));});
 // RFC 6238 vector, truncated to the six digits used by Supabase.
 expect(totp('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',59000)).toBe('287082');
 const actor=await academy(),{email,password,id:userId}=actor;
 // Bootstrap remains maintenance-only; never widen service_role privileges for a test.
 maintenance(`insert into public.platform_roles(user_id) select id from auth.users where id='${userId}' and email='${email}' and email_confirmed_at is not null`);
 try {
  await page.goto('/es/login?next=/es/platform');
  await page.getByRole('textbox',{name:'Correo electrónico',exact:true}).fill(email);
  await page.getByLabel('Contraseña',{exact:true}).fill(password);
  await page.getByRole('button',{name:'Entrar',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Seguridad',exact:true})).toBeVisible();
  const qr=page.getByRole('img',{name:'Código QR para configurar tu autenticador'});
  for(let attempt=0;attempt<2;attempt++){
   if(attempt)await page.reload();
   await page.getByRole('button',{name:'Configurar autenticador',exact:true}).click();
   await expect(qr).toBeVisible();
   // Inspect only dimensions. Never capture the QR or its enrollment secret.
   await expect.poll(()=>qr.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
   await expect(page.getByLabel('Código del autenticador',{exact:true})).toBeVisible();
   await expect(page.getByRole('heading',{name:'Administración de gymindex',exact:true})).toHaveCount(0);
  }
  const operator=client();
  expect((await operator.auth.signInWithPassword({email,password})).error).toBeNull();
  const factors=await operator.auth.mfa.listFactors();
  for(const factor of factors.data!.all)expect((await operator.auth.mfa.unenroll({factorId:factor.id})).error).toBeNull();
  const enrolled=await operator.auth.mfa.enroll({factorType:'totp',friendlyName:'gymindex',issuer:'gymindex'});
  if(enrolled.error)throw new Error('Synthetic TOTP enrollment failed');
  // Inspect branding only. Never log the URI, which contains the enrollment secret.
  const enrollmentUri=new URL(enrolled.data.totp.uri);
  expect(enrollmentUri.searchParams.get('issuer')).toBe('gymindex');
  expect(decodeURIComponent(enrollmentUri.pathname).startsWith('/gymindex:')).toBe(true);
  const secret=enrolled.data.totp.secret,factorId=enrolled.data.id;
  expect((await operator.auth.mfa.challengeAndVerify({factorId,code:totp(secret)})).error).toBeNull();
  await login(page,{email,password},'/es/platform');
  await expect(page.getByLabel('Código del autenticador',{exact:true})).toBeVisible();
  // A verified factor cannot reuse the enrollment counter. No MFA bypass or JWT modification.
  await new Promise(resolve=>setTimeout(resolve,31000-Date.now()%30000));
  await page.getByLabel('Código del autenticador',{exact:true}).fill(totp(secret));
  await page.getByRole('button',{name:'Verificar',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Administración de gymindex',exact:true})).toBeVisible();
  const operations=page.locator('section').filter({has:page.getByRole('heading',{name:'Procesos automáticos',exact:true})});await expect(operations.locator('tbody tr')).toHaveCount(4);for(const process of ['Correos','Archivos caducados','Conciliación de cobros','Reconocimiento y borrado facial'])await expect(operations.getByRole('cell',{name:process,exact:true})).toBeVisible();await expect(operations).not.toContainText('Invalid Date');mkdirSync('.local/v5/screenshots',{recursive:true});await operations.screenshot({path:'.local/v5/screenshots/operations-platform.png'});
  const noticeId=randomUUID();
  maintenance(`do $$begin if exists(select 1 from private.operation_monitor_config where enabled) or exists(select 1 from private.operation_dispatches) then raise exception 'operation_ui_fixture_requires_unconfigured_local_monitor';end if;end$$;`);
  try{
   await expect(operations.getByText('Avisos por correo sin configurar.',{exact:true})).toBeVisible();
   maintenance(`update private.operation_monitor_config set enabled=true,environment='staging',origin='https://staging.gymindex.app',recipient='operator@example.test',allowed_recipients=array['operator@example.test'],checked_at=now();insert into private.operation_dispatches(task,status_code) values('files',401);`);
   await page.reload();await expect(operations.getByText('Avisos por correo configurados.',{exact:false})).toBeVisible();
   const files=operations.getByRole('row').filter({has:page.getByRole('cell',{name:'Archivos caducados',exact:true})});
   await expect(files.getByText('Fallo al iniciar el proceso',{exact:true})).toBeVisible();await expect(files.getByText('Revisar',{exact:true})).toBeVisible();
   maintenance(`update private.operation_monitor_config set checked_at=now()-interval '5 minutes';insert into private.operation_notices(id,episode,task,kind,snapshot) values('${noticeId}',gen_random_uuid(),'files','opened','{}');`);
   await page.reload();await expect(operations.getByText('Revisar el monitor de avisos.',{exact:false})).toBeVisible();await expect(files.getByText('Entrega del aviso pendiente',{exact:true})).toBeVisible();
   maintenance(`update private.operation_notices set provider_id='synthetic-provider',accepted_at=now(),delivery='delivered' where id='${noticeId}';update private.operation_monitor_config set checked_at=now();`);
   await page.reload();await expect(files.getByText('Último aviso entregado',{exact:true})).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.evaluate(()=>document.fonts.ready);await operations.screenshot({path:'.local/v5/screenshots/operations-alerts-'+testInfo.project.name+'.png',animations:'disabled'});
  }finally{
   maintenance(`delete from private.operation_notices where id='${noticeId}';delete from private.operation_dispatches where task='files';update private.operation_monitor_config set enabled=false,environment=null,origin=null,recipient=null,allowed_recipients=null,checked_at=null;`);
  }
  const recipient=await identity('pilot');
  const name=`Piloto sintético ${recipient.id.slice(0,8)}`;
  await page.getByLabel('Nombre',{exact:true}).fill(name);
  await page.getByLabel('Correo electrónico',{exact:true}).fill(recipient.email);
  const market=page.getByRole('combobox',{name:'País',exact:true});
  await expect(market.locator('option[value="RU"]')).toHaveCount(0);
  await market.selectOption('GE');
  await expect(page.getByRole('combobox',{name:'Zona horaria',exact:true})).toHaveValue('Asia/Tbilisi');
  await expect(page.locator('#pilot a[href*="/legal/countries"]')).toHaveAttribute('href','/es/legal/countries?country=GE');
  await market.selectOption('IE');
  await page.getByRole('combobox',{name:'Zona horaria',exact:true}).selectOption('Europe/Dublin');
  await page.getByRole('button',{name:'Guardar',exact:true}).click();
  await expect(page.getByRole('cell',{name,exact:true})).toBeVisible();
  const initialToken=await invitation(recipient);
  const pilotRow=page.getByRole('row').filter({has:page.getByRole('cell',{name,exact:true})});
  await pilotRow.getByRole('link',{name:'Revisar invitación',exact:true}).click();
  const invitePanel=page.locator('#invitation');
  await expect(invitePanel.getByText(recipient.email,{exact:true})).toBeVisible();
  await expect(invitePanel.getByText('Pendiente de envío',{exact:true})).toBeVisible();
  await invitePanel.getByRole('button',{name:'Reenviar invitación',exact:true}).click();
  await expect(invitePanel.getByRole('alert')).toContainText('Espera un minuto');
  // Age only the synthetic fixture; never loosen the production resend limit.
  maintenance(`update public.organization_invitations set created_at=now()-interval '2 minutes' where email='${recipient.email}' and invited_by='${userId}'`);
  await invitePanel.getByRole('button',{name:'Reenviar invitación',exact:true}).click();
  await expect(invitePanel.getByRole('status')).toContainText('Invitación guardada');
  const token=await invitation(recipient);expect(token!==initialToken).toBe(true);
  expect((await recipient.db.rpc('accept_invitation',{p_token:initialToken})).error).not.toBeNull();
  expect((await actor.admin.from('organizations').select('id').eq('name',name)).data).toHaveLength(1);
  mkdirSync('.local/qa',{recursive:true});
  await invitePanel.screenshot({path:`.local/qa/platform-invitation-${testInfo.project.name}.png`});
  const recipientContext=await browser.newContext({baseURL:new URL(page.url()).origin,viewport:page.viewportSize()});
  try{
   const pilot=await recipientContext.newPage();
   await login(pilot,recipient,`/es/invite?token=${token}`);
   await pilot.getByRole('button',{name:'Aceptar invitación',exact:true}).click();
   await expect(pilot.locator('main h1')).toHaveText('Tu equipo, de un vistazo');
   expect((await recipient.db.from('organizations').select('country,timezone').eq('name',name).single()).data).toMatchObject({country:'IE',timezone:'Europe/Dublin'});
   const base=new URL(pilot.url()).pathname;
   // Newly accepted pilots have no locations. Every operational page must guide the owner.
   for(const section of ['payments','students','classes','inventory']){
    await pilot.goto(`${base}/${section}`);
    await expect(pilot.getByRole('heading',{name:'Añade tu primera sede',exact:true})).toBeVisible();
    await expect(pilot.getByRole('link',{name:'Añadir sede',exact:true})).toBeVisible();
   }
   await pilot.getByRole('link',{name:'Añadir sede',exact:true}).click();
   const locationForm=pilot.locator('form').filter({has:pilot.locator('input[value="location"]')});
   await locationForm.getByLabel('Nombre de la sede',{exact:true}).fill('Sede piloto sintética');
   await locationForm.getByRole('button',{name:'Guardar sede 1',exact:true}).click();
   await expect(pilot.getByRole('heading',{name:'Sede piloto sintética',exact:true})).toBeVisible();
   await pilot.reload();
   await expect(pilot.getByRole('heading',{name:'Sede piloto sintética',exact:true})).toBeVisible();
   await pilot.goto(`${base}/payments`);
   await expect(pilot.locator('main h1')).toHaveText('Cuotas y cobros');
   await expect(pilot.getByRole('heading',{name:'Añade tu primera sede',exact:true})).toHaveCount(0);
   await pilot.getByRole('link',{name:'Crear cuota',exact:true}).click();
   await expect(pilot.getByRole('heading',{name:'Crear una cuota',exact:true})).toBeVisible();
   await expect(pilot.getByRole('button',{name:'Guardar cuota',exact:true})).toHaveCount(0);
   await expect(pilot.getByRole('link',{name:'Añade un alumno para crear su cuota.',exact:true})).toBeVisible();
   await expect(pilot.getByRole('link',{name:'Asigna el titular de los cobros de esta sede.',exact:true})).toBeVisible();
   await pilot.goto(`${base}/payments?view=plans`);
   await pilot.getByRole('button',{name:'Añadir tarifa',exact:true}).click();
   await expect(pilot.getByRole('dialog').getByRole('button',{name:'Guardar tarifa',exact:true})).toBeDisabled();
  }finally{await recipientContext.close();await recipient.db.auth.signOut();}
  await page.getByRole('searchbox',{name:'Buscar academia',exact:true}).fill(name);
  await page.getByRole('button',{name:'Buscar',exact:true}).click();
  await expect(page.locator('section').filter({has:page.getByRole('heading',{name:'Administración de gymindex',exact:true})}).locator('tbody tr')).toHaveCount(1);
  await expect(page.getByRole('cell',{name,exact:true})).toBeVisible();
  await page.evaluate(()=>window.scrollTo(0,0));
  mkdirSync('.local/qa',{recursive:true});
  // Filtering guarantees this explicit capture contains only the synthetic pilot.
  await page.screenshot({path:`.local/qa/platform-${testInfo.project.name}.png`,fullPage:true,caret:'initial'});
  for(const locale of ['pt','en','es']){
   await page.getByRole('link',{name:locale.toUpperCase(),exact:true}).click();
   await expect.poll(()=>new URL(page.url()).pathname).toBe(`/${locale}/platform`);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.getByRole('link',{name:'Mis academias',exact:true}).click();
  await expect(page.locator('main h1')).toHaveText('Tu equipo, de un vistazo');
  if(await page.locator('.mobile-app-nav').isVisible())await page.getByRole('button',{name:'Menú',exact:true}).click();
  await page.getByRole('link',{name:'Configuración',exact:true}).click();
  await expect(page.locator('main h1')).toHaveText('Configuración');
  await page.locator('details.settings-group').filter({has:page.getByRole('heading',{name:'Mi cuenta',exact:true})}).locator(':scope > summary').click();
  await page.getByRole('link',{name:'Administración de gymindex',exact:true}).click();
  await expect(page.locator('main h1')).toHaveText('Administración de gymindex');
  await page.getByRole('button',{name:'Cerrar sesión',exact:true}).click();
  await expect.poll(()=>new URL(page.url()).pathname).toBe('/es/login');
  await page.goto('/es/platform');
  await expect.poll(()=>new URL(page.url()).pathname).toBe('/es/login');
  await operator.auth.signOut();
  expect(runtimeErrors).toEqual([]);
 } finally {
  // Only the exact synthetic test identity loses its temporary platform role.
  maintenance(`delete from public.platform_roles where user_id='${userId}' and exists(select 1 from auth.users where id='${userId}' and email='${email}')`);
 }
});
