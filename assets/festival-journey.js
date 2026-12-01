/* Source-derived, website-only atlas. No save data, tracking or native connection. */
(function(){
'use strict';
const regions=['Moon Garden','Ember Ridge','Mist Lake','Aurora Shrine','Starfall Bridge'];
const modifiers=['Chain Festival','Firefly Rain','Restless Sky'];
const unlocks=[[3,'Color objective'],[4,'Power-lantern objective'],[6,'Fox-fire parades'],[7,'Caged lanterns'],[8,'Mischief lanterns'],[9,'Still Night'],[10,'Goldfish event'],[12,'Stone lanterns'],[15,'Lantern Ghost'],[16,'Trapped spirits'],[18,'Storm nights'],[25,'Umbrella Ghost']];
function describeLevel(value){
 const n=Number(value);
 const level=Number.isInteger(n)?Math.min(50,Math.max(1,n)):1;
 const region=regions[Math.floor((level-1)/5)%regions.length];
 const modifier=level===1?'Steady Night':modifiers[(level-2)%3];
 const puzzle=level>=9&&level%5===4;
 const boss=level>=15&&level%5===0?(level>=25&&level%10===5?'Umbrella Ghost':'Lantern Ghost'):null;
 const storm=level>=18&&level%4===2&&!puzzle;
 const features=[];
 if(boss)features.push(boss+' boss');
 if(puzzle)features.push('Still Night — 16 chains');
 if(storm)features.push('Storm');
 if(level>=7)features.push('Cages eligible');
 if(level>=8&&!puzzle)features.push('Mischief eligible');
 if(level>=12&&!puzzle)features.push('Stones eligible');
 if(level>=16)features.push('Trapped spirits eligible');
 const events=[];
 if(level>=6&&!puzzle)events.push('Fox-fire parade possible');
 if(level>=10&&!puzzle&&!boss)events.push('Goldfish event possible');
 const master=puzzle?'Activate two power lanterns':modifier==='Steady Night'?'Reach a 3-clear combo':modifier==='Chain Festival'?'Clear one chain of 6 or more':modifier==='Firefly Rain'?'Collect two bonus items':'Reach a 4-clear combo';
 const next=unlocks.find(item=>item[0]>level);
 return {level,region,modifier,puzzle,boss,storm,features,events,master,next};
}
function estimateScore(length,count){
 const n=Number(length),c=Number(count);
 const safeLength=Number.isInteger(n)?Math.min(12,Math.max(3,n)):3;
 const safeCount=Number.isInteger(c)?Math.min(10,Math.max(1,c)):1;
 const base=Math.round(100*safeLength*(1+.25*(safeLength-3)));
 const multiplier=Math.min(4,1+.5*(safeCount-1));
 return {length:safeLength,count:safeCount,base,multiplier,total:base*multiplier};
}
if(typeof module!=='undefined'&&module.exports){module.exports={describeLevel,estimateScore};return}
const levelRoot=document.querySelector('[data-level-explorer]');
if(levelRoot){
 const select=levelRoot.querySelector('[data-level]'),prev=levelRoot.querySelector('[data-level-prev]'),next=levelRoot.querySelector('[data-level-next]');
 const put=(name,text)=>{levelRoot.querySelector('[data-'+name+']').textContent=text};
 const update=()=>{
  const d=describeLevel(select.value);
  select.value=String(d.level);prev.disabled=d.level===1;next.disabled=d.level===50;
  put('region',d.region);put('level-title','Level '+d.level+(d.puzzle?' · Still Night':d.boss?' · '+d.boss:''));
  put('modifier','Night modifier: '+d.modifier);
  put('objective',d.puzzle?'Required goals: lantern clears and a color target; limited chains, no score race.':'Required goals: score and lantern clears, plus a focus goal where applicable.');
  put('features','Level features: '+(d.features.length?d.features.join(' · '):'No special hazard unlocked yet.'));
  put('events','Optional encounters: '+(d.events.length?d.events.join(' · '):'None in the reviewed standard rules.'));
  put('mastery','Optional mastery: '+d.master+'.');
  put('next-unlock',d.next?'Next mechanic milestone: level '+d.next[0]+' — '+d.next[1]+'.':'All listed mechanics have entered the journey.');
 };
 select.addEventListener('change',update);
 prev.addEventListener('click',()=>{select.value=String(Math.max(1,Number(select.value)-1));update()});
 next.addEventListener('click',()=>{select.value=String(Math.min(50,Number(select.value)+1));update()});
 update();levelRoot.hidden=false;
}
const scoreRoot=document.querySelector('[data-score-workshop]');
if(scoreRoot){
 const length=scoreRoot.querySelector('[data-chain]'),count=scoreRoot.querySelector('[data-combo]');
 const put=(name,text)=>{scoreRoot.querySelector('[data-'+name+']').textContent=text};
 const update=()=>{const s=estimateScore(length.value,count.value);put('chain-length',String(s.length));put('combo-count',String(s.count));put('base-score',s.base.toLocaleString('en-US'));put('multiplier',s.multiplier+'×');put('score-total',s.total.toLocaleString('en-US'))};
 length.addEventListener('input',update);count.addEventListener('input',update);update();scoreRoot.hidden=false;
}
})();
