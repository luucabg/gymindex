import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {academy,identity,invitation,login,maintenance} from './fixtures';

test('an academy admin finds the pause from payments, reviews it and schedules a restart',async({page,browser},info)=>{
 const owner=await academy(),admin=await identity('pause-admin'),student=randomUUID(),plan=randomUUID(),contract=randomUUID();
 expect((await owner.db.rpc('invite_member',{p_org:owner.org.id,p_email:admin.email,p_role:'admin',p_locations:[owner.location]})).error).toBeNull();
 expect((await admin.db.rpc('accept_invitation',{p_token:await invitation(admin)})).error).toBeNull();
 const rpc=async(name:string,args:Record<string,unknown>)=>{
  const result=await admin.db.rpc(name,args);expect(result.error).toBeNull();return result.data;
 };
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date());
 const [year,month]=today.split('-').map(Number);
 const start=new Date(Date.UTC(year,month-1,1)).toISOString().slice(0,10),next=new Date(Date.UTC(year,month,1)).toISOString().slice(0,10);
 await rpc('save_billing_entity',{p_org:owner.org.id,p_location:owner.location,p_id:randomUUID(),p_name:'Entidad ficticia',p_country:'ES'});
 await rpc('create_membership_plan',{p_org:owner.org.id,p_location:owner.location,p_id:plan,p_name:'BJJ mensual',p_amount:7500,p_interval:'month'});
 await rpc('save_student',{p_org:owner.org.id,p_location:owner.location,p_id:student,p_name:'Alumno de pausa ficticio',p_discipline:'BJJ',p_grade:'white',p_active:true});
 await rpc('create_student_contract',{p_id:contract,p_plan:plan,p_student:student,p_payer_name:'Pagador ficticio',p_payer_email:'payer@example.test',p_start:start,p_terms:'Mensualidad ficticia, pago manual.',p_provider:'manual'});
 const fee=randomUUID();
 await rpc('create_service_due',{p_id:fee,p_contract:contract,p_start:start,p_end:next,p_due:start});
 await rpc('record_payment_on_date',{p_due:fee,p_id:randomUUID(),p_amount:7500,p_method:'cash',p_day:today,p_reference:'Recibo ficticio'});
 await login(page,admin,`${owner.base}/payments?location=${owner.location}`);
 await page.getByRole('link',{name:'Alumno de pausa ficticio',exact:true}).click();
 const billing=page.locator('#billing'),panel=billing.locator('.membership-pause'),dialog=page.getByRole('dialog');
 const pause=panel.getByRole('button',{name:'Pausar cuota',exact:true});
 await pause.click();await expect(dialog).toHaveAccessibleDescription(/Se conservan las cuotas emitidas y el acceso pagado/);
 await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(pause).toBeFocused();
 await pause.click();await expect.poll(async()=>(await dialog.boundingBox())?.height??Infinity).toBeLessThan(440);
 await dialog.screenshot({path:info.outputPath('pausar-cuota.png'),animations:'disabled'});
 await dialog.getByRole('button',{name:'Programar pausa',exact:true}).click();
 await expect(panel.getByRole('status')).toContainText('Pausa desde el');await expect(billing).toContainText('Acceso autorizado');
 await expect(dialog).toHaveCount(0);
 await panel.screenshot({path:info.outputPath('pausa-programada.png'),animations:'disabled'});

 await page.getByText('Enlace para el pagador',{exact:true}).click();await page.getByRole('button',{name:'Crear enlace y QR',exact:true}).click();
 const personal=page.getByLabel('Enlace personal',{exact:true});await expect(personal).toBeVisible();
 const payerContext=await browser.newContext(),payer=await payerContext.newPage();
 await payer.goto(await personal.inputValue());
 await expect(payer.getByRole('status').filter({hasText:'Pausa desde el'})).toContainText('El acceso pagado sigue vigente.');
 await expect(payer.getByText('Próxima renovación prevista',{exact:false})).toHaveCount(0);
 await payerContext.close();

 await panel.getByRole('button',{name:'Anular pausa',exact:true}).click();await dialog.getByRole('button',{name:'Confirmar anulación',exact:true}).click();
 await expect(pause).toBeVisible();
 await pause.click();await dialog.getByRole('button',{name:'Programar pausa',exact:true}).click();
 await expect(panel.getByRole('status')).toContainText('Pausa desde el');
 const state=await rpc('student_financial_position',{p_student:student}) as {pause:{id:string}};
 // Move the synthetic contract through time without touching the local clock.
 maintenance(`update public.student_contracts set starts_on=starts_on-interval '1 month' where id='${contract}';
  update public.dues set service_period_start=service_period_start-interval '1 month',service_period_end=service_period_end-interval '1 month' where id='${fee}';
  update public.student_contract_pauses set starts_on='${start}' where id='${state.pause.id}';`);
 await page.reload();await expect(billing).toContainText('Acceso en pausa');
 await panel.getByRole('button',{name:'Reanudar cuota',exact:true}).click();
 await expect(dialog).toHaveAccessibleDescription(/Los meses en pausa quedan sin cuota/);
 await dialog.getByRole('button',{name:'Programar reanudación',exact:true}).click();
 await expect(panel.getByRole('status')).toContainText('En pausa. Se reanuda el');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
