import {test,expect} from '@playwright/test';
import {createClient} from '@supabase/supabase-js';
import {randomUUID,randomBytes} from 'node:crypto';
import {execFileSync} from 'node:child_process';

function maintenance(sql:string){
 try{execFileSync(process.execPath,['node_modules/supabase/dist/supabase.js','db','query','--linked','--project-ref',process.env.SUPABASE_PROJECT_REF!,sql],{stdio:'pipe',timeout:30000});}
 catch{throw new Error('Synthetic platform fixture maintenance requires the authenticated Supabase CLI');}
}

test('platform requires MFA and can restart an interrupted QR enrollment',async({page})=>{
 const admin=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SECRET_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
 const email=`platform+${randomUUID()}@example.test`,password=randomBytes(24).toString('base64url');
 const created=await admin.auth.admin.createUser({email,password,email_confirm:true});
 if(created.error||!created.data.user)throw new Error('Synthetic platform identity could not be created');
 const userId=created.data.user.id;
 // Bootstrap remains maintenance-only; never widen service_role privileges for a test.
 maintenance(`insert into public.platform_roles(user_id) select id from auth.users where id='${userId}' and email='${email}' and email_confirmed_at is not null`);
 try {
  await page.goto('/es/login?next=/es/platform');
  await page.getByRole('textbox',{name:'Correo electrónico',exact:true}).fill(email);
  await page.getByLabel('Contraseña',{exact:true}).fill(password);
  await page.getByRole('button',{name:'Entrar',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Seguridad',exact:true})).toBeVisible();
  const qr=page.getByRole('img',{name:'Código QR para configurar tu autenticador'});
  for(let attempt=0;attempt<2;attempt++){
   if(attempt)await page.reload();
   await page.getByRole('button',{name:'Configurar autenticador',exact:true}).click();
   await expect(qr).toBeVisible();
   // Inspect only dimensions. Never capture the QR or its enrollment secret.
   await expect.poll(()=>qr.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
   await expect(page.getByLabel('Código del autenticador',{exact:true})).toBeVisible();
   await expect(page.getByRole('heading',{name:'Administración de gymindex',exact:true})).toHaveCount(0);
  }
 } finally {
  // Only the exact synthetic test identity loses its temporary platform role.
  maintenance(`delete from public.platform_roles where user_id='${userId}' and exists(select 1 from auth.users where id='${userId}' and email='${email}')`);
 }
});
