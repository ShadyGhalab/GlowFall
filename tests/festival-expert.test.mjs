import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('assets/mini-demo.js');
const code=source.split('/* BEGIN FESTIVAL TRAIL */')[1].split('/* END FESTIVAL TRAIL */')[0];
const {solve,maximumChain,possibleChoices,expertBoards,expertGoals,trailBoards}=runInNewContext(code+';({solve,maximumChain,possibleChoices,expertBoards,expertGoals,trailBoards})');
test('expert boards are distinct and have the advertised legal target chains',()=>{
 assert.equal(expertBoards.length,6);assert.equal(JSON.stringify(expertGoals),'[6,7,8,8,9,10]');assert.equal(new Set([...expertBoards,...trailBoards].map(b=>JSON.stringify(b))).size,12);
 const near=(a,b)=>Math.abs(Math.floor(a/4)-Math.floor(b/4))+Math.abs(a%4-b%4)===1;
 for(let i=0;i<expertBoards.length;i++){const b=expertBoards[i],goal=expertGoals[i],path=solve(b,[],goal),max=maximumChain(b);assert.equal(path.length,goal);assert.equal(new Set(path).size,goal);assert.ok(path.every((n,j)=>j===0||(near(n,path[j-1])&&b[n]===b[path[j-1]])));assert.equal(max,[6,8,8,9,10,11][i]);assert.ok(max>=goal);assert.equal(solve(b,[],max+1),null);assert.ok(possibleChoices(b,path.slice(0,2),goal).includes(path[2]));}
});
test('all expert preview tiles exactly match the playable board and link',()=>{
 const html=read('play/index.html'),section=html.split('id="expert-library"')[1].split('</section>')[0],cards=[...section.matchAll(/<article class="festival-practice-card">([\s\S]*?)<\/article>/g)];
 assert.equal(cards.length,6);
 for(let i=0;i<cards.length;i++){const card=cards[i][1],tiles=[...card.matchAll(/data-kind="([A-D])"/g)].map(m=>m[1]);assert.equal(JSON.stringify(tiles),JSON.stringify(expertBoards[i]));assert.ok(card.includes(expertGoals[i]+'-link target'));assert.ok(card.includes('/play/?demo-expert='+(i+1)+'#mini-demo'));}
});
test('expert release assets and share routing are versioned and practice is excluded from records',()=>{
 const manifest=JSON.parse(read('site-release.json'));
 for(const p of ['index.html','play/index.html']){const html=read(p);assert.ok(html.includes('Website release: '+manifest.release));assert.ok(html.includes('mini-demo.js?v='+manifest.release.split('-').at(-1)));assert.ok(html.includes('festival-expert.css?v=r111'));}
 assert.ok(manifest.assets.includes('/assets/festival-expert.css'));assert.match(source,/url\.searchParams\.set\('demo-mode','expert'\)/);assert.match(source,/isExpertMode\(\)\?'demo-expert':'demo-practice'/);assert.match(source,/if\(done&&!isPracticeMode\(\)\)personalRecords\.record/);
});
