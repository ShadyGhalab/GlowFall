import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createHash } from 'node:crypto';
const file=p=>new URL('../'+p,import.meta.url);
const read=p=>readFileSync(file(p),'utf8');
const sandbox={module:{exports:{}}};
runInNewContext(read('assets/festival-journey.js'),sandbox);
const {describeLevel:d,estimateScore:s}=sandbox.module.exports;
test('regions repeat in five-level blocks and night modifiers rotate',()=>{
 assert.equal(d(1).region,'Moon Garden');assert.equal(d(6).region,'Ember Ridge');assert.equal(d(11).region,'Mist Lake');assert.equal(d(16).region,'Aurora Shrine');assert.equal(d(21).region,'Starfall Bridge');assert.equal(d(26).region,'Moon Garden');
 assert.equal(d(1).modifier,'Steady Night');assert.equal(d(2).modifier,'Chain Festival');assert.equal(d(3).modifier,'Firefly Rain');assert.equal(d(4).modifier,'Restless Sky');
});
test('puzzle exclusions and boss/storm rotation mirror native source',()=>{
 assert.equal(d(4).puzzle,false);assert.equal(d(9).puzzle,true);assert.equal(d(14).puzzle,true);assert.equal(d(14).events.length,0);assert.ok(!d(14).features.includes('Stones eligible'));assert.equal(d(14).storm,false);
 assert.equal(d(15).boss,'Lantern Ghost');assert.ok(!d(15).events.includes('Goldfish event possible'));assert.equal(d(20).boss,'Lantern Ghost');assert.equal(d(25).boss,'Umbrella Ghost');assert.equal(d(35).boss,'Umbrella Ghost');assert.equal(d(18).storm,true);assert.equal(d(34).storm,false);
 assert.ok(d(6).events.includes('Fox-fire parade possible'));assert.ok(d(10).events.includes('Goldfish event possible'));assert.ok(d(16).features.includes('Trapped spirits eligible'));
 assert.equal(d(0).level,1);assert.equal(d(999).level,50);assert.equal(d('invalid').level,1);
});
test('score formula and active combo cap',()=>{
 assert.equal(s(3,1).base,300);assert.equal(s(8,1).base,1800);assert.equal(s(5,2).total,1125);assert.equal(s(8,7).total,7200);assert.equal(s(8,10).multiplier,4);assert.equal(s(0,0).base,300);assert.equal(s('bad','bad').total,300);
});
test('artwork blob identities, route and release fingerprint',()=>{
 const provenance=JSON.parse(read('docs/journey-art-provenance.json')),html=read('journey/index.html'),release=JSON.parse(read('site-release.json'));
 for(const item of provenance.artwork){const bytes=readFileSync(file(item.website.slice(1)));const sha=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');assert.equal(sha,item.gitBlobSha);assert.ok(html.includes('src="'+item.website+'" width="'+item.width+'" height="'+item.height+'"'));assert.ok(release.assets.includes(item.website))}
 assert.ok(release.routes.includes('/journey/'));assert.ok(html.includes('name="glowfall-site-release" content="'+release.release+'"'));assert.ok(html.includes('Website release: '+release.release));assert.ok(read('sitemap.xml').includes('https://glowfall.app/journey/'));assert.doesNotMatch(read('assets/festival-journey.js'),/localStorage|fetch\(|sendBeacon|XMLHttpRequest/);
});
