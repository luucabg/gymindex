import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {academy,login} from './fixtures';

// Route-based failure injection requires direct requests; PWA has its own suite.
test.use({serviceWorkers:'block'});

test('Reports and owner exports download real scoped data and recover from an interrupted copy',async({page},info)=>{
 const owner=await academy(),student=randomUUID(),due=randomUUID(),today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());
 expect((await owner.db.rpc('save_billing_entity',{p_org:owner.org.id,p_location:owner.location,p_id:randomUUID(),p_name:'Titular ficticio de exportación',p_country:'ES'})).error).toBeNull();
 expect((await owner.db.rpc('save_student',{p_org:owner.org.id,p_location:owner.location,p_id:student,p_name:'Alumno de exportación ficticio',p_discipline:'BJJ',p_grade:'White'})).error).toBeNull();
 expect((await owner.db.rpc('create_due',{p_org:owner.org.id,p_location:owner.location,p_id:due,p_student:student,p_concept:'Cuota ficticia',p_amount:1000,p_due:today})).error).toBeNull();
 expect((await owner.db.rpc('record_payment',{p_due:due,p_id:randomUUID(),p_amount:1000,p_method:'cash',p_paid_at:new Date().toISOString(),p_reference:'Registro ficticio de exportación'})).error).toBeNull();
 let exportsRequested=0;page.on('request',request=>{if(new URL(request.url()).pathname==='/api/reports')exportsRequested++;});
 await login(page,owner,`${owner.base}/payments`);
 await page.getByRole('link',{name:'Pagos recibidos',exact:true}).click();
 const paymentExport=page.getByRole('link',{name:'Exportar CSV',exact:true});await expect(paymentExport).toBeVisible();
 await page.waitForLoadState('networkidle',{timeout:5000});expect(exportsRequested).toBe(0);
 const [paymentCsv]=await Promise.all([page.waitForEvent('download'),paymentExport.click()]);
 expect(await readFile((await paymentCsv.path())!,'utf8')).toContain('"1000","EUR","cash","Registro ficticio de exportación"');expect(exportsRequested).toBe(1);
 await expect(page.locator('main h1')).toHaveText('Cuotas y cobros');
 await page.goto(`${owner.base}/reports?from=${today}&to=${today}`);
 await expect(page.locator('.app-stats').first()).toContainText('10,00');
 const exportReport=page.getByRole('link',{name:'Exportar pagos de cuotas (CSV)',exact:true});
 await page.route('**/api/reports?*',route=>route.fulfill({status:422,json:{error:'report_limit_use_date_range'}}),{times:1});
 await exportReport.click();
 await expect(page.locator('main').getByRole('alert')).toContainText('periodo más corto');
 await expect(page.locator('main h1')).toHaveText('Informes');
 const [report]=await Promise.all([page.waitForEvent('download'),exportReport.click()]);
 await expect(page.locator('main').getByRole('alert')).toHaveCount(0);
 expect(await readFile((await report.path())!,'utf8')).toContain('"1000","EUR","cash","Registro ficticio de exportación"');
 const tomorrow=new Date(Date.parse(today)+86400000).toISOString().slice(0,10);
 await page.getByLabel('Desde',{exact:true}).fill(tomorrow);await page.getByRole('button',{name:'Actualizar',exact:true}).click();await expect(page.locator('main').getByRole('alert')).toContainText('Elige fechas válidas');
 await expect(page.getByRole('link',{name:'Exportar pagos de cuotas (CSV)',exact:true})).toHaveCount(0);
 await page.goto(`${owner.base}/settings#data-export`);const block=page.locator('#data-export');
 await page.route('**/api/organization-export?*',route=>route.request().url().includes('table=students')?route.abort():route.continue());
 await block.getByRole('button',{name:'Alumnos en CSV',exact:true}).click();await expect(block.getByRole('alert')).toContainText('No se ha completado');await page.unrouteAll({behavior:'wait'});
 const [csv]=await Promise.all([page.waitForEvent('download'),block.getByRole('button',{name:'Alumnos en CSV',exact:true}).click()]);
 expect(await readFile((await csv.path())!,'utf8')).toContain('Alumno de exportación ficticio');
 const [json]=await Promise.all([page.waitForEvent('download'),block.getByRole('button',{name:'Todos los registros',exact:true}).click()]);
 const exported=JSON.parse(await readFile((await json.path())!,'utf8'));expect(exported.complete).toBe(true);expect(exported.data.students.map((s:{id:string})=>s.id)).toEqual([student]);
 await expect(block.getByRole('status')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:info.outputPath('export-complete.png')});
});
