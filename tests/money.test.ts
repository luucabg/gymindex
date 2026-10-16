import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseAmount,csvCell} from '../src/lib/payments/money.ts';
test('money uses exact cents and CSV neutralizes spreadsheet formulas',()=>{
 assert.equal(parseAmount('49,90'),4990);assert.equal(parseAmount('0.29'),29);
 for(const input of ['1e2','-1','1.001','NaN',''])assert.throws(()=>parseAmount(input));
 assert.ok(csvCell('=HYPERLINK("x")').includes("'="));
});
