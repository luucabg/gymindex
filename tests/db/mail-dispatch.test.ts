import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {database} from './harness.ts';
test('production mail dispatcher accepts new customer addresses, excludes test mail and refuses Sandbox provisioning',async()=>{
 const db=await database();try{
  // Transport and scheduler are deliberately SQL stubs. No HTTP or email is sent.
  await db.exec(`create schema vault;create schema net;create schema cron;
   create table vault.secrets(name text);insert into vault.secrets values('gymindex_mail_cron');
   create view vault.decrypted_secrets as select name,'synthetic'::text decrypted_secret from vault.secrets;
   create table private.fake_requests(url text);
   create function net.http_post(url text,headers jsonb,body jsonb,timeout_milliseconds integer) returns bigint language plpgsql as $$begin insert into private.fake_requests values(url);return 1;end$$;
   create function cron.schedule(name text,schedule text,command text) returns bigint language sql as $$select 1::bigint$$;`);
  const sql=await readFile('scripts/provision-production-mail.sql','utf8');
  await assert.rejects(db.exec(sql),/gymindex_production_required/);await db.exec('rollback');
  await db.exec("update private.saas_provider_policy set environment='live',account_id='acct_1URcU0L1q22tuLIq'");await db.exec(sql);
  await db.exec("insert into public.email_outbox(recipient,template,payload,dedupe_key) values('synthetic@example.test','saas_notice','{}','test-only')");
  assert.equal((await db.query<{n:number|null}>('select private.dispatch_due_mail() n')).rows[0].n,null);
  // example.org is reserved documentation data, not an actual customer's mailbox.
  await db.exec("insert into public.email_outbox(recipient,template,payload,dedupe_key) values('new-academy@example.org','saas_notice','{}','new-recipient')");
  assert.equal((await db.query<{n:number}>('select private.dispatch_due_mail() n')).rows[0].n,1);
  assert.deepEqual((await db.query('select url from private.fake_requests')).rows,[{url:'https://gymindex.app/api/cron/mail'}]);
  await db.exec("update public.email_outbox set status='sent' where dedupe_key='new-recipient'");
  assert.equal((await db.query<{n:number|null}>('select private.dispatch_due_mail() n')).rows[0].n,null);
  await db.exec('set role authenticated');await assert.rejects(db.query('select private.dispatch_due_mail()'),/permission denied/);
 }finally{await db.close();}
});
