import {test} from 'node:test';
import assert from 'node:assert/strict';
import {endTime,overlappingSlots} from '../src/lib/timetable.ts';
test('timetable groups overlapping classes without merging adjacent slots or changing input',()=>{
 const slots=[{id:'b',start_time:'19:30',duration_minutes:60},{id:'a',start_time:'19:00',duration_minutes:60},{id:'c',start_time:'20:30',duration_minutes:60}].map(s=>({...s,weekdays:[1],active:true,reminder_minutes:10}));
 assert.deepEqual(overlappingSlots(slots).map(g=>g.map(s=>s.id)),[['a','b'],['c']]);assert.equal(slots[0].id,'b');assert.equal(endTime('23:30',90),'01:00 (+1)');assert.deepEqual(overlappingSlots([]),[]);
});
