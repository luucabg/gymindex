import {test,expect,type Page} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {academy,identity,login,maintenance} from './fixtures';
const shot=async(page:Page,name:string)=>{mkdirSync('.local/operations-ux',{recursive:true});await page.screenshot({path:'.local/operations-ux/'+name+'.png',fullPage:true,caret:'initial',animations:'disabled'});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);};
test('products have visible creation, optional SKU, initial stock and error-safe draft',async({page},info)=>{
 const a=await academy();await login(page,a,a.base+'/inventory');await page.getByRole('button',{name:'Añadir producto',exact:true}).click();
 const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();await dialog.getByLabel('Nombre del producto',{exact:true}).fill('Kimono de prueba');
 await dialog.getByRole('button',{name:'Cerrar',exact:true}).click();await page.getByRole('button',{name:'Añadir producto',exact:true}).click();await expect(dialog.getByLabel('Nombre del producto',{exact:true})).toHaveValue('Kimono de prueba');
 await dialog.getByLabel('Precio de venta (EUR)',{exact:true}).fill('60');await dialog.getByLabel('Unidades iniciales',{exact:true}).fill('3');
 await shot(page,'product-form-'+info.project.name);await dialog.getByRole('button',{name:'Guardar producto',exact:true}).click();await expect(dialog.getByRole('status')).toHaveText('Guardado');
 await dialog.getByRole('button',{name:'Volver a la lista',exact:true}).click();await expect(page.getByRole('cell',{name:'Kimono de prueba',exact:false})).toBeVisible();
 const variants=await a.db.from('product_variants').select('id,sku').eq('organization_id',a.org.id);expect(variants.data).toHaveLength(1);expect(variants.data![0].sku).toBeNull();
 expect((await a.db.from('stock_levels').select('on_hand').eq('variant_id',variants.data![0].id)).data?.[0].on_hand).toBe(3);
 await page.getByRole('button',{name:'Añadir producto',exact:true}).click();await dialog.getByLabel('Nombre del producto',{exact:true}).fill('Cinturón de prueba');await dialog.getByLabel('Precio de venta (EUR)',{exact:true}).fill('15');await dialog.getByRole('button',{name:'Guardar producto',exact:true}).click();await expect(dialog.getByRole('status')).toHaveText('Guardado');await dialog.getByRole('button',{name:'Volver a la lista',exact:true}).click();
 await page.reload();expect((await a.db.from('product_variants').select('id').eq('organization_id',a.org.id)).data).toHaveLength(2);await shot(page,'products-'+info.project.name);
});
test('fees, received payments, prices and issues keep their scope and save real records',async({page},info)=>{
 const a=await academy(),student=randomUUID();expect((await a.db.rpc('save_student',{p_org:a.org.id,p_location:a.location,p_id:student,p_name:'Alumno de cobros ficticio',p_discipline:'BJJ',p_grade:'',p_active:true})).error).toBeNull();
 expect((await a.db.rpc('save_billing_entity',{p_org:a.org.id,p_location:a.location,p_id:randomUUID(),p_name:'Titular ficticio',p_country:'ES'})).error).toBeNull();
 await login(page,a,a.base+'/payments');await expect(page.getByRole('heading',{name:'Cuotas y cobros',exact:true})).toBeVisible();await shot(page,'fees-empty-'+info.project.name);
 await page.getByRole('link',{name:'Crear cuota',exact:true}).click();const form=page.locator('form').filter({has:page.getByRole('button',{name:'Guardar cuota',exact:true})});
 await form.getByRole('combobox',{name:'Alumnos',exact:true}).selectOption(student);await form.getByLabel('Concepto',{exact:true}).fill('BJJ octubre sintético');await form.getByLabel('Importe (EUR)',{exact:true}).fill('49');await form.getByLabel('Vencimiento',{exact:true}).fill('2026-10-19');await form.getByRole('button',{name:'Guardar cuota',exact:true}).click();await expect(form.getByRole('status')).toHaveText('Guardado');
 await page.getByRole('link',{name:'Volver a cuotas',exact:true}).click();await page.getByRole('link',{name:'Registrar pago',exact:true}).click();const payment=page.locator('#payment form');await expect(payment.getByLabel('Importe (EUR)',{exact:true})).toHaveValue('49');await payment.getByRole('button',{name:'Confirmar registro',exact:true}).click();await expect(payment.getByRole('status')).toHaveText('Guardado');
 expect((await a.db.rpc('fee_balances',{p_org:a.org.id})).data?.[0].outstanding).toBe(0);
 await page.getByRole('link',{name:'Pagos recibidos',exact:true}).click();await expect(page.locator('#received-payments')).toContainText('49,00');await shot(page,'received-'+info.project.name);
 await page.getByRole('link',{name:'Tarifas',exact:true}).click();await page.getByRole('button',{name:'Añadir tarifa',exact:true}).click();const dialog=page.getByRole('dialog');await dialog.getByLabel('Nombre',{exact:true}).fill('BJJ mensual sintético');await dialog.getByLabel('Importe (EUR)',{exact:true}).fill('49');await dialog.getByRole('button',{name:'Guardar tarifa',exact:true}).click();await expect(dialog.getByRole('status')).toHaveText('Guardado');await dialog.getByRole('button',{name:'Cerrar',exact:true}).click();await expect(page.locator('li').filter({hasText:'BJJ mensual sintético'})).toBeVisible();await shot(page,'prices-'+info.project.name);
 await page.getByRole('link',{name:/^Revisar/}).click();await expect(page.getByRole('heading',{name:'Requiere atención'})).toBeVisible();await page.getByRole('button',{name:'Filtrar',exact:true}).click();await expect(page).toHaveURL(/view=attention/);
 for(const [locale,title] of [['en','Fees and payments'],['pt','Quotas e pagamentos']]){await page.goto(a.base.replace('/es/','/'+locale+'/')+'/payments');await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible();await shot(page,'fees-'+locale+'-'+info.project.name);}
});
test('photo shortcut selects a class, uploads a synthetic image and retains manual attendance',async({page},info)=>{
 const a=await academy(),session=randomUUID();expect((await a.db.rpc('save_session',{p_org:a.org.id,p_location:a.location,p_id:session,p_title:'BJJ foto sintética',p_discipline:'BJJ',p_local_start:'2026-10-18T18:00',p_duration:60,p_status:'scheduled'})).error).toBeNull();
 await login(page,a,a.base+'/photos');await expect(page.getByRole('heading',{name:'Fotos de clase',exact:true})).toBeVisible();await shot(page,'photos-list-'+info.project.name);
 await page.getByRole('link',{name:'Tomar o subir foto',exact:true}).click();await expect(page.getByRole('heading',{name:'BJJ foto sintética',exact:true})).toBeVisible();
 const sharp=(await import('sharp')).default;const image=await sharp({create:{width:400,height:300,channels:3,background:'#2946cf'}}).png().toBuffer();
 await page.locator('#class-photos input[type=file]').first().setInputFiles({name:'synthetic.png',mimeType:'image/png',buffer:image});await page.locator('#class-photos').getByRole('button',{name:'Subir imagen',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'Foto guardada'})).toBeVisible();await page.reload();
 expect((await a.db.from('stored_objects').select('id').eq('session_id',session).eq('status','ready')).data).toHaveLength(1);await expect(page.getByRole('heading',{name:'Foto recibida',exact:true})).toBeVisible();await shot(page,'photo-saved-'+info.project.name);
 await page.getByRole('link',{name:'Revisar asistencia',exact:true}).click();await expect(page).toHaveURL(new RegExp('/classes/'+session+'#attendance'));
 const other=await academy();await page.goto(other.base+'/photos?session='+session);await expect(page.getByRole('heading',{name:'BJJ foto sintética',exact:true})).toHaveCount(0);
 const instructor=await identity('photo-instructor');maintenance(`insert into public.organization_memberships(organization_id,user_id,role) values ('${a.org.id}','${instructor.id}','instructor');insert into public.staff_location_scopes(organization_id,user_id,location_id) values ('${a.org.id}','${instructor.id}','${a.location}');`);
 await login(page,instructor,a.base+'/photos?session='+session);await expect(page.getByRole('heading',{name:'BJJ foto sintética',exact:true})).toBeVisible();await page.goto(a.base+'/inventory');await expect(page.getByRole('button',{name:'Añadir producto',exact:true})).toHaveCount(0);
});

