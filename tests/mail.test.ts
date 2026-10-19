import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readdir} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {deliverMail,escapeHtml,invitationTemplate,mailConfig,recipientAllowed} from '../src/lib/mail/delivery.ts';
import {billingTemplate,emailLayout,studentInvitationTemplate} from '../src/lib/mail/template.ts';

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
   assert.ok(rendered.html.includes('/images/email-logo.png'));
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
  assert.ok(!mail.html.includes('<script>'));assert.ok(mail.html.includes('/images/email-logo.png'));assert.ok(mail.text.includes('No necesitas contratar'));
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
  assert.ok(mail.html.includes('&lt;script&gt;Fake&lt;/script&gt;'));assert.ok(!mail.html.includes('<script>'));assert.ok(mail.html.includes('email-logo.png'));assert.ok(mail.text.includes('student-invite?token=synthetic'));assert.ok(mail.html.includes('lang="'+locale+'"'));
 }
});
