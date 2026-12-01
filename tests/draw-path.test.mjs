import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../assets/mini-demo.js',import.meta.url),'utf8');
const code=source.split('/* BEGIN PURE DRAG PATH */')[1].split('/* END PURE DRAG PATH */')[0];
const step=vm.runInNewContext('('+code.trim()+')');
const board=["A","A","B","C","A","A","B","D","B","C","C","D","B","C","D","D"];
const cases=[[[],0,[0]],[[0],1,[0,1]],[[0,1],5,[0,1,5]],[[0,1,5],4,[0,1,5,4]],[[0,1,5],1,[0,1]],[[0,1],2,[0,1]],[[0],5,[0]],[[0,1,5,4],0,[0,1,5,4]],[[0,1],1,[0,1]],[[0],-1,[0]],[[0],16,[0]],[[0],1.2,[0]]];
for(const [path,index,want] of cases)test('draw '+JSON.stringify(path)+' → '+index,()=>{
 const before=JSON.stringify(path);
 assert.equal(JSON.stringify(step(board,path,index)),JSON.stringify(want));
 assert.equal(JSON.stringify(path),before,'path must not mutate');
});
test('opt-in mode preserves explicit clearing and cancellation',()=>{
 assert.match(source,/let dragEnabled=false, activeDrag=null/);
 assert.match(source,/pointercancel/);
 assert.match(source,/lostpointercapture/);
 assert.match(source,/selected=current.before/);
 assert.match(source,/dragEnabled&&event.detail>0/);
 assert.match(source,/data-light/);
});
