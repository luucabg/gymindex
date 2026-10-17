import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import {academy,login} from './fixtures';

test('collection settings persist per recipient and the student form uses only available methods',async({page},info)=>{
 const a=await academy(),entity=randomUUID(),other=randomUUID(),loc2=randomUUID(),student=randomUUID(),plan=randomUUID();
 const rpc=async(name:string,args:Record<string,unknown>)=>{const r=await a.db.rpc(name,args);expect(r.error).toBeNull();return r.data;};
 await rpc('save_billing_entity',{p_org:a.org.id,p_location:a.location,p_id:entity,p_name:'Titular de pruebas España',p_country:'ES'});
 await rpc('save_location',{p_org:a.org.id,p_id:loc2,p_name:'Sede de pruebas Brasil',p_timezone:'America/Sao_Paulo'});
 await rpc('save_billing_entity',{p_org:a.org.id,p_location:loc2,p_id:other,p_name:'Titular de pruebas Brasil',p_country:'BR'});
 await rpc('save_student',{p_org:a.org.id,p_location:a.location,p_id:student,p_name:'Alumno de pruebas',p_discipline:'BJJ',p_grade:'Blanco',p_active:true});
 await rpc('create_plan',{p_org:a.org.id,p_location:a.location,p_id:plan,p_name:'Mensual de pruebas',p_amount:7500});
 // Synthetic connection metadata in the isolated Docker database. No Square API calls.
 if(process.env.NEXT_PUBLIC_SUPABASE_URL!=='http://127.0.0.1:54321')throw new Error('Local database required');
 execFileSync('docker',['exec','-i','supabase_db_gymindex-local','psql','-v','ON_ERROR_STOP=1','-U','postgres','-d','postgres'],{
  input:`insert into public.square_connections(billing_entity_id,organization_id,merchant_id,country,locations,expires_at) values('${entity}','${a.org.id}','synthetic-${entity}','ES','[{"id":"synthetic-location","name":"Local de prueba","currency":"EUR","status":"ACTIVE"}]',now()+interval '30 days');`,stdio:['pipe','pipe','pipe'],timeout:10000,
 });
 try{
 await rpc('assign_square_location',{p_location:a.location,p_square_location:'synthetic-location'});
 await login(page,a);
 await expect(page).toHaveURL(new URL(a.base,'http://127.0.0.1:3001').href);
 await page.goto(`${a.base}/payments`);
 await page.getByRole('link',{name:'Configurar cobros',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Configurar cobros',exact:true})).toBeInViewport();
 await page.getByRole('combobox',{name:'Titular de los cobros',exact:true}).selectOption(entity);
 await page.getByRole('button',{name:'Ver opciones',exact:true}).click();
 const settings=page.locator('#collection-settings');
 await expect(settings.getByRole('heading',{name:'Cómo cobras a tus alumnos'})).toBeVisible();
 const square=settings.getByRole('region',{name:'Square',exact:true});
 await square.getByRole('button',{name:'Usar para nuevas cuotas',exact:true}).click();
 await expect(square.getByRole('status')).toHaveText('Guardado');
 await page.reload();await expect(square).toContainText('Preferido para nuevas cuotas');
 expect((await rpc('tuition_collection_options',{p_location:a.location})).preferred).toBe('square');
 expect((await rpc('tuition_collection_options',{p_location:loc2})).preferred).toBeNull();
 await page.getByRole('combobox',{name:'Titular de los cobros',exact:true}).selectOption(other);
 await page.getByRole('button',{name:'Ver opciones',exact:true}).click();
 await expect(settings).toContainText('Square no está habilitado en gymindex para este país.');
 await expect(settings.getByRole('button',{name:'Conectar Square Sandbox'})).toHaveCount(0);
 await page.goto(`${a.base}/students/${student}`);
 const billing=page.locator('#billing');
 await expect(billing.getByRole('combobox',{name:'Cómo se cobra esta cuota',exact:true})).toHaveValue('square');
 await expect(billing.locator('select[name=provider] option[value=stripe]')).toHaveCount(0);
 await billing.getByRole('combobox',{name:'Cómo se cobra esta cuota',exact:true}).selectOption('manual');
 await billing.getByLabel('Condiciones acordadas',{exact:true}).fill('Condiciones sintéticas acordadas para este recorrido.');
 await billing.getByLabel('He comprobado el plan y las condiciones con el pagador.',{exact:true}).check();
 await billing.getByRole('button',{name:'Guardar contratación',exact:true}).click();
 await expect.poll(async()=>(await a.db.from('student_contracts').select('provider').eq('student_id',student).maybeSingle()).data?.provider).toBe('manual');
 await page.goto(`${a.base}/payments?setup=collections&billing_entity=${entity}`);
 await settings.locator('.tuition-manual').getByRole('button',{name:'Usar para nuevas cuotas',exact:true}).click();
 await expect(settings.locator('.tuition-manual').getByRole('status')).toHaveText('Guardado');
 expect((await a.db.from('student_contracts').select('provider').eq('student_id',student).single()).data?.provider).toBe('manual');
 await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 for(const locale of ['en','pt']){
  await page.goto(`/${locale}/app/o/${a.org.slug}/payments?setup=collections&billing_entity=${entity}`);
  await expect(settings.getByRole('heading',{name:locale==='en'?'How you collect student fees':'Como cobra aos seus alunos'})).toBeVisible();
 }
 await page.goto(`${a.base}/payments?setup=collections&billing_entity=${entity}`);
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(settings).toBeVisible();
 mkdirSync('.local/evidence',{recursive:true});await settings.screenshot({path:`.local/evidence/tuition-settings-${info.project.name}.png`});
 if(info.project.name==='collection-desktop')writeFileSync('.local/tuition-ui-fixture.json',JSON.stringify({email:a.email,password:a.password,base:a.base,entity,student}));
 }finally{
  // Close only this credential-free fixture so the local worker cannot poll a fake merchant.
  execFileSync('docker',['exec','-i','supabase_db_gymindex-local','psql','-v','ON_ERROR_STOP=1','-U','postgres','-d','postgres'],{
   input:`begin;
    update public.square_connections c set status='disconnected' where billing_entity_id='${entity}' and merchant_id='synthetic-${entity}' and not exists(select 1 from private.square_credentials s where s.billing_entity_id=c.billing_entity_id);
    delete from public.provider_events e using public.square_connections c where c.billing_entity_id='${entity}' and c.merchant_id='synthetic-${entity}' and c.status='disconnected' and not exists(select 1 from private.square_credentials s where s.billing_entity_id=c.billing_entity_id) and e.provider='square' and e.account_id=c.merchant_id and e.event_type='gymindex.square.disputes';
    commit;`,stdio:['pipe','pipe','pipe'],timeout:10000,
  });
 }
});

test('create the first recipient and reuse it for a second location',async({page})=>{
 const a=await academy();await login(page,a);await expect(page).toHaveURL(new URL(a.base,'http://127.0.0.1:3001').href);
 await page.goto(`${a.base}/payments?setup=collections`);
 await expect(page.getByRole('heading',{name:'¿Quién recibe el dinero?',exact:true})).toBeVisible();
 await page.getByLabel('Nombre del titular',{exact:true}).fill('Titular nuevo de pruebas');
 await page.getByRole('combobox',{name:'País del titular',exact:true}).selectOption('IE');
 await page.getByRole('button',{name:'Guardar titular',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Titular nuevo de pruebas',exact:true})).toBeVisible();
 await expect(page.locator('#billing-entities')).toHaveCount(0);
 expect((await a.db.from('billing_entities').select('name,country').eq('organization_id',a.org.id)).data).toEqual([{name:'Titular nuevo de pruebas',country:'IE'}]);
 const second=randomUUID();expect((await a.db.rpc('save_location',{p_org:a.org.id,p_id:second,p_name:'Segunda sede de pruebas',p_timezone:'Europe/Dublin'})).error).toBeNull();
 await page.reload();
 await page.getByRole('combobox',{name:'Usar un titular ya configurado',exact:true}).selectOption({label:'Titular nuevo de pruebas (Irlanda)'});
 await page.getByRole('button',{name:'Usar este titular',exact:true}).click();
 await expect(page.locator('#billing-entities')).toHaveCount(0);
 const entities=(await a.db.from('billing_entities').select('id').eq('organization_id',a.org.id)).data;expect(entities).toHaveLength(1);
 const links=(await a.db.from('location_billing_entities').select('billing_entity_id,location_id').eq('organization_id',a.org.id)).data;
 expect(links).toHaveLength(2);expect(links?.every(link=>link.billing_entity_id===entities![0].id)).toBe(true);
 await expect(page.locator('.tuition-recipient')).toContainText('Segunda sede de pruebas');
});
