import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {academy,client,login} from './fixtures';

test('Changing login email requires both mailboxes and retains the same team and password',async({page,request})=>{
 if(process.env.NEXT_PUBLIC_SUPABASE_URL!=='http://127.0.0.1:54321')throw new Error('Email change verification is local only');
 const owner=await academy(),nextEmail=`changed-${randomUUID()}@example.test`;
 await login(page,owner,`${owner.base}/settings#account`);
 await page.getByText('Cambiar correo de acceso',{exact:true}).click();
 await page.getByLabel('Nuevo correo de acceso',{exact:true}).fill(nextEmail);
 await page.getByRole('button',{name:'Enviar enlaces de confirmación',exact:true}).click();
 await expect(page.locator('main .app-details').filter({has:page.getByText('Cambiar correo de acceso',{exact:true})}).getByRole('status')).toContainText('Confirma ambos enlaces');
 const link=async(email:string)=>{
  let id:string|undefined;
  await expect.poll(async()=>{
   const messages=await(await request.get('http://127.0.0.1:54324/api/v1/messages')).json();
   id=messages.messages.find((m:{ID:string;To:{Address:string}[]})=>m.To.some(to=>to.Address===email))?.ID;
   return Boolean(id);
  }).toBe(true);
  const mail=await(await request.get(`http://127.0.0.1:54324/api/v1/message/${id}`)).json();
  const url=String(mail.HTML).match(/href="([^"]+)"/)?.[1]?.replaceAll('&amp;','&');
  if(!url||!url.startsWith('http://127.0.0.1:54321/'))throw new Error('Expected local Auth confirmation link');
  return url;
 };
 const currentLink=await link(owner.email),newLink=await link(nextEmail);
 await page.goto(currentLink);
 const half=await owner.admin.auth.admin.getUserById(owner.id);expect(half.data.user?.email).toBe(owner.email);
 await page.goto(newLink);
 await expect.poll(async()=>(await owner.admin.auth.admin.getUserById(owner.id)).data.user?.email).toBe(nextEmail);
 const old=await client().auth.signInWithPassword({email:owner.email,password:owner.password});expect(old.error?.code).toBe('invalid_credentials');
 await login(page,{email:nextEmail,password:owner.password},owner.base);
 await expect(page.locator('main h1')).toHaveText('Tu equipo, de un vistazo');
 const verified=client();expect((await verified.auth.signInWithPassword({email:nextEmail,password:owner.password})).error).toBeNull();
 const membership=await verified.from('organization_memberships').select('user_id').eq('organization_id',owner.org.id).eq('role','owner');
 expect(membership.error).toBeNull();expect(membership.data).toEqual([{user_id:owner.id}]);
});
