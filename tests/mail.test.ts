import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readdir,readFile} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {deliverMail,escapeHtml,invitationTemplate,mailConfig,recipientAllowed} from '../src/lib/mail/delivery.ts';
import {billingTemplate,emailLayout,studentInvitationTemplate} from '../src/lib/mail/template.ts';

test('Codes remain one selectable value, with no codes, account details or tokens in the preview',()=>{
 for(const locale of ['es','en','pt']){
  const mail=billingTemplate('payer_code',{locale,code:'051923',academy:'<Team Atlas>'},'https://gymindex.app');
  const preview=mail.html.match(/<div aria-hidden="true"[^>]*>(.*?)<\/div>/)?.[1];
  assert.ok(preview);
  assert.ok(preview.includes('10'));
  assert.doesNotMatch(preview,/051923|Team Atlas/);
  assert.match(mail.html,/<code [^>]+>051923<\/code>/);
  assert.match(mail.text,/051923/);
  assert.ok(mail.html.includes('&lt;Team Atlas&gt;'));
  assert.doesNotMatch(mail.html,/<a |<script/);
  assert.throws(()=>billingTemplate('payer_code',{locale,code:'12345a'},'https://gymindex.app'),/invalid_template/);
 }
});

test('Receipt and subscription details survive text-only delivery and keep their original destinations',()=>{
 const origin='https://staging.gymindex.app';
 for(const locale of ['es','en','pt']){
  const receipt=billingTemplate('cancellation_receipt',{locale,received_at:'2027-01-19T13:45:00Z',effective_on:'2027-02-01',notice_id:'ABC<&>987'},origin);
  assert.match(receipt.text,/ABC<&>987/);
  assert.match(receipt.html,/ABC&lt;&amp;&gt;987/);
  for(const body of [receipt.text,receipt.html]){
   assert.match(body,/UTC/);assert.match(body,/2027/);assert.doesNotMatch(body,/href=|\/pay/);
  }
  const payload={locale,academy:'Team <A>',state:'trialing',slug:'0123456789abcdef'};
  const notice=billingTemplate('saas_notice',payload,origin);
  for(const body of [notice.text,notice.html]){
   assert.doesNotMatch(body,/Invalid Date|undefined|1970/);
   assert.ok(body.includes(`${origin}/${locale}/app/o/${payload.slug}/settings#subscription`));
  }
  assert.doesNotMatch(billingTemplate('saas_notice',{...payload,slug:'invalid'},origin).html,/href=/);
 }
});

test('Auth links use the confirmation route when Supabase supplies the site root instead of an app callback', async () => {
 for (const kind of ['confirmation', 'invite', 'magic_link', 'recovery']) {
  const html = await readFile(`supabase/templates/${kind}.html`, 'utf8');
  const redirects = html.split('{{ if eq .Data.locale')[0];
  assert.ok(redirects.includes('or (not $redirect) (eq $redirect .SiteURL) (eq $redirect (printf "%s/" .SiteURL))'), kind);
  assert.ok(redirects.includes('$redirect = printf "%s/es/auth/confirm?next=/es/app" .SiteURL'), kind);
 }
});

