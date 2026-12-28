import {test} from 'node:test';
import assert from 'node:assert/strict';
import {attendanceChanges} from '../src/components/private/attendance-draft.ts';

test('hiding an inactive pupil keeps the draft but cannot submit an invisible mark',()=>{
 const draft={revision:2,changes:{active:true,inactive:true,saved:true}};
 const roster=new Map<string,boolean|undefined>([['active',undefined],['saved',true]]);
 const hidden=attendanceChanges(draft,roster);
 assert.deepEqual(hidden.changes,{active:true,inactive:true});
 assert.deepEqual(hidden.submittable,[{student_id:'active',present:true}]);
 assert.equal(hidden.missing,1);
 roster.set('inactive',undefined);
 const restored=attendanceChanges(draft,roster);
 assert.equal(restored.missing,0);
 assert.deepEqual(restored.submittable,[{student_id:'active',present:true},{student_id:'inactive',present:true}]);
});

test('a saved absence is distinct from an absent pupil and an unmarked row',()=>{
 const roster=new Map([['present',true],['absent',false]]);
 const draft={revision:0,changes:{present:false,absent:false,removed:false}};
 const result=attendanceChanges(draft,roster);
 assert.equal(result.missing,1);
 assert.deepEqual(result.submittable,[{student_id:'present',present:false}]);
 assert.deepEqual(attendanceChanges(null,roster),{changes:{},submittable:[],missing:0});
});
