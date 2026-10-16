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
 assert.equal(verifyMailEvent(raw,headers,key)?.p_status,'bounced');
 assert.throws(()=>verifyMailEvent(raw+' ',headers,key));
 const old=new Date(now.getTime()-600000);headers.set('svix-timestamp',String(Math.floor(old.getTime()/1000)));headers.set('svix-signature',webhook.sign(id,old,raw));
 assert.throws(()=>verifyMailEvent(raw,headers,key));
 event.data.from='someone@other.test';const foreign=JSON.stringify(event);headers.set('svix-timestamp',String(Math.floor(now.getTime()/1000)));headers.set('svix-signature',webhook.sign(id,now,foreign));
 assert.equal(verifyMailEvent(foreign,headers,key),null);
});
