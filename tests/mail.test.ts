import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,readdir} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {deliverMail,escapeHtml,invitationTemplate} from '../src/lib/mail/delivery.ts';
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
