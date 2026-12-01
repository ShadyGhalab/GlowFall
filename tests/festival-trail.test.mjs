import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../assets/mini-demo.js',import.meta.url),'utf8');
const code=source.split('/* BEGIN FESTIVAL TRAIL */')[1].split('/* END FESTIVAL TRAIL */')[0];
const {solve,trailBoards,trailGoals}=vm.runInNewContext(code+';({solve,trailBoards,trailGoals})');
const near=(a,b)=>Math.abs(Math.floor(a/4)-Math.floor(b/4))+Math.abs(a%4-b%4)===1;
assert.equal(trailBoards.length,6);
assert.equal(JSON.stringify(trailGoals),'[3,4,4,5,5,6]');
for(let i=0;i<trailBoards.length;i++)test('trail puzzle '+(i+1)+' has a legal target chain and prefix hint',()=>{
 const board=trailBoards[i],goal=trailGoals[i],before=JSON.stringify(board);
 const path=solve(board,[],goal);
 assert.equal(path.length,goal);
 assert.equal(new Set(path).size,goal);
 assert.ok(path.every((n,j)=>j===0||(near(n,path[j-1])&&board[n]===board[path[j-1]])));
 const prefix=path.slice(0,2),hint=solve(board,prefix,goal);
 assert.equal(JSON.stringify(hint.slice(0,2)),JSON.stringify(prefix));
 assert.equal(JSON.stringify(board),before);
});
test('rejects invalid prefixes, mixed colors, repeated tiles and impossible goals',()=>{
 const b=trailBoards[0];
 for(const p of [[-1],[16],[0,0],[0,5],[0,1]])assert.equal(solve(b,p,3),null);
 assert.equal(solve(b,[],16),null);
});
test('record, share and explicit clearing use the selected mode and target',()=>{
 assert.match(source,/personalRecords.record\(mode,totalLit,hintUses\)/);
 assert.match(source,/demo-mode','trail'/);
 assert.match(source,/selected.length>=requiredLength\(\)&&!done/);
 assert.match(source,/roundResults=\[\]/);
});