test('multiple locations require an explicit choice and dialogs preserve focus and invalid entries',async({page},info)=>{
 const a=await academy(),second=randomUUID();maintenance(`update public.saas_accounts set seat_limit=2 where organization_id='${a.org.id}'`);
 expect((await a.db.rpc('save_location',{p_org:a.org.id,p_id:second,p_name:'Otra sede ficticia',p_timezone:'Europe/Dublin'})).error).toBeNull();
 await login(page,a,a.base+'/payments?view=new');await expect(page.getByText('Elige la sede para ver sus alumnos.',{exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Guardar cuota'})).toHaveCount(0);
 await page.getByRole('combobox',{name:'Sede',exact:true}).selectOption(second);await page.getByRole('button',{name:'Ver alumnos de esta sede'}).click();await expect(page.getByText('Añade un alumno para crear su cuota.',{exact:true})).toBeVisible();
 await page.goto(a.base+'/inventory');await page.emulateMedia({reducedMotion:'reduce'});const trigger=page.getByRole('button',{name:'Añadir producto',exact:true});await trigger.click();const dialog=page.getByRole('dialog');await dialog.getByLabel('Nombre del producto',{exact:true}).fill('Borrador ficticio');await dialog.getByRole('button',{name:'Guardar producto',exact:true}).click();await expect(dialog).toBeVisible();expect((await a.db.from('product_variants').select('id').eq('organization_id',a.org.id)).data).toHaveLength(0);
 await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(trigger).toBeFocused();await trigger.click();await expect(dialog.getByLabel('Nombre del producto',{exact:true})).toHaveValue('Borrador ficticio');
 await dialog.getByRole('button',{name:'Volver a la lista'}).focus();await page.keyboard.press('Tab');expect(await dialog.evaluate(d=>d.contains(document.activeElement))).toBe(true);await shot(page,'dialog-validation-'+info.project.name);await page.keyboard.press('Escape');
 if(info.project.name!=='desktop'){page.once('dialog',dialog=>dialog.accept());await page.getByRole('navigation').filter({has:page.getByRole('button',{name:'Más',exact:true})}).getByRole('link',{name:'Fotos',exact:true}).click();await expect(page.getByRole('heading',{name:'Fotos de clase',exact:true})).toBeVisible();}
});
