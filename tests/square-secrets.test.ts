import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {sealSquareSecret,openSquareSecret,squareSecretContext} from '../src/lib/payments/square-secrets.ts';
import {squareConfigured} from '../src/lib/payments/square-config.ts';
test('Square encryption binds credentials to the billing entity and purpose',()=>{
 const key=randomBytes(32).toString('hex'),context='entity-1:oauth',plain='synthetic-token';
 const encrypted=sealSquareSecret(plain,context,key);
 assert.equal(openSquareSecret(encrypted,context,key),plain);assert.ok(!encrypted.includes(plain));
 assert.notEqual(encrypted,sealSquareSecret(plain,context,key));
 for(const [value,ctx,k] of [[encrypted,'entity-2:oauth',key],[encrypted,'entity-1:card',key],[encrypted,context,randomBytes(32).toString('hex')],['v1.invalid',context,key]])assert.throws(()=>openSquareSecret(value,ctx,k),/square_secret_unavailable/);
});

test('Square real ciphertext cannot move between environments, applications, entities or purposes',()=>{
 const key='a'.repeat(64),context=squareSecretContext('entity','oauth','live','sq0idp-test'),encrypted=sealSquareSecret('synthetic',context,key);
 assert.equal(squareSecretContext('entity','oauth','sandbox','sandbox-test'),'entity:oauth');
 assert.equal(openSquareSecret(encrypted,context,key),'synthetic');
 for(const other of [squareSecretContext('entity','oauth','sandbox','sandbox-test'),squareSecretContext('other','oauth','live','sq0idp-test'),squareSecretContext('entity','card','live','sq0idp-test'),squareSecretContext('entity','oauth','live','sq0idp-other')])assert.throws(()=>openSquareSecret(encrypted,other,key),/square_secret_unavailable/);
});
test('Square cannot run against hosted data or deployment environments',()=>{
 const env:NodeJS.ProcessEnv={NODE_ENV:'test',APP_ENV:'development',APP_URL:'http://127.0.0.1:3001',NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:54321',TUITION_PAYMENTS_PROVIDER:'square_sandbox',SQUARE_APPLICATION_ID:'sandbox-sq0idb-synthetic',SQUARE_APPLICATION_SECRET:'synthetic',SQUARE_ENCRYPTION_KEY:'a'.repeat(64)};
 assert.equal(squareConfigured(env),true);
 for(const patch of [{VERCEL:'1'},{APP_ENV:'production'},{APP_URL:'https://gymindex.app'},{NEXT_PUBLIC_SUPABASE_URL:'https://example.supabase.co'},{TUITION_PAYMENTS_PROVIDER:'square_live'},{SQUARE_APPLICATION_ID:'sq0idp-live'}])assert.equal(squareConfigured({...env,...patch}),false);
});
