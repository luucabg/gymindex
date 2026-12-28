import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calendarDay,incomeReportRange,validReportRange} from '../src/lib/report-dates.ts';

test('a payment uses the calendar day at its location around midnight, including summer time',()=>{
 const winter=new Date('2026-12-27T23:30:00Z');
 assert.equal(calendarDay('Europe/Dublin',winter),'2026-12-27');
 assert.equal(calendarDay('Europe/Madrid',winter),'2026-12-28');
 const summer=new Date('2026-06-30T22:30:00Z');
 assert.equal(calendarDay('Europe/Dublin',summer),'2026-06-30');
 assert.equal(calendarDay('Europe/Madrid',summer),'2026-07-01');
});

test('income drill-down covers the selected calendar month, up to today in the team timezone',()=>{
 assert.deepEqual(incomeReportRange('2028-02-01','2028-03-01'),{from:'2028-02-01',to:'2028-02-29'});
 assert.deepEqual(incomeReportRange('2027-12-01','2028-01-03'),{from:'2027-12-01',to:'2027-12-31'});
 assert.deepEqual(incomeReportRange('2028-01-01','2028-01-03'),{from:'2028-01-01',to:'2028-01-03'});
});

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
