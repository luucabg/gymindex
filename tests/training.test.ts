import test from 'node:test';
import assert from 'node:assert/strict';
import {trainingQuery,trainingHref,lastPage,shareOptions} from '../src/modules/student-account/navigation.ts';
import {collectSportsHistory} from '../src/modules/student-account/export.ts';
import {safeReturnPath} from '../src/lib/auth/redirect.ts';

const academy='aaf67ef4-94ef-4208-a7cb-80fd61405f80';
test('student navigation preserves a single valid academy and page through login in each locale',()=>{
 for(const lang of ['es','pt','en'] as const){
  const href=trainingHref(lang,'attendance',trainingQuery({page:'5',academy}));
  assert.equal(href,'/'+lang+'/training/attendance?academy='+academy+'&page=5');
  assert.equal(safeReturnPath(href,lang),href);
  assert.equal(trainingHref(lang,'progress',{page:0}),'/'+lang+'/training');
  assert.equal(trainingHref(lang,'sharing'),'/'+lang+'/training/sharing');
  assert.equal(trainingHref(lang,'account'),'/'+lang+'/training/account');
 }
 for(const v of ['NaN','-1','1.2','Infinity','1e2',['4','6'],'55abc']){
  assert.equal(trainingQuery({page:v}).page,0);
 }
 assert.equal(trainingQuery({page:'12345'}).page,10000);
 assert.equal(trainingQuery({academy:[academy]}).academy,undefined);
 assert.equal(trainingQuery({academy:'not a school'}).academy,undefined);
 assert.equal(trainingQuery({academy:academy.toUpperCase()}).academy,academy);
 assert.deepEqual([0,1,29,30,31,60,61].map(lastPage),[0,0,0,0,1,1,2]);
});

test('an export finishes once and declines partial or duplicated results if the history changes',async()=>{
 const entries=Array.from({length:31},(_,id)=>({id,student_id:'a'}));
 const read=async(page:number)=>({total:31,items:entries.slice(page*30,page*30+30)});
 assert.deepEqual(await collectSportsHistory(read),{items:entries});
 assert.deepEqual(await collectSportsHistory(async()=>({total:0,items:[]})),{items:[]});
 assert.deepEqual(await collectSportsHistory(async()=>({total:30001,items:[]})),{error:'too_large'});
 for(const last of [{total:31,items:[]},{total:30,items:[]},{total:31,items:[entries[0]]}]){
  assert.deepEqual(await collectSportsHistory(async p=>p?last:read(0)),{error:'changed'});
 }
});

test('share options include a retained source once and exclude own academy and active grants',()=>{
 const a={student_id:'a',organization_id:'A',academy:'Alpha',location:'East'};
 const b={student_id:'b',organization_id:'B',academy:'Beta',location:'West'};
 const c={student_id:'c',organization_id:'C',academy:'Gamma',location:'Old'};
 const result=shareOptions([a,b],[a,c],[{source:'a',target:'b'}]);
 assert.deepEqual(result.map(o=>[o.source.student_id,o.targets.map(t=>t.student_id)]),[['c',['a','b']],['b',['a']]]);
 assert.deepEqual(shareOptions([b],[a],[{source:'a',target:'b'}]),[]);
 assert.deepEqual(shareOptions([a,{...a,student_id:'two'}],[],[]),[]);
});
