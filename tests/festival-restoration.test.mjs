import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createHash } from 'node:crypto';
const file=p=>new URL('../'+p,import.meta.url),read=p=>readFileSync(file(p),'utf8');
const sandbox={module:{exports:{}}};runInNewContext(read('assets/festival-restoration.js'),sandbox);
const {catalog,budget,bond,loadout}=sandbox.module.exports;
const keys=['moonSilk','emberCharms','spiritDew'];
const zero={moonSilk:0,emberCharms:0,spiritDew:0};
test('catalog completeness and exact source-derived level/material gates',()=>{
 assert.equal(catalog.length,15);assert.equal(new Set(catalog.map(x=>x.id)).size,15);assert.equal(new Set(catalog.map(x=>x.category)).size,5);
 for(const item of catalog){const needed=Object.fromEntries(keys.map(k=>[k,item.cost[k]||0]));assert.equal(budget([item.id],item.level,needed).ready,true,item.id);assert.equal(budget([item.id],item.level-1,needed).ready,false,item.id);assert.equal(budget([item.id],item.level,zero).ready,false,item.id);assert.equal(budget([item.id,item.id],item.level,needed).count,1,item.id)}
 assert.equal(budget(['moon_lantern_garland'],2,{moonSilk:16,emberCharms:0,spiritDew:0}).ready,true);
 assert.equal(budget(['founders_halo'],50,{moonSilk:50,emberCharms:40,spiritDew:40}).ready,true);
});
test('multi-piece totals, category overlap, invalid inputs and empty selection',()=>{
 const b=budget(['moon_lantern_garland','starfall_bridge_lamps'],14,zero);assert.equal(b.total.moonSilk,34);assert.equal(b.total.emberCharms,16);assert.equal(b.requiredLevel,14);assert.equal(b.duplicateSlots[0],'lanternStrings');assert.equal(b.missing.moonSilk,34);
 assert.equal(budget([],1,zero).ready,false);assert.equal(budget(['moon_lantern_garland'],2,{moonSilk:'',emberCharms:0,spiritDew:0}).valid,false);assert.equal(budget(['bad-id'],50,zero).count,0);
});
test('only one matching decoration is allowed in each preview slot',()=>{
 let preview=loadout({garden:'ember_bowl',gates:'ember_gate',skyEffects:'mist_bridge'});assert.equal(preview.length,5);assert.equal(preview.find(x=>x.category==='garden').item.id,'ember_bowl');assert.equal(preview.find(x=>x.category==='gates').item.id,'ember_gate');assert.equal(preview.find(x=>x.category==='skyEffects').item,null);
});
test('six companion find-count boundaries and invalid values',()=>{
 for(const id of ['tiny-spark','moon-moth','chain-sprite','firefly-drifter','sky-kite','golden-wisp'])for(const [n,level,next] of [[0,0,1],[1,1,3],[3,1,1],[4,2,6],[9,2,1],[10,3,null],[20,3,null]]){const b=bond(id,n);assert.equal(b.level,level);assert.equal(b.next,next)}
 assert.equal(bond('invalid',1),null);assert.equal(bond('tiny-spark',-1),null);assert.equal(bond('tiny-spark',''),null);
});
test('all catalog artwork hashes and release references',()=>{
 const p=JSON.parse(read('docs/restoration-provenance.json')),html=read('shrine/index.html'),release=JSON.parse(read('site-release.json'));
 for(const item of p.decorations){const bytes=readFileSync(file(item.art.path.slice(1)));const sha=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');assert.equal(sha,item.art.sha,item.name);assert.ok(html.includes('id="piece-'+item.id+'"'));assert.ok(html.includes('src="'+item.art.path+'" width="'+item.art.width+'" height="'+item.art.height+'"'));assert.ok(release.assets.includes(item.art.path))}
 assert.equal(p.decorations.length,15);assert.ok(release.routes.includes('/shrine/'));assert.ok(html.includes('Website release: '+release.release));assert.ok(read('sitemap.xml').includes('https://glowfall.app/shrine/'));assert.doesNotMatch(read('assets/festival-restoration.js'),/localStorage|fetch\(|sendBeacon|XMLHttpRequest/);
});
