import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const sandbox={module:{exports:{}}};runInNewContext(read('assets/festival-handbook.js'),sandbox);
const {daily,streak,power,bellCharge,bellStart,bellStep}=sandbox.module.exports;
test('daily calendar handles year changes and leap dates without timezone drift',()=>{
 assert.equal(daily('2024-02-29').ordinal,60);assert.equal(daily('2024-12-31').ordinal,366);assert.equal(daily('2025-01-01').ordinal,1);assert.equal(daily('2025-01-01').modifier,'Steady Night');
 for(const d of ['2025-02-29','2100-02-29','2026-04-31','2026-13-01','1999-01-01','2101-01-01','bad'])assert.equal(daily(d),null);
 assert.equal(daily('2026-12-01').ordinal,335);
});
test('streak totals and rotating booster milestones',()=>{
 for(let day=1;day<=3650;day++){const actual=streak(day),n=Math.min(day,10),sum=n*(n+1)/2+2*n+12*(day-n);assert.equal(actual.total,sum);assert.equal(actual.milestones,Math.floor(day/3));assert.equal(actual.dew,Math.min(12,2+day))}
 assert.equal(streak(3).booster,'Firework Start');assert.equal(streak(6).booster,'Calm Start');assert.equal(streak(9).booster,'Spirit Lure');assert.equal(streak(12).booster,'Firework Start');assert.equal(streak(2).booster,null);assert.equal(streak(0),null);
});
test('power workshop preserves threshold floor and highest-power selection',()=>{
 for(const a of [false,true])for(const b of [false,true])for(let n=3;n<=12;n++){const f=Math.max(4,5-Number(a)-Number(b)),p=power(n,a,b);assert.equal(p.firework,f);assert.equal(p.comet,f+2);assert.equal(p.starburst,f+4);assert.equal(p.result,n>=f+4?'Starburst':n>=f+2?'Comet':n>=f?'Firework':'No power lantern')}
});
test('bell charge cap, unlock, no overfill and Still Night non-refill',()=>{
 assert.equal(bellCharge(3,1),0);assert.equal(bellCharge(3,3),4);assert.equal(bellCharge(12,7),45);let state=bellStart('standard');for(let i=0;i<3;i++)state=bellStep(state,'chain',12,7);assert.equal(state.charge,100);state=bellStep(state,'ring');assert.equal(state.charge,0);assert.equal(state.rings,1);state=bellStep(state,'ring');assert.equal(state.rings,1);
 let still=bellStep(bellStart('still'),'ring');assert.equal(still.rings,1);assert.equal(bellStep(still,'chain',12,7).charge,0);assert.equal(bellStep(bellStart('locked'),'chain',12,7).charge,0);
});
test('handbook sections, source labels and release metadata remain discoverable',()=>{
 const html=read('festival/index.html'),release=JSON.parse(read('site-release.json'));for(const id of ['encounters','daily-preview','fortune-guide','streak-planner','boosters','power-lab','bell-lab','knowledge-check'])assert.ok(html.includes('id="'+id+'"'));assert.equal((html.match(/<article class="handbook-fortune">/g)||[]).length,6);assert.equal((html.match(/<details>/g)||[]).length,8);
 assert.ok(html.includes('Development preview — not a release announcement'));assert.ok(html.includes('Website release: '+release.release));assert.ok(release.routes.includes('/festival/'));assert.ok(read('sitemap.xml').includes('https://glowfall.app/festival/'));assert.doesNotMatch(read('assets/festival-handbook.js'),/localStorage|fetch\(|sendBeacon|XMLHttpRequest/);
});
