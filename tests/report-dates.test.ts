import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validReportRange} from '../src/lib/report-dates.ts';

test('report ranges reject calendar overflow instead of normalizing it',()=>{
 for(const day of ['2026-02-29','2026-02-30','2026-04-31','2026-13-01','0000-01-01','not-a-date','2026-1-01']){
  assert.equal(validReportRange(day,'2026-12-31'),false,day);
  assert.equal(validReportRange('2026-01-01',day),false,day);
 }
});

test('report ranges support leap days and enforce chronological and size limits',()=>{
 assert.equal(validReportRange('2028-02-29','2028-02-29'),true);
 assert.equal(validReportRange('2028-01-01','2029-01-01'),true);
 assert.equal(validReportRange('2028-01-01','2029-01-02'),false);
 assert.equal(validReportRange('2026-10-20','2026-10-19'),false);
});
