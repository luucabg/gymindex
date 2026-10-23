import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {academy,login,identity,maintenance} from './fixtures';

test('SaaS grace banner, editing, expiry, exports and recovery agree with database permissions',async({page},info)=>{
 const a=await academy();
 maintenance(`update public.saas_accounts set status='active',stripe_subscription_id='sub_synthetic_${a.org.slug}',stripe_account_id='acct_synthetic',current_period_end=now()+interval '1 day' where organization_id='${a.org.id}';update public.saas_accounts set status='past_due' where organization_id='${a.org.id}';`);
 await login(page,a,a.base+'/students');
 await expect(page.locator('.trial-banner')).toContainText('Puedes seguir trabajando hasta');
 await expect(page.getByRole('button',{name:'Añadir alumno',exact:true}).first()).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 mkdirSync('.local/pilot',{recursive:true});await page.screenshot({path:'.local/pilot/grace-'+info.project.name+'.png',fullPage:true,caret:'initial',animations:'disabled'});
 maintenance(`update public.saas_accounts set payment_grace_ends_at=now()-interval '1 second' where organization_id='${a.org.id}';`);
 await page.reload();await expect(page.locator('.trial-banner')).toContainText('Puedes consultar tus datos');
 await expect(page.getByRole('button',{name:'Añadir alumno',exact:true})).toHaveCount(0);
 const blocked=await a.db.rpc('save_student',{p_org:a.org.id,p_location:a.location,p_id:randomUUID(),p_name:'Alumno bloqueado ficticio',p_discipline:'BJJ',p_grade:'',p_active:true});expect(blocked.error?.message).toContain('trial_expired');
 await page.goto(a.base+'/settings#data-export');await expect(page.getByRole('button',{name:'Alumnos en CSV',exact:true})).toBeVisible();
 maintenance(`update public.saas_accounts set status='active' where organization_id='${a.org.id}';`);
 await page.goto(a.base+'/students');await expect(page.locator('.trial-banner')).toHaveCount(0);await expect(page.getByRole('button',{name:'Añadir alumno',exact:true}).first()).toBeVisible();
});

