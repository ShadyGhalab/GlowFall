/* Native-source catalog, website-only planning. No game connection or saved data. */
(function(){
'use strict';
const catalog=[{"id":"moon_lantern_garland","name":"Moon Lantern Garland","category":"lanternStrings","level":2,"cost":{"moonSilk":16},"image":"/assets/shrine-art/shrine_moon_garland.webp","width":1024,"height":342},{"id":"ember_bowl","name":"Ember Bowl","category":"garden","level":4,"cost":{"emberCharms":18},"image":"/assets/shrine-art/shrine_ember_bowl.webp","width":1024,"height":683},{"id":"mist_flowers","name":"Mist Flowers","category":"garden","level":6,"cost":{"moonSilk":10,"spiritDew":12},"image":"/assets/shrine-art/shrine_mist_flowers.webp","width":1024,"height":512},{"id":"tiny_spark_statue","name":"Tiny Spark Statue","category":"spiritStatues","level":8,"cost":{"spiritDew":22},"image":"/assets/shrine-art/shrine_spark_statue.webp","width":1024,"height":1238},{"id":"aurora_veil","name":"Aurora Veil","category":"skyEffects","level":11,"cost":{"moonSilk":16,"spiritDew":18},"image":"/assets/shrine-art/shrine_aurora_veil.webp","width":1024,"height":342},{"id":"starfall_bridge_lamps","name":"Starfall Bridge Lamps","category":"lanternStrings","level":14,"cost":{"moonSilk":18,"emberCharms":16},"image":"/assets/shrine-art/shrine_bridge_lamp.webp","width":1024,"height":1324},{"id":"spirit_pond","name":"Spirit Pond","category":"garden","level":17,"cost":{"spiritDew":30,"moonSilk":18},"image":"/assets/shrine-art/shrine_spirit_pond.webp","width":1024,"height":512},{"id":"chain_festival_charm","name":"Chain Festival Charm","category":"spiritStatues","level":20,"cost":{"emberCharms":34,"moonSilk":12},"image":"/assets/shrine-art/shrine_festival_charm.webp","width":1024,"height":1536},{"id":"moon_bell","name":"Moon Bell","category":"spiritStatues","level":24,"cost":{"moonSilk":26,"spiritDew":14},"image":"/assets/shrine-art/shrine_moon_bell.webp","width":1024,"height":1536},{"id":"ember_gate","name":"Ember Gate","category":"gates","level":28,"cost":{"emberCharms":30,"moonSilk":20},"image":"/assets/shrine-art/shrine_ember_gate.webp","width":1024,"height":683},{"id":"mist_bridge","name":"Mist Bridge","category":"garden","level":32,"cost":{"spiritDew":32,"moonSilk":22},"image":"/assets/shrine-art/shrine_mist_bridge.webp","width":1024,"height":427},{"id":"aurora_crown","name":"Aurora Crown","category":"skyEffects","level":36,"cost":{"spiritDew":30,"emberCharms":24},"image":"/assets/shrine-art/shrine_aurora_crown.webp","width":1024,"height":410},{"id":"star_orchard","name":"Star Orchard","category":"lanternStrings","level":40,"cost":{"moonSilk":40,"spiritDew":24},"image":"/assets/shrine-art/shrine_star_orchard.webp","width":1024,"height":936},{"id":"comet_vane","name":"Comet Weathervane","category":"gates","level":45,"cost":{"emberCharms":40,"moonSilk":30},"image":"/assets/ios/shrine-comet-vane.png","width":1293,"height":1217},{"id":"founders_halo","name":"Restorer's Halo","category":"skyEffects","level":50,"cost":{"moonSilk":50,"emberCharms":40,"spiritDew":40},"image":"/assets/shrine-art/shrine_founders_halo.webp","width":1024,"height":1024}];
const spirits=[["tiny-spark","Tiny Spark","Spark Maker",["Firework threshold −1","Firework threshold −1; radius +15%","Firework threshold −1; radius +30%"]],["moon-moth","Moon Moth","Moon Drift",["Rise speed −10%","Rise speed −15%","Rise speed −22%"]],["chain-sprite","Chain Sprite","Combo Keeper",["Combo window +0.8 seconds","Combo window +1.3 seconds","Combo window +1.8 seconds"]],["firefly-drifter","Firefly Drifter","Bonus Finder",["Bonus spawn interval ×0.80","Bonus spawn interval ×0.71","Bonus spawn interval ×0.62"]],["sky-kite","Sky Kite","Wind Rider",["Wind −40%; pressure capacity +1","Wind −55%; pressure capacity +2","Wind −70%; pressure capacity +3"]],["golden-wisp","Golden Wisp","Golden Touch",["Score +10%","Score +15%","Score +22%"]]];
const materialKeys=['moonSilk','emberCharms','spiritDew'];
const categories={"lanternStrings":"Lantern Strings","garden":"Garden","spiritStatues":"Spirit Statues","skyEffects":"Sky Effects","gates":"Gates"};
function integer(value,min=0){
 if(value===''||value===null||value===undefined)return null;
 const n=Number(value);return Number.isSafeInteger(n)&&n>=min&&n<=1000000?n:null;
}
function budget(ids,level,inventory){
 const picked=catalog.filter(item=>ids.includes(item.id));
 const total={moonSilk:0,emberCharms:0,spiritDew:0};
 for(const item of picked)for(const key of materialKeys)total[key]+=item.cost[key]||0;
 const requiredLevel=picked.reduce((max,item)=>Math.max(max,item.level),0);
 const checkedLevel=integer(level,1);
 const checkedInventory=Object.fromEntries(materialKeys.map(key=>[key,integer(inventory[key])]));
 const valid=checkedLevel!==null&&materialKeys.every(key=>checkedInventory[key]!==null);
 const missing=valid?Object.fromEntries(materialKeys.map(key=>[key,Math.max(0,total[key]-checkedInventory[key])])):null;
 const occupied=new Set(picked.map(item=>item.category)).size;
 const duplicateSlots=Object.keys(categories).filter(key=>picked.filter(item=>item.category===key).length>1);
 return {count:picked.length,requiredLevel,total,valid,missing,missingLevel:valid&&requiredLevel>checkedLevel?requiredLevel:null,ready:valid&&picked.length>0&&requiredLevel<=checkedLevel&&materialKeys.every(key=>missing[key]===0),occupied,duplicateSlots};
}
function bond(id,count){
 const spirit=spirits.find(x=>x[0]===id);const n=integer(count);
 if(!spirit||n===null)return null;
 const level=n>=10?3:n>=4?2:n>=1?1:0;
 const target=[1,4,10,null][level];
 return {id:spirit[0],name:spirit[1],role:spirit[2],level,effect:level?spirit[3][level-1]:'Discover this spirit to unlock its first bond.',next:target===null?null:target-n};
}
function loadout(selection){
 return Object.keys(categories).map(category=>({category,item:catalog.find(x=>x.id===selection[category]&&x.category===category)||null}));
}
if(typeof module!=='undefined'&&module.exports){module.exports={catalog,budget,bond,loadout};return}
const filters=document.querySelector('[data-restoration-filters]');
if(filters){
 const cards=[...document.querySelectorAll('[data-decoration-category]')],count=document.querySelector('[data-filter-count]'),buttons=[...filters.querySelectorAll('[data-filter]')];
 const apply=key=>{let visible=0;for(const card of cards){card.hidden=key!=='all'&&card.dataset.decorationCategory!==key;if(!card.hidden)visible++}for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.filter===key));count.textContent='Showing '+visible+' of '+cards.length+' decorations.'};
 for(const button of buttons)button.addEventListener('click',()=>apply(button.dataset.filter));filters.hidden=false;
}
const root=document.querySelector('[data-budget]');
if(root){
 const wishes=[...root.querySelectorAll('[data-wish]')],level=root.querySelector('[data-level]'),inputs=[...root.querySelectorAll('[data-inventory]')];
 const put=(query,value)=>{root.querySelector(query).textContent=value};
 const update=()=>{
  const b=budget(wishes.filter(x=>x.checked).map(x=>x.value),level.value,Object.fromEntries(inputs.map(x=>[x.dataset.inventory,x.value])));
  put('[data-budget-title]',b.count?b.count+' decoration'+(b.count===1?'':'s')+' selected':'No pieces selected');
  put('[data-budget-level]',b.count?'Highest required unlocked level: '+b.requiredLevel+'.':'Choose one or more unowned decorations.');
  for(const key of materialKeys){put('[data-total="'+key+'"]',b.total[key]+' needed');put('[data-deficit="'+key+'"]',b.valid?b.missing[key]+' missing':'—')}
  put('[data-budget-status]',!b.valid?'Enter whole-number balances from 0 to 1,000,000 and an unlocked level from 1 to 1,000,000.':!b.count?'Select pieces to check restoration readiness.':b.ready?'Your entered level and balances cover the selected restoration costs.':(b.missingLevel?'Reach unlocked level '+b.missingLevel+'. ':'')+'Check the missing material amounts above.');
  put('[data-budget-slots]',b.duplicateSlots.length?'More than one selected item belongs to '+b.duplicateSlots.map(key=>categories[key]).join(', ')+'. You can restore multiple pieces, but equip only one per category.':'');
 };
 for(const el of [...wishes,level,...inputs])el.addEventListener(el.type==='checkbox'?'change':'input',update);
 root.querySelector('[data-wish-all]').addEventListener('click',()=>{for(const el of wishes)el.checked=true;update()});
 root.querySelector('[data-wish-clear]').addEventListener('click',()=>{for(const el of wishes)el.checked=false;update()});
 update();root.hidden=false;
}
const preview=document.querySelector('[data-loadout]');
if(preview){
 const slots=[...preview.querySelectorAll('[data-slot]')];
 const update=()=>{
  const selected=loadout(Object.fromEntries(slots.map(slot=>[slot.dataset.slot,slot.querySelector('[data-slot-choice]').value])));
  for(const slot of slots){
   const item=selected.find(x=>x.category===slot.dataset.slot).item,img=slot.querySelector('[data-slot-img]'),empty=slot.querySelector('[data-slot-empty]');
   img.hidden=!item;empty.hidden=!!item;
   if(item){img.src=item.image;img.width=item.width;img.height=item.height;img.alt=item.name+' artwork'}else{img.removeAttribute('alt');img.alt=''}
   slot.querySelector('[data-slot-name]').textContent=item?item.name:'No decoration selected';
  }
  preview.querySelector('[data-loadout-status]').textContent=selected.filter(x=>x.item).length+' of 5 slots selected.';
 };
 for(const slot of slots)slot.querySelector('[data-slot-choice]').addEventListener('change',update);
 preview.querySelector('[data-clear-loadout]').addEventListener('click',()=>{for(const slot of slots)slot.querySelector('[data-slot-choice]').value='';update()});
 update();preview.hidden=false;
}
const bondRoot=document.querySelector('[data-bond]');
if(bondRoot){
 const spirit=bondRoot.querySelector('[data-bond-spirit]'),finds=bondRoot.querySelector('[data-bond-finds]'),link=bondRoot.querySelector('[data-bond-link]');
 const put=(key,value)=>{bondRoot.querySelector('[data-bond-'+key+']').textContent=value};
 const update=()=>{const b=bond(spirit.value,finds.value);if(!b){put('title','Enter a valid find count');put('effect','');put('next','');link.hidden=true;return}
  put('title',b.name+' · '+(b.level?'Bond '+b.level:'Not discovered'));put('effect',b.effect);put('next',b.next===null?'Highest bond reached.':b.next+' more find'+(b.next===1?'':'s')+' to the next bond.');link.href='/world/#'+b.id;link.hidden=false};
 spirit.addEventListener('change',update);finds.addEventListener('input',update);update();bondRoot.hidden=false;
}
})();
