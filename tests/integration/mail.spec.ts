import {test,expect} from '@playwright/test';
import {randomUUID,randomBytes} from 'node:crypto';
import {academy,client,maintenance} from './fixtures';

test('new invitee confirms email in another browser and joins without creating another academy',async({page})=>{
 const owner=await academy(),email=`mail-new+${randomUUID()}@example.test`,password=randomBytes(24).toString('base64url');
 const sent=await owner.db.rpc('invite_member',{p_org:owner.org.id,p_email:email,p_role:'instructor',p_locations:[owner.location]});expect(sent.error).toBeNull();
 const queued=await owner.admin.from('email_outbox').select('payload').eq('dedupe_key',sent.data!).single();
 const token=queued.data?.payload?.token as string;if(!token)throw new Error('Invitation token missing');
 const destination=`/es/invite?token=${token}`;
 await page.goto(destination);
 await page.getByRole('link',{name:'Crear mi cuenta',exact:true}).click();
 await expect(page.getByText('Crea tu acceso con el correo de la invitación.',{exact:false})).toBeVisible();
 expect(new URL(page.url()).searchParams.get('next')===destination).toBe(true);
 // Auth issues a real signup token without sending synthetic addresses to SMTP.
 const signup=await owner.admin.auth.admin.generateLink({type:'signup',email,password,options:{data:{locale:'es'}}});
 if(signup.error||!signup.data.properties.hashed_token)throw new Error('Signup link unavailable');
 // Match the PKCE-prefixed hash received through the real SMTP template.
 maintenance(`with fixture as (update auth.users set confirmation_token='pkce_'||confirmation_token where id='${signup.data.user.id}' and email='${email}' returning id) update auth.one_time_tokens set token_hash='pkce_'||token_hash where user_id in(select id from fixture) and token_type='confirmation_token'`);
 const callback=`/es/auth/confirm?next=${encodeURIComponent(destination)}&type=email&token_hash=${encodeURIComponent('pkce_'+signup.data.properties.hashed_token)}`;
 await page.goto(callback);await page.reload();
 await page.getByRole('button',{name:'Confirmar y continuar',exact:true}).click();
 await page.getByRole('button',{name:'Aceptar invitación',exact:true}).click();
 await expect(page.locator('main h1')).toHaveText('Tu academia, de un vistazo');
 expect(new URL(page.url()).pathname===owner.base).toBe(true);
 const db=client();expect((await db.auth.signInWithPassword({email,password})).error).toBeNull();
 const memberships=await db.from('organization_memberships').select('organization_id,role');
 expect(memberships.data).toEqual([{organization_id:owner.org.id,role:'instructor'}]);
 await page.goto(callback);await page.getByRole('button',{name:'Confirmar y continuar',exact:true}).click();
 await expect(page.locator('main').getByRole('alert')).toBeVisible();
 await db.auth.signOut();await owner.db.auth.signOut();
});
