import {expect, type Page} from '@playwright/test';
import {createClient} from '@supabase/supabase-js';
import {randomBytes, randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';

export function client(privileged = false) {
 return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, privileged ? process.env.SUPABASE_SECRET_KEY! : process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {auth: {persistSession: false, autoRefreshToken: false}});
}

export function maintenance(sql: string) {
 if(process.env.APP_ENV==='development'&&process.env.NEXT_PUBLIC_SUPABASE_URL==='http://127.0.0.1:54321'){
  execFileSync('docker',['exec','-i','supabase_db_gymindex-local','psql','-v','ON_ERROR_STOP=1','-U','postgres','-d','postgres'],{input:sql,stdio:['pipe','pipe','pipe'],timeout:30000});return;
 }
 try {
  const workdir=process.env.SUPABASE_TEST_WORKDIR;
  if(workdir&&readFileSync(join(workdir,'supabase/.temp/project-ref'),'utf8').trim()!==process.env.SUPABASE_PROJECT_REF)throw new Error('Fixture project mismatch');
  execFileSync(process.execPath, ['node_modules/supabase/dist/supabase.js', 'db', 'query', '--linked', '--project-ref', process.env.SUPABASE_PROJECT_REF!, ...(workdir?['--workdir',workdir]:[]),sql], {stdio: 'pipe', timeout: 30000});
 } catch { throw new Error('Synthetic fixture maintenance requires the authenticated development Supabase CLI'); }
}

export async function identity(prefix = 'journey') {
 const email = `${prefix}+${randomUUID()}@example.test`, password = randomBytes(24).toString('base64url');
 const admin = client(true);
 const created = await admin.auth.admin.createUser({email, password, email_confirm: true});
 if (created.error || !created.data.user) throw new Error('Synthetic identity creation failed');
 const db = client();
 expect((await db.auth.signInWithPassword({email, password})).error).toBeNull();
 return {email, password, id: created.data.user.id, db, admin};
}

export async function academy() {
 const actor = await identity();
 const created = await actor.db.rpc('create_organization', {p_name: `Academia sintética ${actor.id.slice(0, 8)}`, p_country: 'ES', p_timezone: 'Europe/Madrid', p_locale: 'es', p_disciplines: ['BJJ', 'Judo']});
 expect(created.error).toBeNull();
 const org = (await actor.db.from('organizations').select('id,slug').eq('id', created.data).single()).data!;
 const location = randomUUID();
 expect((await actor.db.rpc('save_location', {p_org: org.id, p_id: location, p_name: 'Sede sintética', p_timezone: 'Europe/Madrid'})).error).toBeNull();
 expect((await actor.db.rpc('save_onboarding', {p_org: org.id, p_step: 5})).error).toBeNull();
 return {...actor, org, location, base: `/es/app/o/${org.slug}`};
}

export async function login(page: Page, actor: {email: string; password: string}, next?: string) {
 await page.goto(`/es/login${next ? `?next=${encodeURIComponent(next)}` : ''}`);
 await page.getByRole('textbox', {name: 'Correo electrónico', exact: true}).fill(actor.email);
 await page.getByLabel('Contraseña', {exact: true}).fill(actor.password);
 await page.getByRole('button', {name: 'Entrar', exact: true}).click();
 // Do not include credential-bearing destination URLs in assertion output.
 await expect.poll(() => new URL(page.url()).pathname.endsWith('/login')).toBe(false);
}

export async function invitation(actor: Awaited<ReturnType<typeof identity>>) {
 const result = await actor.admin.from('email_outbox').select('payload').eq('recipient', actor.email).order('created_at', {ascending: false}).limit(1).single();
 if (result.error || typeof result.data?.payload?.token !== 'string') throw new Error('Synthetic invitation not queued');
 return result.data.payload.token as string;
}
