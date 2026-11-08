import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {academy,login} from './fixtures';

test('a teacher previews a personal monthly price, keeps the paid period and leaves a sibling unchanged',async({page,context})=>{
 const actor=await academy(),entity=randomUUID(),plan=randomUUID(),student=randomUUID(),sibling=randomUUID(),contract=randomUUID(),second=randomUUID();
 expect((await actor.db.rpc('save_billing_entity',{p_org:actor.org.id,p_location:actor.location,p_id:entity,p_name:'Entidad ficticia',p_country:'ES'})).error).toBeNull();
 expect((await actor.db.rpc('create_membership_plan',{p_org:actor.org.id,p_location:actor.location,p_id:plan,p_name:'BJJ 75 EUR',p_amount:7500,p_interval:'month'})).error).toBeNull();
 const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());
 for(const[id,name,agreement]of [[student,'Primer alumno ficticio',contract],[sibling,'Segundo alumno ficticio',second]]){
  expect((await actor.db.rpc('save_student',{p_org:actor.org.id,p_location:actor.location,p_id:id,p_name:name,p_discipline:'BJJ',p_grade:'white',p_active:true})).error).toBeNull();
  expect((await actor.db.rpc('create_student_contract',{p_id:agreement,p_plan:plan,p_student:id,p_payer_name:'Familia ficticia',p_payer_email:'family@example.test',p_start:day,p_terms:'Cuota mensual ficticia de 75 EUR. Sin cobro automático.',p_provider:'manual'})).error).toBeNull();
 }
 await login(page,actor,`${actor.base}/students/${student}?location=${actor.location}#billing`);
 const panel=page.locator('.individual-price');await expect(panel.locator('.price-facts>div').nth(1)).toContainText('75,00');
 await panel.getByRole('button',{name:'Cambiar precio para este alumno'}).click();const dialog=page.getByRole('dialog');
 await dialog.locator('[name=individual_amount]').fill('50');
 await context.setOffline(true);await dialog.getByRole('button',{name:'Revisar cambio',exact:true}).click();await expect(dialog.getByRole('alert')).toContainText('Sin conexión');await expect(dialog.locator('[name=individual_amount]')).toHaveValue('50');await context.setOffline(false);
 await dialog.getByRole('button',{name:'Revisar cambio',exact:true}).click();await expect(dialog.getByRole('heading',{name:'Revisa el cambio'})).toBeFocused();
 await dialog.getByRole('button',{name:'Confirmar cambio',exact:true}).click();await expect(dialog).toBeVisible();
 await dialog.getByRole('checkbox',{name:'He acordado este cambio con quien paga.'}).check();await dialog.getByRole('button',{name:'Confirmar cambio',exact:true}).click();
 await expect(panel.getByRole('status')).toContainText('Programado:');await expect(panel.locator('.price-facts>div').nth(0)).toContainText('75,00');await expect(panel.locator('.price-facts>div').nth(1)).toContainText('50,00');
 const other=await actor.db.rpc('student_price_summary',{p_contract:second});expect(other.error).toBeNull();expect((other.data as {next_amount:number}).next_amount).toBe(7500);
 expect((await actor.db.from('membership_plans').select('amount').eq('id',plan).single()).data?.amount).toBe(7500);
 await panel.getByRole('button',{name:'Anular cambio programado',exact:true}).click();await panel.getByRole('button',{name:'Sí, anular cambio',exact:true}).click();await expect(panel.locator('.price-facts>div').nth(1)).toContainText('75,00');
 await expect(panel.getByRole('status')).toContainText('Cambio anulado');
 await panel.getByRole('button',{name:'Cambiar precio para este alumno'}).click();await expect(dialog.locator('[name=individual_amount]')).toBeVisible();
 await dialog.locator('[name=individual_amount]').fill('55');await dialog.getByRole('button',{name:'Revisar cambio',exact:true}).click();await expect(dialog.getByRole('heading',{name:'Revisa el cambio'})).toBeFocused();await expect(dialog.getByRole('checkbox')).not.toBeChecked();
});
