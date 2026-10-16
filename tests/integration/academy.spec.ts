import {test,expect} from '@playwright/test';
import {createClient} from '@supabase/supabase-js';
import {randomUUID,randomBytes} from 'node:crypto';

// Real Supabase Auth and RLS. No network mocks. Run only with playwright.private.config.ts.
// Test users remain in the named development project for inspection. No reset or bulk deletion.
test('real identity, resumable onboarding, student, class, attendance and revoked instructor scope',async({page})=>{
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL!,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
 const admin=createClient(url,process.env.SUPABASE_SECRET_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
 const tag=randomUUID().slice(0,8),email=`owner+${tag}@example.test`,password=randomBytes(24).toString('base64url');
 const created=await admin.auth.admin.createUser({email,password,email_confirm:true});if(created.error)throw new Error('Could not create the synthetic test identity');
 await page.goto('/es/login');await page.getByLabel('Correo electrónico',{exact:true}).fill(email);await page.getByLabel('Contraseña',{exact:true}).fill(password);await page.getByRole('button',{name:'Entrar',exact:true}).click();
 await expect(page).toHaveURL(/\/es\/app|\/es\/onboarding/);await page.goto('/es/app');await expect(page).toHaveURL(/onboarding/);
 await page.getByLabel('Nombre',{exact:true}).fill(`Academia E2E ${tag}`);await page.getByRole('button',{name:'Continuar',exact:true}).click();
 await page.getByLabel('Personas en el equipo',{exact:true}).selectOption('2-5');await page.getByRole('button',{name:'Guardar y salir',exact:true}).click();await expect(page).toHaveURL(/login/);
 await page.getByLabel('Correo electrónico',{exact:true}).fill(email);await page.getByLabel('Contraseña',{exact:true}).fill(password);await page.getByRole('button',{name:'Entrar',exact:true}).click();await page.goto('/es/onboarding');
 await expect(page.getByRole('heading',{name:'Primera sede',exact:true})).toBeVisible();await page.getByLabel('Nombre',{exact:true}).fill('Sede sintética');await page.getByRole('button',{name:'Continuar',exact:true}).click();await page.getByRole('button',{name:'Entrar en mi academia',exact:true}).click();
 await expect(page).toHaveURL(/\/app\/o\//);const base=page.url();
 await page.goto(`${base}/students`);await page.locator('#new').getByLabel('Nombre',{exact:true}).fill('Alumno sintético');await page.locator('#new').getByLabel('Cinturón o grado').fill('Blanco');await page.locator('#new').getByRole('button',{name:'Guardar',exact:true}).click();await expect(page.getByRole('link',{name:'Alumno sintético',exact:true})).toBeVisible();await page.reload();await expect(page.getByRole('link',{name:'Alumno sintético',exact:true})).toBeVisible();
 await page.goto(`${base}/classes`);await page.getByLabel('Nombre de la clase',{exact:true}).fill('Clase sintética');await page.getByLabel('Fecha y hora',{exact:true}).fill('2026-10-20T18:00');await page.locator('#new').getByRole('button',{name:'Guardar',exact:true}).click();await page.getByRole('link',{name:'Clase sintética',exact:true}).click();await page.getByRole('button',{name:'Marcar presente',exact:true}).click();await page.reload();await expect(page.getByRole('button',{name:'Marcar ausente',exact:true})).toBeVisible();
 const owner=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});expect((await owner.auth.signInWithPassword({email,password})).error).toBeNull();
 const org=(await owner.from('organizations').select('id').single()).data!;const loc=(await owner.from('locations').select('id').eq('organization_id',org.id).single()).data!;
 const teacherEmail=`teacher+${tag}@example.test`,teacherPassword=randomBytes(24).toString('base64url');const teacher=(await admin.auth.admin.createUser({email:teacherEmail,password:teacherPassword,email_confirm:true})).data.user;if(!teacher)throw new Error('Could not create the synthetic instructor');
 const invite=await owner.rpc('invite_member',{p_org:org.id,p_email:teacherEmail,p_role:'instructor',p_locations:[loc.id]});expect(invite.error).toBeNull();
 const outbox=await admin.from('email_outbox').select('payload').eq('recipient',teacherEmail).single();if(outbox.error)throw new Error('Fixture invitation missing');
 const restricted=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});expect((await restricted.auth.signInWithPassword({email:teacherEmail,password:teacherPassword})).error).toBeNull();expect((await restricted.rpc('accept_invitation',{p_token:outbox.data.payload.token})).error).toBeNull();
 expect((await restricted.from('students').select('id')).data).toHaveLength(1);expect((await restricted.from('payments').select('id')).data).toHaveLength(0);
 expect((await restricted.rpc('save_student',{p_org:org.id,p_location:loc.id,p_id:randomUUID(),p_name:'Blocked',p_discipline:'BJJ',p_grade:'',p_active:true})).error).not.toBeNull();
 expect((await owner.rpc('revoke_membership',{p_org:org.id,p_user:teacher.id})).error).toBeNull();expect((await restricted.from('students').select('id')).data).toHaveLength(0);
 await owner.auth.signOut();await restricted.auth.signOut();
});
