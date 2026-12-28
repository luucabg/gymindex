import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import {academy,identity,login,maintenance} from './fixtures';

async function overviewFixture(){
 const a=await academy(),second=randomUUID(),pupils=[randomUUID(),randomUUID(),randomUUID()];
 const rpc=async(name:string,args:Record<string,unknown>)=>{const result=await a.db.rpc(name,args);expect(result.error).toBeNull();};
 await rpc('save_organization_name',{p_org:a.org.id,p_name:'Equipo de prueba'});
 await rpc('save_location',{p_org:a.org.id,p_id:a.location,p_name:'Academia Cork',p_timezone:'Europe/Dublin'});
 await rpc('save_location',{p_org:a.org.id,p_id:second,p_name:'Academia Mislata',p_timezone:'Europe/Madrid'});
 for(const [i,location] of [a.location,second].entries()){
  await rpc('save_student',{p_org:a.org.id,p_location:location,p_id:pupils[i],p_name:i?'Alumno Mislata':'Alumno Cork',p_discipline:'BJJ',p_grade:'Blanco',p_active:true});
  await rpc('save_billing_entity',{p_org:a.org.id,p_location:location,p_id:randomUUID(),p_name:'Titular ficticio',p_country:i?'ES':'IE'});
  const due=randomUUID(),yesterday=new Date(Date.now()-86400000).toISOString().slice(0,10);
  await rpc('create_due',{p_org:a.org.id,p_location:location,p_id:due,p_student:pupils[i],p_concept:i?'Cuota Mislata pagada':'Cuota Cork parcial',p_amount:i?4000:6000,p_due:yesterday});
  await rpc('record_payment',{p_due:due,p_id:randomUUID(),p_amount:i?4000:3000,p_method:'cash',p_paid_at:new Date().toISOString(),p_reference:'Pago ficticio'});
  if(!i)await rpc('create_due',{p_org:a.org.id,p_location:location,p_id:randomUUID(),p_student:pupils[i],p_concept:'Cuota Cork vencida',p_amount:2000,p_due:yesterday});
  const start=new Date(Date.now()+86400000),local=new Intl.DateTimeFormat('sv-SE',{timeZone:i?'Europe/Madrid':'Europe/Dublin',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(start).replace(' ','T');
  await rpc('save_session',{p_org:a.org.id,p_location:location,p_id:randomUUID(),p_title:i?'BJJ fundamentos':'BJJ kimono',p_discipline:'BJJ',p_local_start:local,p_duration:60,p_status:'scheduled'});
 }
 await rpc('save_student',{p_org:a.org.id,p_location:a.location,p_id:pupils[2],p_name:'Alumno de baja',p_discipline:'BJJ',p_grade:'Blanco',p_active:false});
 return {...a,second,pupils};
}

test('overview shows real scoped totals and each action opens the matching records in ES EN PT',async({page},info)=>{
 const a=await overviewFixture();await login(page,a,a.base);const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 const stats=page.locator('.overview-stats');
 await expect(stats.locator('.overview-stat')).toHaveCount(4);
 await expect(stats.locator('.students .overview-stat-value')).toHaveText('2');
 await expect(stats.locator('.income .overview-stat-value')).toContainText('70,00');
 await expect(stats.locator('.overdue .overview-stat-value')).toHaveText('1');
 await expect(stats.locator('.overdue .overview-stat-hint')).toContainText('50,00');
 await expect(stats.locator('.attendance .overview-stat-value')).toHaveText('0');
 expect(await stats.boundingBox()).not.toBeNull();
 await stats.locator('.students a').click();await expect(page).toHaveURL(/students\?status=active/);await expect(page.locator('.app-table tbody tr')).toHaveCount(2);await expect(page.locator('.app-table')).not.toContainText('Alumno de baja');
 await page.goto(a.base);await stats.locator('.overdue a').click();await expect(page).toHaveURL(/payments\?fees=overdue#fees/);await expect(page.locator('#fees .app-table tbody tr')).toHaveCount(2);await expect(page.locator('#fees')).not.toContainText('Cuota Mislata pagada');
 await page.locator('#fees').getByRole('link',{name:'Ver todas las cuotas'}).click();await expect(page.locator('#fees .app-table tbody tr')).toHaveCount(3);
 await page.goto(a.base);await stats.locator('.income a').click();await expect(page).toHaveURL(/reports\?from=/);await expect(page.locator('.app-stats').first()).toContainText('70,00');
 await page.goto(`${a.base}?location=${a.second}`);await expect(stats.locator('.students .overview-stat-value')).toHaveText('1');await expect(stats.locator('.income .overview-stat-value')).toContainText('40,00');await expect(stats.locator('.clear .overview-stat-value')).toHaveText('0');
 await stats.locator('.students a').click();await expect(page).toHaveURL(new RegExp(`status=active.*location=${a.second}`));await expect(page.locator('.app-table')).toContainText('Alumno Mislata');await expect(page.locator('.app-table')).not.toContainText('Alumno Cork');
 const scoped=a.base+'?location='+a.second;
 await page.goto(scoped);
 await page.locator('.income-bars button').nth(4).click();
 await page.locator('.income-panel').getByRole('link',{name:'Ver informe'}).click();
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());
 const previousEnd=new Date(Date.parse(today.slice(0,8)+'01')-86400000).toISOString().slice(0,10);
 await expect(page.locator('main input[name="from"]')).toHaveValue(previousEnd.slice(0,8)+'01');
 await expect(page.locator('main input[name="to"]')).toHaveValue(previousEnd);
 expect(new URL(page.url()).searchParams.get('location')).toBe(a.second);
 await page.goto(scoped);
 await page.locator('.recent-movements').getByRole('link',{name:'Ver pagos'}).click();
 await expect(page.locator('#received-payments')).toContainText('Alumno Mislata');
 await expect(page.locator('#received-payments')).not.toContainText('Alumno Cork');
 expect(new URL(page.url()).searchParams.get('location')).toBe(a.second);
 for(const [locale,label] of [['es','Alumnos activos'],['en','Active students'],['pt','Alunos ativos']]){
  await page.goto(a.base.replace('/es/',`/${locale}/`));await expect(stats).toContainText(label);await expect(page.locator('.overview-sessions li')).toHaveCount(2);
  await page.setViewportSize({width:320,height:800});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.goto(a.base);await page.setViewportSize(info.project.name==='v3-mobile'?{width:390,height:844}:{width:1440,height:1000});
 await page.emulateMedia({reducedMotion:'reduce'});await expect(stats).toBeVisible();
 expect(await stats.locator('.overview-stat').first().evaluate(el=>getComputedStyle(el).transitionDuration)).toBe('0s');
 mkdirSync('.local/overview',{recursive:true});await page.screenshot({path:`.local/overview/${info.project.name}.png`,fullPage:true});
 if(info.project.name==='v3-desktop'){await page.context().storageState({path:'.local/overview/browser-state.json'});writeFileSync('.local/overview/browser-fixture.json',JSON.stringify({base:a.base,location:a.location,second:a.second}));}
 expect(errors).toEqual([]);
});

test('overview first use is actionable and instructors receive no financial figures',async({page})=>{
 const a=await academy();await login(page,a,a.base);
 await expect(page.locator('.overview-stat-value')).toHaveText(['0','0,00 €','0','0']);await expect(page.getByRole('heading',{name:'Para empezar'})).toBeVisible();
 await page.locator('.overview-empty').getByRole('link',{name:'Configurar horario'}).click();await expect(page).toHaveURL(/classes\?view=week/);
 const teacher=await identity('overview-teacher');maintenance(`insert into public.organization_memberships(organization_id,user_id,role) values('${a.org.id}','${teacher.id}','instructor');insert into public.staff_location_scopes values('${a.org.id}','${teacher.id}','${a.location}');`);
 await page.context().clearCookies();await login(page,teacher,a.base);
 await expect(page.locator('.overview-stat')).toHaveCount(2);await expect(page.locator('.overview-stats')).not.toContainText('€');await expect(page.locator('.overview-stats')).not.toContainText('vencidas');await expect(page.locator('.billing-attention')).toHaveCount(0);
 // Next.js can stream the denial after sending HTTP headers. Assert the rendered boundary and absence of finance controls.
 await page.goto(`${a.base}/payments`);await expect(page.getByRole('heading',{name:'404',exact:true})).toBeVisible();await expect(page.getByText('Esta página no está disponible o no tienes acceso.')).toBeVisible();await expect(page.locator('.app-table,.billing-attention,.app-editor')).toHaveCount(0);
});
