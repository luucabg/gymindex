import {Resolver} from 'node:dns/promises';
import {pathToFileURL} from 'node:url';

const domain='gymindex.app',reportAddress='dmarc@gymindex.app';
const text=records=>records.map(chunks=>chunks.join('').trim());

/** @param {{dmarc:string[][],spf:string[][],dkim:string[][],mx:{exchange:string,priority:number}[]}} records */
export function mailDomainErrors(records){
 const errors=[],policies=text(records.dmarc).filter(value=>/^v=DMARC1(?:;|$)/.test(value));
 if(policies.length!==1)errors.push('Publish exactly one DMARC policy.');
 else{
  const fields=policies[0].split(';').map(part=>part.trim()).filter(Boolean),tags=new Map();
  for(const field of fields){const split=field.indexOf('='),key=field.slice(0,split),value=field.slice(split+1);if(split<1||!/^[a-z][a-z0-9_]*$/.test(key)||tags.has(key))errors.push('DMARC contains an invalid or repeated tag.');tags.set(key,value);}
  if(!['none','quarantine','reject'].includes(tags.get('p')))errors.push('DMARC policy is missing or invalid.');
  if(tags.get('rua')!=='mailto:'+reportAddress)errors.push('DMARC reports must use the gymindex reporting mailbox.');
  for(const key of ['adkim','aspf'])if(tags.has(key)&&!['r','s'].includes(tags.get(key)))errors.push('DMARC alignment is invalid.');
 }
 if(text(records.spf).filter(value=>/^v=spf1(?:\s|$)/i.test(value)).length!==1)errors.push('Publish exactly one root SPF record.');
 const keys=text(records.dkim);
 if(keys.length!==1||!/(?:^|;)\s*p\s*=\s*[A-Za-z0-9+/]+={0,2}\s*(?:;|$)/.test(keys[0]))errors.push('The Resend DKIM selector must have one active public key.');
 if(!records.mx.length||records.mx.some(record=>!record.exchange||record.exchange==='.'))errors.push('The reporting domain has no usable mail servers.');
 return errors;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const server=process.argv[2]||'system',servers={system:null,cloudflare:'1.1.1.1',google:'8.8.8.8'};
 if(!Object.hasOwn(servers,server))throw Error('Use system, cloudflare or google as the resolver.');
 const resolver=new Resolver({timeout:5000,tries:2});if(servers[server])resolver.setServers([servers[server]]);
 const queries={dmarc:()=>resolver.resolveTxt('_dmarc.'+domain),spf:()=>resolver.resolveTxt(domain),dkim:()=>resolver.resolveTxt('resend._domainkey.'+domain),mx:()=>resolver.resolveMx(domain)};
 const keys=Object.keys(queries),answers=await Promise.allSettled(keys.map(key=>queries[key]())),records={},lookupErrors=[];
 answers.forEach((answer,index)=>{const key=keys[index];records[key]=answer.status==='fulfilled'?answer.value:[];if(answer.status==='rejected'&&!['ENOTFOUND','ENODATA'].includes(answer.reason.code))lookupErrors.push(key+': DNS lookup failed ('+(answer.reason.code||'unknown')+').');});
 const errors=[...lookupErrors,...mailDomainErrors(records)];
 console.log(JSON.stringify({domain,resolver:server,dnsReady:errors.length===0,dmarc:text(records.dmarc),rootSpfRecords:text(records.spf).filter(value=>/^v=spf1(?:\s|$)/i.test(value)).length,dkimSelector:'resend._domainkey',mxRecords:records.mx.length,errors,emailDelivery:'not_checked'},null,2));
 if(errors.length)process.exitCode=1;
}
