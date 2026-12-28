import test from 'node:test';
import assert from 'node:assert/strict';
import {availableTuitionProviders,initialTuitionProvider,tuitionSetup,type TuitionOptions} from '../src/lib/payments/tuition-options.ts';

test('tuition choices follow connection availability and plan type without silent fallback',()=>{
 const both:TuitionOptions={preferred:'stripe',stripe_ready:true,square_ready:true};
 assert.deepEqual(availableTuitionProviders('month',both),['manual','stripe','square']);
 assert.equal(initialTuitionProvider('month',both),'stripe');
 for(const interval of ['once','enrolment']){
  assert.deepEqual(availableTuitionProviders(interval,both),['manual','square']);
  assert.equal(initialTuitionProvider(interval,both),'');
 }
 assert.equal(initialTuitionProvider('month',{...both,stripe_ready:false}),'');
 assert.equal(initialTuitionProvider('month',{...both,preferred:'square',square_ready:false}),'');
 assert.equal(initialTuitionProvider('month',{...both,preferred:null}),'manual');
 assert.equal(initialTuitionProvider('month',{...both,preferred:'manual'}),'manual');
});

test('unconfigured tuition never advertises a sandbox, even if SaaS billing is active',()=>{
 assert.deepEqual(tuitionSetup(false,null,'ES'),{stripe:false,square:false,sandbox:false});
 assert.deepEqual(tuitionSetup(true,null,'ES'),{stripe:true,square:false,sandbox:true});
 assert.deepEqual(tuitionSetup(false,'sandbox','BR'),{stripe:false,square:false,sandbox:false});
 assert.deepEqual(tuitionSetup(false,'sandbox','IE'),{stripe:false,square:true,sandbox:true});
 assert.deepEqual(tuitionSetup(true,'sandbox','ES'),{stripe:true,square:true,sandbox:true});
 assert.deepEqual(tuitionSetup(false,'live','ES'),{stripe:false,square:true,sandbox:false});
});
