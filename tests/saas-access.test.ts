import {test} from 'node:test';
import assert from 'node:assert/strict';
import {complimentaryAccess,saasWritable} from '../src/lib/saas-access.ts';

test('indefinite complimentary access uses the PostgreSQL boundary without accepting a cancelled account',()=>{
 const free={status:'pilot',pilot_ends_at:'infinity'};
 assert.equal(complimentaryAccess(free),true);assert.equal(saasWritable(free,Date.parse('9999-01-01')),true);
 assert.equal(complimentaryAccess({...free,status:'trialing'}),false);
 assert.equal(saasWritable({...free,status:'cancelled'}),false);
 assert.equal(saasWritable({...free,pilot_ends_at:null}),false);
 assert.equal(saasWritable({...free,pilot_ends_at:'-infinity'}),false);
});

test('ordinary trials, subscriptions and grace periods retain their exact expiry and fail closed',()=>{
 const now=Date.parse('2026-10-30T12:00:00Z');
 for(const [status,field] of [['trialing','trial_ends_at'],['pilot','pilot_ends_at'],['active','current_period_end'],['past_due','payment_grace_ends_at']]){
  assert.equal(saasWritable({status,[field]:'2026-10-30T12:00:00Z'},now),false);
  assert.equal(saasWritable({status,[field]:'2026-10-30T12:00:01Z'},now),true);
  assert.equal(saasWritable({status,[field]:'invalid'},now),false);
  assert.equal(saasWritable({status},now),false);
 }
 assert.equal(saasWritable({status:'unknown',pilot_ends_at:'infinity'},now),false);
});
