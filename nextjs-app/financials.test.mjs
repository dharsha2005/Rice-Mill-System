import test from 'node:test';
import assert from 'node:assert/strict';
import { windows, summary } from './lib/financials.ts';
test('calculation uses sold stock only and never silently assumes zero cost',()=>{
  assert.equal(summary(55000,40000,5000,0).netProfit,10000);
  assert.equal(summary(55000,0,5000,1).netProfit,null);
  assert.equal(summary(0,0,0,0).profitMargin,null);
});
test('six IST calendar months and leap year midnight cutoff',()=>{
  const now = new Date('2024-02-29T18:30:00Z');
  const ranges=windows('trend',now);
  assert.equal(ranges.length,6);
  assert.equal(ranges[0].from.toISOString(),'2023-09-30T18:30:00.000Z');
  assert.equal(windows('daily',now)[0].from.getTime(),now.getTime());
  assert.equal(windows('monthly',now)[0].to.toISOString(),'2024-03-31T18:30:00.000Z');
  assert.throws(()=>windows('hourly'));
});
