import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {Webhook} from 'standardwebhooks';
import {verifyMailEvent} from '../src/lib/mail/webhook.ts';

test('Mail webhook verifies raw bytes, timestamp, domain and event schema',()=>{
 const key=randomBytes(32).toString('base64'),webhook=new Webhook(key),id='msg_synthetic',now=new Date();
 const event={type:'email.bounced',created_at:now.toISOString(),data:{email_id:'synthetic',from:'gymindex <no-reply@gymindex.app>',to:['test@example.test']}};
 const raw=JSON.stringify(event);
 const headers=new Headers({'svix-id':id,'svix-timestamp':String(Math.floor(now.getTime()/1000)),'svix-signature':webhook.sign(id,now,raw)});
 assert.equal(verifyMailEvent(raw,headers,key,'production')?.p_status,'bounced');
 assert.throws(()=>verifyMailEvent(raw+' ',headers,key,'production'));
 const old=new Date(now.getTime()-600000);headers.set('svix-timestamp',String(Math.floor(old.getTime()/1000)));headers.set('svix-signature',webhook.sign(id,old,raw));
 assert.throws(()=>verifyMailEvent(raw,headers,key,'production'));
 event.data.from='someone@other.test';const foreign=JSON.stringify(event);headers.set('svix-timestamp',String(Math.floor(now.getTime()/1000)));headers.set('svix-signature',webhook.sign(id,now,foreign));
 assert.equal(verifyMailEvent(foreign,headers,key,'production'),null);
});

test('Signed mail events stay in their sending environment, including bounces',()=>{
 const key=randomBytes(32).toString('base64'),webhook=new Webhook(key),now=new Date(),id='msg_isolation';
 for(const type of ['email.sent','email.delivered','email.bounced','email.complained']){
  for(const sender of ['production','staging','development',undefined]){
   const raw=JSON.stringify({type,created_at:now.toISOString(),data:{email_id:'synthetic',from:'gymindex <no-reply@gymindex.app>',to:['allowed@example.com'],tags:sender?{gymindex_environment:sender}:undefined}});
   const headers=new Headers({'svix-id':id,'svix-timestamp':String(Math.floor(now.getTime()/1000)),'svix-signature':webhook.sign(id,now,raw)});
   for(const receiver of ['production','staging','development']){
    const accepted=sender===receiver||(sender===undefined&&receiver==='production');
    assert.equal(!!verifyMailEvent(raw,headers,key,receiver),accepted,`${type}: ${sender} into ${receiver}`);
   }
   assert.equal(verifyMailEvent(raw,headers,key,undefined),null);
  }
 }
});
