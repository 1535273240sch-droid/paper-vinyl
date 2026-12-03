import test from 'node:test';
import assert from 'node:assert/strict';
import { activeRows,validLines } from '../src/flow-lyrics.js';

const lines=[
  {start:1,end:3,text:'山起'}, {start:3.2,end:7,text:'城开'},
  {start:7.1,end:8.9,text:'旗展'}, {start:12,end:15,text:'鼓歇'}
];
test('the old line moves down, stays beside the next phrase, then fades out', () => {
  assert.deepEqual(activeRows(lines,.9),[]);
  const before=activeRows(lines,3.16)[0];
  const second=activeRows(lines,4.1);
  assert.deepEqual(second.map(row=>row.text),['山起','城开']);
  assert.ok(second[0].y>before.y+.65 && second[0].y>second[1].y);
  assert.ok(activeRows(lines,6.4)[0].alpha>.5);
  assert.ok(activeRows(lines,7.05)[0].alpha<.1);
  assert.equal(activeRows(lines,7.1).some(row=>row.text==='山起'),false);
});
test('seeking is deterministic, gaps and the final fade clear, and at most two rows draw', () => {
  const frames=Array.from({length:420},(_,i)=>i/24);
  const samples=frames.map(t=>activeRows(lines,t));
  for(const t of frames.reverse()) {
    assert.deepEqual(activeRows(lines,t),samples[Math.round(t*24)]);
    assert.ok(activeRows(lines,t).length<=2);
  }
  assert.deepEqual(activeRows(lines,11),[]);
  assert.deepEqual(activeRows(lines,15.4),[]);
  assert.equal(validLines(lines),true);
  assert.equal(validLines([{start:2,end:1,text:'山'}]),false);
  assert.equal(validLines([lines[1],lines[0]]),false);
});

test('the penultimate row leaves before the final row finishes its exit', () => {
  const joined=[{start:0,end:4,text:'山'},{start:4,end:8,text:'河'}];
  assert.deepEqual(activeRows(joined,7.8).map(row=>row.text),['河']);
  assert.deepEqual(activeRows(joined,8.4),[]);
});
