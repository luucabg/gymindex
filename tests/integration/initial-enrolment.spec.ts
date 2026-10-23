import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {academy,login} from './fixtures';

test('monthly enrolment shows one initial fee, preserves old contracts and exempts existing pupils',async({page},info)=>{
 const a=await academy(),entity=randomUUID(),student=randomUUID(),existing=randomUUID(),old=randomUUID(),plain=randomUUID(),prior=randomUUID();
 const rpc=async(name:string,args:Record<string,unknown>)=>{const r=await a.db.rpc(name,args);expect(r.error).toBeNull();return r.data;};
 await rpc('save_billing_entity',{p_org:a.org.id,p_location:a.location,p_id:entity,p_name:'Titular ficticio',p_country:'ES'});
 for(const [id,name] of [[student,'Alumno nuevo ficticio'],[existing,'Alumno antiguo ficticio'],[old,'Cuota anterior ficticia']])await rpc('save_student',{p_org:a.org.id,p_location:a.location,p_id:id,p_name:name,p_discipline:'BJJ',p_grade:'Blanco',p_active:true});
 await rpc('create_membership_plan',{p_org:a.org.id,p_location:a.location,p_id:plain,p_name:'Tarifa anterior',p_amount:7500,p_interval:'month'});
 await rpc('create_student_contract',{p_id:prior,p_plan:plain,p_student:old,p_payer_name:'Pagador ficticio',p_payer_email:'enrolment@example.test',p_start:'2027-01-31',p_terms:'Condiciones ficticias previas a la matrícula.',p_provider:'manual'});
 const original=(await a.db.from('student_contracts').select('*').eq('id',prior).single()).data;
 await login(page,a,`${a.base}/payments?view=plans`);
 await page.goto(`${a.base}/payments?view=plans`);
 await page.getByRole('button',{name:'Añadir tarifa',exact:true}).click();
 const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();
 await dialog.locator('input[name="name"]').fill('Mensualidad con matrícula');
 await dialog.getByLabel('Precio al mes (EUR)',{exact:true}).fill('75');
 await dialog.getByLabel('Añadir matrícula al primer pago',{exact:true}).check();
 await dialog.getByLabel('Matrícula, una sola vez (EUR)',{exact:true}).fill('30');
 await expect(dialog.getByRole('status')).toContainText('105,00');
 mkdirSync('.local/enrolment',{recursive:true});
 await dialog.screenshot({path:`.local/enrolment/price-${info.project.name}.png`});
 await dialog.getByRole('button',{name:'Guardar tarifa',exact:true}).click();
 await expect.poll(async()=>(await a.db.from('membership_plans').select('id').eq('name','Mensualidad con matrícula').eq('organization_id',a.org.id).maybeSingle()).data?.id).toBeTruthy();
 const plan=(await a.db.from('membership_plans').select('*').eq('name','Mensualidad con matrícula').eq('organization_id',a.org.id).single()).data!;
 expect(plan.enrolment_fee).toBe(3000);expect(plan.amount).toBe(7500);
 for(const [id,choice,fee] of [[student,'charge',3000],[existing,'existing',0]] as const){
  await page.goto(`${a.base}/students/${id}`);
  const billing=page.locator('#billing');
  await billing.getByRole('combobox',{name:'Plan',exact:true}).selectOption(plan.id);
  await expect(billing.getByRole('combobox',{name:'Matrícula de este alumno',exact:true})).toHaveValue('');
  await expect(billing.getByRole('combobox',{name:'Matrícula de este alumno',exact:true})).toHaveAttribute('required','');
  await billing.getByRole('combobox',{name:'Matrícula de este alumno',exact:true}).selectOption(choice);
  await billing.getByLabel('Inicio de la cuota',{exact:true}).fill('2027-01-31');
  const summary=billing.locator('.membership-summary');await expect(summary).toContainText(fee?'105,00':'75,00');await expect(summary).toContainText('28 de febrero de 2027');
  await billing.getByLabel('Condiciones acordadas',{exact:true}).fill('Prueba ficticia. Mensualidad desde el alta y matrícula inicial según el desglose.');
  await billing.getByLabel('He comprobado el plan y las condiciones con el pagador.',{exact:true}).check();
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await summary.screenshot({path:`.local/enrolment/contract-${choice}-${info.project.name}.png`});
  await billing.getByRole('button',{name:'Guardar contratación',exact:true}).click();
  await expect.poll(async()=>(await a.db.from('student_contracts').select('enrolment_fee').eq('student_id',id).maybeSingle()).data?.enrolment_fee).toBe(fee);
  const saved=(await a.db.from('student_contracts').select('*').eq('student_id',id).single()).data!;
  expect(saved.enrolment_choice).toBe(choice);expect(saved.starts_on).toBe('2027-01-31');
  await page.reload();await expect(billing).toContainText(fee?'Primer pago':'Sin matrícula adicional.');
 }
 expect((await a.db.from('student_contracts').select('*').eq('id',prior).single()).data).toEqual(original);
 for(const locale of ['en','pt']){
  await page.goto(`/${locale}/app/o/${a.org.slug}/payments?view=plans`);
  await page.getByRole('button',{name:locale==='en'?'Add membership price':'Adicionar tarifa',exact:true}).click();
  const d=page.getByRole('dialog');await d.getByRole('checkbox').check();await expect(d.getByLabel(locale==='en'?'One-time enrolment fee (EUR)':'Inscrição, uma única vez (EUR)',{exact:true})).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
