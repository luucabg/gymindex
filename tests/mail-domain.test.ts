import test from 'node:test';
import assert from 'node:assert/strict';
import {mailDomainErrors} from '../scripts/check-mail-domain.mjs';

const records={dmarc:[['v=DMARC1; p=none; rua=mailto:dmarc@gymindex.app; adkim=r; aspf=r']],spf:[['v=spf1 include:spf.example.test ~all']],dkim:[['p=c3lu','dGhldGlj']],mx:[{exchange:'mx.example.test',priority:10}]};

test('mail domain checks joined TXT chunks and permits an intentional stronger policy',()=>{
 assert.deepEqual(mailDomainErrors(records),[]);
 for(const policy of ['quarantine','reject'])assert.deepEqual(mailDomainErrors({...records,dmarc:[[records.dmarc[0][0].replace('p=none','p='+policy)]]}),[]);
});

test('mail domain rejects absent or ambiguous policies and an unrelated report destination',()=>{
 for(const dmarc of [[],[...records.dmarc,...records.dmarc],[['v=DMARC1; rua=mailto:dmarc@gymindex.app']],[['v=DMARC1; p=other; rua=mailto:dmarc@gymindex.app']],[['v=DMARC1; p=none; p=reject; rua=mailto:dmarc@gymindex.app']],[['v=DMARC1; p=none; rua=mailto:external@example.test']],[['v=DMARC1; p=none; rua=mailto:dmarc@gymindex.app; aspf=x']]])assert.ok(mailDomainErrors({...records,dmarc}).length);
});

test('mail domain rejects duplicate SPF, revoked DKIM and missing incoming mail servers',()=>{
 for(const patch of [{spf:[]},{spf:[...records.spf,...records.spf]},{dkim:[['v=DKIM1; p=;']]},{dkim:[]},{mx:[]},{dkim:[...records.dkim,...records.dkim]},{mx:[{exchange:'.',priority:0}]}])assert.ok(mailDomainErrors({...records,...patch}).length);
});