test('Auth emails retain the three locale branches, configured subjects and action variables',async()=>{
 const config=await readFile('supabase/config.toml','utf8');
 const snippet=await readFile('supabase/templates/config.snippet.toml','utf8');
 for(const kind of ['confirmation','invite','magic_link','recovery','email_change','reauthentication']){
  const html=await readFile(`supabase/templates/${kind}.html`,'utf8');
  const section=`[auth.email.template.${kind}]`;
  assert.ok(config.includes(section)&&snippet.includes(section));
  assert.equal(config.split(section)[1].trim().split('\n')[0].trim(),snippet.split(section)[1].trim().split('\n')[0].trim());
  assert.doesNotMatch(html,/PLACEHOLDER|<script|<form/);
  assert.deepEqual([...html.matchAll(/<html lang="([a-z]+)">/g)].map(match=>match[1]),['en','pt','es']);
  assert.match(html,/{{ if eq \.Data\.locale "en" }}<!doctype html>/);
  assert.match(html,/{{ else if eq \.Data\.locale "pt" }}<!doctype html>/);
  assert.match(html,/{{ else }}<!doctype html>/);
  for(const doc of html.match(/<!doctype html>[\s\S]*?<\/html>/g)??[]){
   const preview=doc.match(/<div aria-hidden="true"[^>]*>(.*?)<\/div>/)?.[1];
   assert.ok(preview&&!preview.includes('{{'));
   const firstParagraph=doc.match(/<p [^>]+>(.*?)<\/p>/)?.[1];
   assert.ok(firstParagraph&&!preview.includes(firstParagraph),'Keep inbox summaries distinct from the opening paragraph');
   assert.equal((doc.match(/<img /g)??[]).length,2);
   assert.ok(Buffer.byteLength(doc)<20_000);
   const links=[...doc.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
   if(kind==='reauthentication'){
    assert.deepEqual(links,[]);
    assert.match(doc,/<code [^>]+>{{ \.Token }}<\/code>/);
   }else if(kind==='email_change'){
    assert.deepEqual(links,['{{ .ConfirmationURL }}']);
   }else{
    const type=kind==='confirmation'?'email':kind==='magic_link'?'magiclink':kind;
    assert.deepEqual(links,[`{{ $redirect }}&token_hash={{ .TokenHash }}&type=${type}`]);
    assert.ok(html.includes('/es/auth/confirm?next=/es/app'));
   }
  }
 }
});

test('Retention notices distinguish the approaching trial end from the conservation period',()=>{
 const payload={academy:'Academia ficticia',trial_ends_at:'2026-10-20T12:00:00Z',delete_after:'2026-11-03T12:00:00Z',timezone:'Europe/Madrid',slug:'0123456789abcdef'};
 for(const [locale,future,past] of [['es','Tu prueba termina el','Tu prueba terminó el'],['en','Your trial ends on','Your trial ended on'],['pt','O seu teste termina em','O seu teste terminou em']]){
  const ending=billingTemplate('trial_notice',{...payload,locale,stage:'ending'},'https://gymindex.app');
  assert.ok(ending.text.includes(future));
  for(const stage of ['expired','final']){
   const notice=billingTemplate('trial_notice',{...payload,locale,stage},'https://gymindex.app');
   assert.ok(notice.text.includes(past));assert.ok(!notice.text.includes(future));
   assert.ok(notice.html.includes(`/${locale}/app/o/${payload.slug}/settings#data-export`));
  }
 }
});

test('Mail line breaks preserve plain-text meaning while user content remains escaped',()=>{
 const html=emailLayout({locale:'es',title:'<Academia>',body:'Primera línea\n\n<script>texto</script>',button:'Abrir',link:'https://gymindex.app/es/login',footer:'',origin:'https://gymindex.app'});
 assert.ok(html.includes('Primera línea<br><br>&lt;script&gt;texto&lt;/script&gt;'));
 assert.ok(!html.includes('<script>'));
});
test('Local mail sink deduplicates and refuses non-fixture recipients',async()=>{
 const directory=await mkdtemp(path.join(os.tmpdir(),'gymindex-mail-'));
 try{
  const config={provider:'local' as const,directory},mail={id:crypto.randomUUID(),to:'invited@example.test',subject:'Synthetic invitation',html:'<p>Fixture</p>'};
  await deliverMail(mail,config);await deliverMail(mail,config);assert.equal((await readdir(directory)).length,1);
  await assert.rejects(deliverMail({...mail,html:'Changed'},config),/idempotency_conflict/);
  await assert.rejects(deliverMail({...mail,to:'person@example.com'},config),/recipient_not_allowed/);
  assert.equal(escapeHtml('<script>"'), '&lt;script&gt;&quot;');
  assert.equal(invitationTemplate('pt','https://example.test/?x="').subject,'Convite para o gymindex');
  assert.ok(invitationTemplate('en','https://example.test/?x="').html.includes('&quot;'));
 }finally{const target=path.resolve(directory);assert.equal(path.dirname(target),path.resolve(os.tmpdir()));assert.ok(path.basename(target).startsWith('gymindex-mail-'));await rm(target,{recursive:true});}
});

test('Payer emails do not link to an empty payment page without the private capability',()=>{
 for(const locale of ['es','en','pt']){
  for(const template of ['payer_code','cancellation_receipt']){
   const rendered=billingTemplate(template,{locale,code:'123456',academy:'Academia ficticia',received_at:'2026-10-18T00:00:00Z',effective_on:'2026-11-18',notice_id:'synthetic'},'https://staging.gymindex.app');
   assert.ok(!rendered.html.includes('href="https://staging.gymindex.app/'+locale+'/pay"'));
   assert.ok(rendered.html.includes('/images/email-signature.png'));
  }
  const digest=billingTemplate('billing_digest',{locale},'https://staging.gymindex.app');
  assert.ok(digest.html.includes(`href="https://staging.gymindex.app/${locale}/app"`));
 }
});

test('Hosted mail fails closed without an allowlist and sends branded idempotent requests',async()=>{
 assert.equal(mailConfig({APP_ENV:'staging',MAIL_PROVIDER:'resend',RESEND_API_KEY:'synthetic'}),null);
 assert.equal(mailConfig({APP_ENV:'development',MAIL_PROVIDER:'local',VERCEL:'1'}),null);
 const config=mailConfig({APP_ENV:'staging',APP_URL:'https://staging.gymindex.app',MAIL_PROVIDER:'resend',RESEND_API_KEY:'synthetic',MAIL_ALLOWED_RECIPIENTS:'allowed@example.com'})!;
 assert.equal(recipientAllowed('someone@example.com',config),false);
 assert.equal(recipientAllowed('fixture@example.test',config),false);
 const realFetch=globalThis.fetch;const calls:RequestInit[]=[];
 globalThis.fetch=async(_url,init)=>{calls.push(init!);return Response.json({id:'provider-fixture'});};
 try{
  const mail={id:crypto.randomUUID(),to:'allowed@example.com',...invitationTemplate('es','https://gymindex.app/es/invite?token=fixture','<script>Academia</script>')};
  assert.ok(!mail.html.includes('<script>'));assert.ok(mail.html.includes('/images/email-signature.png'));assert.ok(mail.text.includes('No necesitas contratar'));
  await deliverMail(mail,config);await deliverMail(mail,config);
  assert.equal(JSON.stringify(calls[0]),JSON.stringify(calls[1]));
  assert.equal(JSON.parse(calls[0].body as string).from,'gymindex <no-reply@gymindex.app>');
  assert.deepEqual(JSON.parse(calls[0].body as string).tags,[{name:'gymindex_environment',value:'staging'}]);
  await assert.rejects(deliverMail({...mail,to:'notallowed@example.com'},config),/recipient_not_allowed/);
  assert.equal(calls.length,2);
 }finally{globalThis.fetch=realFetch;}
});

test('Mail namespaces separate hosted projects even while both retain staging send restrictions',()=>{
 const base={APP_ENV:'staging',MAIL_PROVIDER:'resend',RESEND_API_KEY:'synthetic',MAIL_ALLOWED_RECIPIENTS:'allowed@example.com'};
 const primary=mailConfig({...base,APP_URL:'https://gymindex.app'}),stage=mailConfig({...base,APP_URL:'https://staging.gymindex.app'});
 assert.ok(primary?.provider==='resend'&&stage?.provider==='resend');
 assert.equal(primary.environment,'production');assert.equal(stage.environment,'staging');
 assert.equal(recipientAllowed('notallowed@example.com',primary),false);
 assert.equal(mailConfig({...base,APP_ENV:'production',APP_URL:'https://staging.gymindex.app',MAIL_ALLOWED_RECIPIENTS:''}),null);
 assert.equal(recipientAllowed('notallowed@example.com',mailConfig({...base,APP_ENV:'production',APP_URL:'https://staging.gymindex.app'})!),false);
 for(const APP_URL of [undefined,'https://unknown.example','http://gymindex.app','https://gymindex.app.evil.test'])assert.equal(mailConfig({...base,APP_URL}),null);
});

test('Student invitations name the private scope, escape academy names and use all locales',()=>{
 for(const locale of ['es','en','pt']){
  const mail=studentInvitationTemplate(locale,'https://gymindex.app/'+locale+'/student-invite?token=synthetic','<script>Fake</script>','2026-12-01T12:00:00Z');
  assert.ok(mail.html.includes('&lt;script&gt;Fake&lt;/script&gt;'));assert.ok(!mail.html.includes('<script>'));assert.ok(mail.html.includes('email-signature.png'));assert.ok(mail.text.includes('student-invite?token=synthetic'));assert.ok(mail.html.includes('lang="'+locale+'"'));
 }
});
