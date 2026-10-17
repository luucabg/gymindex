// Opt-in real Square SDK test. No card values, cookies, links or tokens in logs.
import {chromium,expect} from '@playwright/test';
import {readFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
if(!process.argv.includes('--execute-sandbox'))throw new Error('Explicit Sandbox opt-in required');
const fixture=JSON.parse(await readFile('.local/square-fixture.json','utf8'));
const country=process.argv.includes('--ireland')?'IE':'ES';
const contract=fixture.contracts.find(c=>c.country===country&&c.scenario==='browser-sca');
assert.ok(contract,'Prepare the isolated Square fixture first');
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}}),csp=[];
 page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Content Security Policy'))csp.push(m.text());});
 const bodies=[];page.on('request',r=>{if(r.url().startsWith('https://localhost:3002/api/'))bodies.push(r.postData()||'');});
 await page.goto('https://localhost:3002/en/pay#'+contract.token);
 await expect(page.getByRole('heading',{name:'Your membership',exact:true})).toBeVisible();
 await expect(page.getByText('Membership terms',{exact:true})).toBeVisible();
 if(await page.getByText('I accept these terms.',{exact:true}).count()){
  for(const box of await page.getByRole('checkbox').all())await box.check();
  await page.getByRole('button',{name:'Continue to secure payment',exact:true}).click();
  await expect(page.getByRole('button',{name:'Confirm membership with this card',exact:true})).toBeEnabled({timeout:20000});
  let card;for(const f of page.frames())if(await f.getByPlaceholder('Card number',{exact:true}).count())card=f;
  assert.ok(card,'Square card iframe missing');
  await card.getByPlaceholder('Card number',{exact:true}).fill('4310000000201019');
  await card.getByPlaceholder('MM/YY',{exact:true}).fill('1230');
  await card.getByPlaceholder('CVV',{exact:true}).fill('111');
  await card.getByPlaceholder(/Postcode|Postal code|ZIP/i).fill(country==='ES'?'46001':'D02X285');
  await page.getByRole('button',{name:'Confirm membership with this card',exact:true}).click();
  await expect.poll(async()=>page.frames().some(f=>f.url().includes('/acs/challenge')),{timeout:20000}).toBe(true);
  const challenge=page.frames().find(f=>f.url().includes('/acs/challenge'));
  await challenge.getByPlaceholder('OTP',{exact:true}).pressSequentially('123456');
  await challenge.getByRole('button',{name:'Authenticate',exact:true}).click();
  await expect(page.getByText('Request sent. Refresh the status to check payment.',{exact:true})).toBeVisible({timeout:45000});
  console.log(country+': actual SDK tokenisation and 3DS challenge completed');
 }else console.log(country+': existing fixture already contracted; did not submit another card');
 // The bounded worker drains six notifications per minute. Allow a small backlog.
 await expect.poll(async()=>{await page.getByRole('button',{name:'Refresh status',exact:true}).click();return page.getByText('Access authorised for the current period.',{exact:true}).isVisible();},{timeout:180000,intervals:[1000,3000,5000]}).toBe(true);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 assert.equal(new URL(page.url()).hash,'');assert.equal(csp.length,0,'Unexpected CSP violation');
 assert.ok(bodies.every(body=>!body.includes('4310000000201019')),'PAN must never reach gymindex');
 await mkdir('.local/evidence',{recursive:true});await page.screenshot({path:'.local/evidence/square-browser-'+country+'.png',fullPage:true});
 console.log(country+': paid coverage verified, mobile has no overflow, no PAN sent to gymindex');
 const context=await browser.newContext(),tabs=[];
 for(const scenario of ['child-b','child-c']){
  const child=fixture.contracts.find(c=>c.country===country&&c.scenario===scenario),tab=await context.newPage();
  await tab.goto('https://localhost:3002/en/pay#'+child.token);await expect(tab.getByRole('button',{name:'Refresh status',exact:true})).toBeVisible();
  tabs.push({tab,child});
 }
 for(const {tab,child} of tabs){
  const response=tab.waitForResponse(r=>r.url().endsWith('/api/payer')&&r.request().postDataJSON()?.action==='offer');
  await tab.getByRole('button',{name:'Refresh status',exact:true}).click();
  assert.equal((await (await response).json()).offer.terms_version,child.contract);
 }
 await context.close();console.log(country+': two sibling links retain their own contracts in shared-browser tabs');
}finally{await browser.close();}
