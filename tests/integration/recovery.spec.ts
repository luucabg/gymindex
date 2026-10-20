import {test, expect} from '@playwright/test';
import {randomBytes} from 'node:crypto';
import {academy, client, login, maintenance} from './fixtures';

for(const transport of ['branded','provider-default'])test(`forgot password ${transport} email restores access through password selection`,async({page,request},info)=>{
 if(process.env.NEXT_PUBLIC_SUPABASE_URL!=='http://127.0.0.1:54321')throw new Error('Recovery email verification requires local Auth');
 const owner=await academy();
 await page.goto('/es/forgot-password');await page.getByLabel('Correo electrónico',{exact:true}).fill(owner.email);
 await page.getByRole('button',{name:'Recuperar contraseña',exact:true}).click();await expect(page.locator('main').getByRole('status')).toBeVisible();
 let messageId='';
 await expect.poll(async()=>{const body=await(await request.get('http://127.0.0.1:54324/api/v1/messages')).json();messageId=body.messages.find((m:{ID:string;To:{Address:string}[]})=>m.To.some(to=>to.Address===owner.email))?.ID||'';return Boolean(messageId);}).toBe(true);
 const mail=await(await request.get(`http://127.0.0.1:54324/api/v1/message/${messageId}`)).json();
 const link=String(mail.HTML).match(/href="([^"]+)"/)?.[1]?.replaceAll('&amp;','&');
 if(!link||new URL(link).origin!=='http://127.0.0.1:3001')throw new Error('Expected a local recovery callback');
 if(transport==='provider-default'){
  // Reproduce the hosted provider's default ConfirmationURL, using the actual
  // recovery token and redirect requested by the server action, including PKCE.
  const target=new URL(link),token=target.searchParams.get('token_hash');expect(token).toBeTruthy();
  const verify=new URL('/auth/v1/verify',process.env.NEXT_PUBLIC_SUPABASE_URL);
  verify.searchParams.set('token',token!);verify.searchParams.set('type','recovery');
  verify.searchParams.set('redirect_to',link.split('&token_hash=')[0]);
  await page.goto(verify.href);
 }else{await page.goto(link);await expect(page.getByRole('heading',{name:'Recupera tu acceso',exact:true})).toBeVisible();await page.getByRole('button',{name:'Elegir nueva contraseña',exact:true}).click();}
 await expect.poll(()=>new URL(page.url()).pathname).toBe('/es/set-password');
 await page.screenshot({path:info.outputPath('recovery-set-password.png'),fullPage:true});
 const password=randomBytes(24).toString('base64url');await page.getByLabel('Contraseña',{exact:true}).fill(password);await page.getByRole('button',{name:'Guardar contraseña',exact:true}).click();
 await expect.poll(()=>new URL(page.url()).pathname).toBe('/es/login');await expect(page.locator('.auth-panel').getByRole('status')).toContainText('Contraseña actualizada');
 await login(page,{...owner,password},owner.base);await expect(page.locator('main h1')).toHaveText('Tu equipo, de un vistazo');
});

for(const prefixed of [false,true])test(`recovery ${prefixed?'PKCE':'legacy'} changes the password, revokes old sessions and rejects token reuse`, async ({page}) => {
 const owner = await academy();
 // generateLink creates a real Auth recovery token without delivering an email.
 const generated = await owner.admin.auth.admin.generateLink({type: 'recovery', email: owner.email});
 if (generated.error || !generated.data.properties.hashed_token) throw new Error('Synthetic recovery token could not be generated');
 // SMTP from an SSR signup/recovery includes pkce_. Reproduce that stored hash
 // on this exact synthetic identity, then verify with the real Auth endpoint.
 if(prefixed)maintenance(`with fixture as (update auth.users set recovery_token='pkce_'||recovery_token where id='${owner.id}' and email='${owner.email}' returning id) update auth.one_time_tokens set token_hash='pkce_'||token_hash where user_id in(select id from fixture) and token_type='recovery_token'`);
 const token=(prefixed?'pkce_':'')+generated.data.properties.hashed_token;
 const callback = `/es/auth/confirm?type=recovery&token_hash=${encodeURIComponent(token)}`;
 await page.goto(callback);
 await expect(page.getByRole('button',{name:'Elegir nueva contraseña',exact:true})).toBeVisible();
 // Link previews and reloads must not consume the token.
 await page.reload();
 await page.getByRole('button',{name:'Elegir nueva contraseña',exact:true}).click();
 await expect.poll(()=>new URL(page.url()).pathname).toBe('/es/set-password');
 await expect(page.getByLabel('Contraseña', {exact: true})).toBeVisible();
 const password = randomBytes(24).toString('base64url');
 await page.getByLabel('Contraseña', {exact: true}).fill(password);
 await page.getByRole('button', {name: 'Guardar contraseña', exact: true}).click();
 await expect.poll(() => new URL(page.url()).pathname).toBe('/es/login');
 await expect(page.locator('.auth-panel').getByRole('status')).toContainText('Contraseña actualizada');
 const oldPassword = await client().auth.signInWithPassword({email: owner.email, password: owner.password});
 expect(oldPassword.error?.code).toBe('invalid_credentials');
 // RLS checks the session, not merely the still-unexpired JWT signature.
 const stale = await owner.db.from('organizations').select('id').eq('id', owner.org.id);
 expect(stale.data).toEqual([]);
 await login(page, {...owner, password}, owner.base);
 await expect(page.locator('main h1')).toHaveText('Tu equipo, de un vistazo');
 await page.goto(callback);
 await page.getByRole('button',{name:'Elegir nueva contraseña',exact:true}).click();
 await expect.poll(() => new URL(page.url()).pathname).toBe('/es/login');
 await expect(page.locator('main').getByRole('alert')).toBeVisible();
});
