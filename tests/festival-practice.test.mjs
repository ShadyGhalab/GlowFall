import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../assets/mini-demo.js',import.meta.url),'utf8');
const code=source.split('/* BEGIN FESTIVAL TRAIL */')[1].split('/* END FESTIVAL TRAIL */')[0];
const {solve,trailBoards,trailGoals,possibleChoices,maximumChain}=vm.runInNewContext(code+';({solve,trailBoards,trailGoals,possibleChoices,maximumChain})');
for(let i=0;i<6;i++)test('practice choices and maximum for trail board '+(i+1),()=>{
 const b=trailBoards[i],goal=trailGoals[i],before=JSON.stringify(b),max=maximumChain(b);
 assert.ok(max>=goal);
 assert.equal(solve(b,[],max).length,max);
 if(max<16)assert.equal(solve(b,[],max+1),null);
 const starts=possibleChoices(b,[],goal);
 assert.ok(starts.length>0);
 assert.ok(starts.every(n=>solve(b,[n],goal)));
 const path=solve(b,[],goal),prefix=path.slice(0,2);
 const choices=possibleChoices(b,prefix,goal);
 assert.ok(choices.includes(path[2]));
 assert.ok(choices.every(n=>!prefix.includes(n)&&solve(b,[...prefix,n],goal)));
 assert.equal(JSON.stringify(b),before);
});
test('malformed paths and impossible targets return no guidance',()=>{
 const b=trailBoards[0];
 for(const p of [[-1],[16],[0,0],[0,5],[0,1]])assert.equal(possibleChoices(b,p,3).length,0);
 assert.equal(possibleChoices(b,[],16).length,0);
});
