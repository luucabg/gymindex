import {test,expect} from '@playwright/test';
import {mkdirSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {academy,login} from './fixtures';

test('opening import on mobile: review totals, correct a row, retry offline, retain coverage and prevent duplicates',async({page,context},info)=>{
 const actor=await academy();
 expect((await actor.db.rpc('save_billing_entity',{p_org:actor.org.id,p_location:actor.location,p_id:randomUUID(),p_name:'Titular ficticio',p_country:'ES'})).error).toBeNull();
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date()),first=today.slice(0,8)+'01';
 const next=new Date(today+'T12:00:00Z');next.setUTCMonth(next.getUTCMonth()+1,0);const last=next.toISOString().slice(0,10);
 const csv=(valid=true)=>`id_externo,nombre,disciplina,grado,activo,plan_anterior,saldo_pendiente,pagado_desde,pagado_hasta,moneda\n001,Alumno inicial ficticio,BJJ,,true,Mensual anterior,25.50,${first},${last},EUR\n002,Segundo alumno ficticio,Judo,,true,Plan anterior,${valid?'10':'-10'},,,EUR\n`;
 await login(page,actor,`${actor.base}/students/import`);
 await expect(page.getByRole('heading',{name:'Importar alumnos',exact:true})).toBeVisible();
 await page.getByLabel('Incluir deuda y períodos ya pagados',{exact:true}).check();
 await page.getByLabel('Nombre de esta lista',{exact:true}).fill('Origen ficticio piloto');
 await page.getByLabel('Fecha de corte',{exact:true}).fill(today);
 async function upload(valid=true){await page.getByLabel('Archivo de alumnos',{exact:true}).setInputFiles({name:'situacion.csv',mimeType:'text/csv',buffer:Buffer.from(csv(valid))});await page.getByRole('button',{name:'Revisar antes de importar',exact:true}).click();await expect(page.getByRole('heading',{name:'Revisa tu lista',exact:true})).toBeVisible();}
 await upload(false);await expect(page.locator('.student-import').getByRole('alert')).toContainText('no se guarda nada');
 await expect(page.getByRole('button',{name:/Importar \d+ alumno/})).toHaveCount(0);
 expect((await actor.db.from('students').select('id',{count:'exact',head:true}).eq('organization_id',actor.org.id)).count).toBe(0);
 await page.getByRole('button',{name:'Elegir otro archivo',exact:true}).click();
 await expect(page.getByLabel('Incluir deuda y períodos ya pagados',{exact:true})).toBeChecked();
 await expect(page.getByLabel('Fecha de corte',{exact:true})).toHaveValue(today);
 await upload();
 await expect(page.getByRole('region',{name:'Totales de la situación inicial'})).toContainText('35,50');
 await expect(page.getByRole('region',{name:'Filas del archivo'})).toContainText('Mensual anterior');
 await page.getByRole('checkbox',{name:'He comprobado los totales'}).check();
 mkdirSync('.local/pilot-import/screenshots',{recursive:true});
 await page.screenshot({path:`.local/pilot-import/screenshots/${info.project.name}-preview.png`,fullPage:true,animations:'disabled'});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await context.setOffline(true);await page.getByRole('button',{name:'Importar 2 alumnos válidos',exact:true}).click();
 await expect(page.locator('.student-import').getByRole('alert')).toContainText('Sin conexión');
 await context.setOffline(false);await page.getByRole('button',{name:'Importar 2 alumnos válidos',exact:true}).click();
 await expect(page.getByRole('status').filter({hasText:'situaciones iniciales guardadas'})).toContainText('2 situaciones iniciales');
 await page.getByRole('button',{name:'Importar otro archivo',exact:true}).click();await upload();
 await expect(page.getByRole('status').filter({hasText:'listos para importar'})).toContainText('0 listos para importar, 2 ya importados, 0 con errores');
 const opening=await actor.db.from('student_opening_positions').select('*').eq('organization_id',actor.org.id).eq('external_id','001').single();expect(opening.error).toBeNull();
 for(const table of ['student_contracts','payments','billing_operations'])expect((await actor.admin.from(table).select('id',{count:'exact',head:true}).eq('organization_id',actor.org.id)).count).toBe(0);
 const debt=await actor.db.rpc('fee_balances',{p_org:actor.org.id});expect(debt.error).toBeNull();expect(debt.data?.reduce((sum:number,r:{outstanding:number})=>sum+Number(r.outstanding),0)).toBe(3550);
 await page.getByRole('link',{name:'Ver alumnos',exact:true}).click();await page.getByRole('link',{name:'Alumno inicial ficticio',exact:true}).click();
 await expect(page.locator('#billing')).toContainText('Acceso autorizado');await expect(page.locator('#billing')).toContainText('25,50');
 await page.locator('#billing').getByText('Situación del sistema anterior',{exact:true}).click();
 await expect(page.locator('#billing')).toContainText('Mensual anterior');
 await page.locator('#billing').scrollIntoViewIfNeeded();await page.screenshot({path:`.local/pilot-import/screenshots/${info.project.name}-record.png`,fullPage:false,animations:'disabled'});
 for(const locale of ['en','pt']){await page.goto(`/${locale}/app/o/${actor.org.slug}/students/import`);await page.getByRole('checkbox').check();await expect(page.getByRole('textbox',{name:locale==='en'?'List name':'Nome desta lista',exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 // Two submissions of the same reviewed batch serialize in PostgreSQL.
 const rows=[{line:2,external_id:'003',name:'Concurrente inicial ficticio',discipline:'BJJ',grade:'',active:'true',previous_plan:'Mensual',overdue_amount:'500',currency:'EUR',paid_from:'',paid_through:''}];
 const args={p_org:actor.org.id,p_location:actor.location,p_source:'Origen ficticio piloto',p_cutoff:today,p_rows:rows};
 const preview=await actor.db.rpc('import_student_opening',args);expect(preview.error).toBeNull();
 const token=(preview.data as {opening:{review_token:string}}).opening.review_token;
 const results=await Promise.all([1,2].map(()=>actor.db.rpc('import_student_opening',{...args,p_confirm:true,p_legacy_stopped:true,p_review_token:token})));
 for(const result of results)expect(result.error).toBeNull();
 expect(results.map(r=>(r.data as {opening:{saved:number}}).opening.saved).sort()).toEqual([0,1]);
});
