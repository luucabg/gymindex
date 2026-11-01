import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {identity,maintenance,login} from './fixtures';

for(const [locale,message,students,add] of [
 ['es','Este equipo tiene acceso gratuito sin caducidad. No necesitas contratar una suscripción.','Alumnos','Añadir alumno'],
 ['en','This team has complimentary access with no expiry. You do not need to subscribe.','Students','Add student'],
 ['pt','Esta equipa tem acesso gratuito sem prazo de validade. Não precisa de contratar uma subscrição.','Alunos','Adicionar aluno'],
])test(`complimentary access survives expired trial and needs no checkout in ${locale}`,async({page},testInfo)=>{
 const actor=await identity('complimentary');
 maintenance(`insert into private.saas_complimentary_users(user_id,reason) values('${actor.id}','Synthetic complimentary access test')`);
 const created=await actor.db.rpc('create_organization',{p_name:'Academia gratuita ficticia',p_country:'ES',p_timezone:'Europe/Madrid',p_locale:locale,p_disciplines:['BJJ']});expect(created.error).toBeNull();
 const org=(await actor.db.from('organizations').select('id,slug').eq('id',created.data!).single()).data!;
 expect((await actor.db.rpc('save_location',{p_org:org.id,p_id:randomUUID(),p_name:'Sede ficticia',p_timezone:'Europe/Madrid'})).error).toBeNull();
 expect((await actor.db.rpc('save_onboarding',{p_org:org.id,p_step:5})).error).toBeNull();
 maintenance(`update public.saas_accounts set trial_ends_at=now()-interval '1 year' where organization_id='${org.id}'`);
 expect((await actor.db.from('saas_accounts').select('pilot_ends_at').eq('organization_id',org.id).single()).data?.pilot_ends_at).toBe('infinity');
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await login(page,actor,`/es/app/o/${org.slug}/settings#subscription`);
 if(locale!=='es'){
  await page.locator('.app-language-menu summary').click();
  await page.locator('.app-language-menu').getByRole('link',{name:locale==='en'?'English':'Português',exact:true}).click();
  await expect(page).toHaveURL(new RegExp('/'+locale+'/app/'));
  await expect(page.locator('#subscription')).toBeAttached();
  if(!await page.locator('#subscription').isVisible())await page.locator('details.settings-group').filter({has:page.locator('#subscription')}).locator('summary').click();
 }
 await expect(page.getByRole('status').filter({hasText:message})).toBeVisible();
 await expect(page.locator('button').filter({hasText:/Continuar al pago seguro|Continue to secure checkout|Continuar para pagamento seguro/})).toHaveCount(0);
 await page.screenshot({path:`.local/account-reset-20261030/complimentary-${locale}-${testInfo.project.name}.png`});
 await page.getByRole('link',{name:students,exact:true}).click();
 await expect(page.getByRole('button',{name:add,exact:true}).first()).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
});