test('reservation identifies its buyer, scopes search, preserves a draft and displays the saved buyer',async({page},info)=>{
 const a=await academy(),other=await academy(),student=randomUUID(),variant=randomUUID();
 expect((await a.db.rpc('save_student',{p_org:a.org.id,p_location:a.location,p_id:student,p_name:'Alex comprador ficticio',p_discipline:'BJJ',p_grade:'',p_active:true})).error).toBeNull();
 expect((await a.db.rpc('create_stock_product',{p_org:a.org.id,p_id:variant,p_name:'Kimono ficticio',p_variant:'Standard',p_sku:'',p_price:5000,p_location:a.location,p_quantity:2})).error).toBeNull();
 await login(page,a,a.base+'/inventory');await page.getByRole('button',{name:'Reservar material',exact:true}).click();const dialog=page.getByRole('dialog');
 await dialog.getByRole('button',{name:'Confirmar reserva',exact:true}).click();expect((await a.db.from('stock_orders').select('id').eq('organization_id',a.org.id)).data).toHaveLength(0);
 await dialog.getByRole('combobox',{name:'¿Para quién es la reserva?',exact:true}).selectOption('student');
 await expect(dialog.getByRole('option',{name:'Alex comprador ficticio',exact:true})).toBeAttached();
 await dialog.getByRole('combobox',{name:'Alumno comprador',exact:true}).selectOption(student);await dialog.getByRole('combobox',{name:'Producto',exact:true}).selectOption(variant);
 await dialog.getByRole('button',{name:'Cerrar',exact:true}).click();await page.getByRole('button',{name:'Reservar material',exact:true}).click();await expect(dialog.getByRole('combobox',{name:'Alumno comprador',exact:true})).toHaveValue(student);
 mkdirSync('.local/pilot',{recursive:true});await page.screenshot({path:'.local/pilot/reservation-'+info.project.name+'.png',fullPage:true,caret:'initial',animations:'disabled'});
 await dialog.getByRole('button',{name:'Confirmar reserva',exact:true}).click();await expect(page.locator('#order')).toContainText('Alex comprador ficticio');
 await page.reload();await expect(page.locator('#order')).toContainText('Alex comprador ficticio');expect((await a.db.from('stock_orders').select('student_id').eq('organization_id',a.org.id)).data).toEqual([{student_id:student}]);
 await page.locator('#order summary').filter({hasText:'Registrar pago o devolución'}).click();const money=page.locator('#order form').filter({has:page.locator('input[name=operation][value=money]')});
 await money.getByRole('combobox',{name:'Método',exact:true}).selectOption('external_card');await money.getByLabel('Importe (EUR)',{exact:true}).fill('50');await money.getByLabel('Motivo',{exact:true}).fill('Justificante ficticio de terminal');
 await money.getByRole('button',{name:'Confirmar movimiento recibido',exact:true}).click();expect((await a.db.from('stock_transactions').select('id').eq('organization_id',a.org.id)).data).toHaveLength(0);
 await money.getByLabel('Referencia del justificante',{exact:true}).fill('SYN-TERMINAL-1');await money.getByRole('button',{name:'Confirmar movimiento recibido',exact:true}).click();await expect(money.getByRole('status')).toHaveText('Guardado');
 await page.locator('#order summary').filter({hasText:'Movimientos de esta venta'}).click();await expect(page.locator('#order')).toContainText('SYN-TERMINAL-1');expect((await a.db.from('stock_transactions').select('method,external_reference').eq('organization_id',a.org.id)).data).toEqual([{method:'external_card',external_reference:'SYN-TERMINAL-1'}]);
 const denied=await page.request.get('/api/stock-buyers?location='+other.location);expect(denied.ok()).toBe(false);expect(await denied.text()).not.toContain('Alex');
 const teacher=await identity('buyer-teacher');maintenance(`insert into public.organization_memberships(organization_id,user_id,role) values('${a.org.id}','${teacher.id}','instructor');insert into public.staff_location_scopes values('${a.org.id}','${teacher.id}','${a.location}');`);
 await login(page,teacher,a.base+'/classes');expect((await page.request.get('/api/stock-buyers?location='+a.location)).ok()).toBe(false);
});

test('class creation has its own page, retains filters and handles a failed save without losing the draft',async({page},info)=>{
 const a=await academy(),base=a.base+'/classes';await login(page,a,base+'?view=history&q=BJJ&location='+a.location);
 await expect(page.locator('input[name=title]')).toHaveCount(0);await page.getByRole('link',{name:'Añadir sesión puntual',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Crear clase',exact:true})).toBeVisible();await expect(page.locator('table')).toHaveCount(0);
 const form=page.locator('#class-form form');await form.getByLabel('Nombre de la clase',{exact:true}).fill('BJJ clase ficticia');await form.getByRole('combobox',{name:'Disciplina',exact:true}).selectOption('BJJ');
 // Madrid's spring clock change contains no 02:30. The SQL validation must reject it.
 await form.getByLabel('Fecha y hora',{exact:true}).fill('2027-03-28T02:30');await form.getByRole('button',{name:'Guardar',exact:true}).click();await expect(form.getByRole('alert')).toContainText('cambio de hora');await expect(form.getByLabel('Nombre de la clase',{exact:true})).toHaveValue('BJJ clase ficticia');
 await form.getByLabel('Fecha y hora',{exact:true}).fill('2027-03-28T03:30');mkdirSync('.local/pilot',{recursive:true});await page.screenshot({path:'.local/pilot/class-create-'+info.project.name+'.png',fullPage:true,caret:'initial'});
 await form.getByRole('button',{name:'Guardar',exact:true}).click();await expect(page.getByRole('heading',{name:'BJJ clase ficticia',exact:true})).toBeVisible();
 expect((await a.db.from('class_sessions').select('id').eq('organization_id',a.org.id)).data).toHaveLength(1);
 await page.getByRole('link',{name:'Volver',exact:true}).click();await expect(page).toHaveURL(/view=history/);const url=new URL(page.url());expect(url.searchParams.get('view')).toBe('history');expect(url.searchParams.get('q')).toBe('BJJ');expect(url.searchParams.get('location')).toBe(a.location);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
