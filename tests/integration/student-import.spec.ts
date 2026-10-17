import {test,expect} from '@playwright/test';
import {mkdirSync} from 'node:fs';
import {academy,login} from './fixtures';

test('CSV import: preview, partial errors, offline recovery, retry, correction and concurrent deduplication',async({page,context},info)=>{
 const actor=await academy();
 await login(page,actor,`${actor.base}/students`);await expect(page).toHaveURL(new URL(`${actor.base}/students`,'http://127.0.0.1:3001').href);
 await page.getByRole('link',{name:'Importar CSV',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Importar alumnos',exact:true})).toBeVisible();
 mkdirSync('.local/v5b/screenshots',{recursive:true});await page.screenshot({path:`.local/v5b/screenshots/import-form-${info.project.name}.png`,fullPage:true});
 await page.getByLabel('Nombre de esta lista',{exact:true}).fill('CSV del equipo');
 const csv=(fixed=false)=>'id_externo,nombre,disciplina,grado,activo\n'+Array.from({length:30},(_,i)=>`${String(i).padStart(3,'0')},${i<2?'Alex Sintético':'Alumno '+i},BJJ,,true`).join('\n')+`\n030,Alumno corregible,${fixed?'Judo':'Unknown'},,true\n`;
 async function upload(fixed=false){await expect(page.getByLabel('Nombre de esta lista',{exact:true})).toHaveValue('CSV del equipo');await page.getByLabel('Archivo de alumnos',{exact:true}).setInputFiles({name:'alumnos.csv',mimeType:'text/csv',buffer:Buffer.from(csv(fixed))});await page.getByRole('button',{name:'Revisar antes de importar',exact:true}).click();await expect(page.getByRole('heading',{name:'Revisa tu lista',exact:true})).toBeVisible();}
 await upload();
 await expect(page.getByRole('status').filter({hasText:'listos para importar'})).toContainText('30 listos para importar, 0 ya importados, 1 con errores');
 expect((await actor.db.from('students').select('id',{count:'exact',head:true}).eq('organization_id',actor.org.id)).count).toBe(0);
 await page.getByRole('button',{name:'Siguiente',exact:true}).click();await expect(page.getByRole('region',{name:'Filas del archivo'})).toContainText('La disciplina no está configurada');
 await page.getByRole('checkbox',{name:'He revisado las coincidencias'}).check();
 mkdirSync('.local/v5b/screenshots',{recursive:true});await page.screenshot({path:`.local/v5b/screenshots/import-preview-${info.project.name}.png`,fullPage:true});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await context.setOffline(true);await page.getByRole('button',{name:'Importar 30 alumnos válidos',exact:true}).click();await expect(page.locator('.student-import').getByRole('alert')).toContainText('Sin conexión');
 await context.setOffline(false);await page.getByRole('button',{name:'Importar 30 alumnos válidos',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'alumnos añadidos'})).toContainText('30 alumnos añadidos');
 await page.getByRole('button',{name:'Importar otro archivo',exact:true}).click();await upload();await expect(page.getByRole('status').filter({hasText:'listos para importar'})).toContainText('0 listos para importar, 30 ya importados, 1 con errores');
 await page.getByRole('button',{name:'Elegir otro archivo',exact:true}).click();await upload(true);await page.getByRole('button',{name:'Importar 1 alumno válido',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'alumno añadido'})).toContainText('1 alumno añadido');
 await page.getByRole('link',{name:'Ver alumnos',exact:true}).click();await expect(page).toHaveURL(new URL(`${actor.base}/students?location=${actor.location}`,'http://127.0.0.1:3001').href);await expect(page.getByRole('heading',{name:'Alumnos',exact:true})).toBeVisible();await expect(page.getByRole('table')).toContainText('Alex Sintético');
 const args={p_org:actor.org.id,p_location:actor.location,p_source:'CSV del equipo',p_rows:[{line:2,external_id:'concurrent',name:'Concurrente sintético',discipline:'BJJ',grade:'',active:'true'}],p_confirm:true};
 const results=await Promise.all([actor.db.rpc('import_students',args),actor.db.rpc('import_students',args)]);
 for(const r of results)expect(r.error).toBeNull();
 expect(results.map(r=>(r.data as {created:number}).created).sort()).toEqual([0,1]);
 expect((await actor.db.from('students').select('id',{count:'exact',head:true}).eq('organization_id',actor.org.id)).count).toBe(32);
 for(const table of ['dues','payments','student_contracts'])expect((await actor.admin.from(table).select('id',{count:'exact',head:true}).eq('organization_id',actor.org.id)).count).toBe(0);
 // The independent billing worker can queue the existing owner digest for no-plan incidents.
 const mail=await actor.admin.from('email_outbox').select('template').eq('organization_id',actor.org.id);expect(mail.error).toBeNull();expect(mail.data?.every(m=>m.template==='billing_digest')).toBe(true);
 for(const locale of ['en','pt']){await page.goto(`/${locale}/app/o/${actor.org.slug}/students/import`);await expect(page.getByRole('heading',{level:1})).toHaveText(locale==='en'?'Import students':'Importar alunos');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
});
