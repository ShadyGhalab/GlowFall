import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
function node(props={}){return Object.assign({hidden:true,dataset:{},textContent:'',events:{},attributes:{},addEventListener(type,fn){this.events[type]=fn},setAttribute(key,value){this.attributes[key]=value}},props)}
function fixture(){
 const selected=node({value:'night'}),choices=node({querySelector:()=>selected}),scene=node(),status=node(),select=node({value:'power'}),link=node(),picker=node({querySelector:s=>s==='select'?select:link}),buttons=['all','sky','ornament'].map(category=>node({dataset:{category}})),cards=['sky','sky','ornament','ornament'].map(category=>node({dataset:{atelierArt:category}})),count=node(),filter=node({querySelectorAll:()=>buttons});
 const queries={'[data-atelier-scene]':scene,'[data-atelier-theme]':choices,'[data-atelier-theme-status]':status,'[data-atelier-picker]':picker,'[data-atelier-filter]':filter,'[data-atelier-count]':count};
 runInNewContext(read('assets/festival-atelier.js'),{document:{querySelector:s=>queries[s]||null,querySelectorAll:s=>s==='[data-atelier-art]'?cards:[]}});
 return {selected,choices,scene,status,select,link,picker,buttons,cards,count,filter};
}
test('palette selector switches and restores the illustrated theme',()=>{
 const f=fixture();assert.equal(f.choices.hidden,false);assert.equal(f.scene.dataset.theme,'night');
 f.selected.value='founder';f.choices.events.change();assert.equal(f.scene.dataset.theme,'founder');assert.match(f.status.textContent,/gold/);
 f.selected.value='night';f.choices.events.change();assert.equal(f.scene.dataset.theme,'night');
});
test('all six role choices link to real portrait IDs, unknown choices fall back',()=>{
 const f=fixture(),html=read('world/index.html');
 for(const [role,id] of [['power','tiny-spark'],['pressure','moon-moth'],['combo','chain-sprite'],['bonus','firefly-drifter'],['wind','sky-kite'],['score','golden-wisp'],['constructor','tiny-spark']]){
  f.select.value=role;f.select.events.change();assert.equal(f.link.href,'#'+id);assert.ok(html.includes('id="'+id+'"'));
 }
});
test('gallery filters update visible cards and accessible selected states',()=>{
 const f=fixture();assert.equal(f.filter.hidden,false);assert.ok(f.cards.every(c=>!c.hidden));
 f.buttons[1].events.click();assert.deepEqual(f.cards.map(c=>c.hidden),[false,false,true,true]);assert.equal(f.count.textContent,'2 of 4 artworks shown.');assert.equal(f.buttons[1].attributes['aria-pressed'],'true');
 f.buttons[2].events.click();assert.deepEqual(f.cards.map(c=>c.hidden),[true,true,false,false]);assert.equal(f.buttons[1].attributes['aria-pressed'],'false');
 f.buttons[0].events.click();assert.ok(f.cards.every(c=>!c.hidden));assert.equal(f.count.textContent,'4 of 4 artworks shown.');
});
test('no-controls fallback and website-only provenance',()=>{
 assert.doesNotThrow(()=>runInNewContext(read('assets/festival-atelier.js'),{document:{querySelector:()=>null,querySelectorAll:()=>[]}}));
 const html=read('world/index.html'),release=JSON.parse(read('site-release.json'));
 assert.match(html,/Website composition, not a native shrine screenshot/);
 assert.equal((html.match(/data-atelier-art="/g)||[]).length,4);
 assert.ok(html.includes('name="glowfall-site-release" content="'+release.release+'"'));
 assert.ok(html.includes('Website release: '+release.release));
 assert.doesNotMatch(read('assets/festival-atelier.js'),/localStorage|fetch\(|sendBeacon|XMLHttpRequest/);
 for(const asset of ['/assets/festival-atelier.css','/assets/festival-atelier.js'])assert.ok(release.assets.includes(asset));
});
