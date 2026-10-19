import {test} from "node:test";
import assert from "node:assert/strict";
import {authEmailAccepted} from '../src/lib/auth/email-result.ts';
import nextConfig from '../next.config.ts';

test('development logs omit credentials in auth callbacks and encoded invitation destinations',()=>{
 const logging=nextConfig.logging;
 assert.ok(logging&&typeof logging==='object');
 const incoming=logging.incomingRequests;
 assert.ok(incoming&&typeof incoming==='object');
 const ignored=(url:string)=>incoming.ignore?.some(pattern=>pattern.test(url));
 for(const locale of ['es','en','pt']){
  for(const path of ['auth/confirm?code=synthetic','invite?token=synthetic','student-invite?token=synthetic','login?next=%2Fes%2Finvite%3Ftoken%3Dsynthetic','register?next=%2Fes%2Finvite%3Ftoken%3Dsynthetic','forgot-password','set-password'])assert.equal(ignored(`/${locale}/${path}`),true);
  assert.equal(ignored(`/${locale}/app/o/synthetic/students`),false);
 }
});

test('Auth email responses hide account existence without hiding delivery failures',()=>{
 assert.equal(authEmailAccepted(null),true);
 for(const code of ['email_exists','user_already_exists','user_not_found'])assert.equal(authEmailAccepted({code}),true);
 for(const code of ['unexpected_failure','over_email_send_rate_limit','email_address_not_authorized','request_timeout',undefined])assert.equal(authEmailAccepted({code}),false);
});
import {safeReturnPath} from "../src/lib/auth/redirect.ts";
test("auth callbacks only accept local application destinations in the selected locale",()=>{
 for(const input of ["https://evil.example", "//evil.example", "/es/app\\evil", "/es/app\r\nLocation: evil", "/en/app", "/es/application"]){assert.equal(safeReturnPath(input,"es"),"/es/app");}
 assert.equal(safeReturnPath("/pt/app/o/academy/students","pt"),"/pt/app/o/academy/students");
 assert.equal(safeReturnPath("/es/invite?token=abc","es"),"/es/invite?token=abc");
 for(const path of ['/es/training','/es/training/sharing','/es/student-invite?token=abc','/es/app?area=manage'])assert.equal(safeReturnPath(path,'es'),path);
 assert.equal(safeReturnPath('/es/student-invited?token=abc','es'),'/es/app');
});
