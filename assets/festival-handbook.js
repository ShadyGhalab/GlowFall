/* Local teaching models from reviewed Swift rules. No network, storage or game access. */
(function(){
'use strict';
const regions=['Moon Garden','Ember Ridge','Mist Lake','Aurora Shrine','Starfall Bridge'];
const modifiers=['Steady Night','Chain Festival','Firefly Rain','Restless Sky'];
const scoreFactors=[0.92,1,1.08,0.96,1.04];
const clearFactors=[0.95,1.08,0.98,1.04,1];
const boosters=['Firework Start','Calm Start','Spirit Lure'];
function integer(v,min,max){if(v===''||v===null||v===undefined)return null;const n=Number(v);return Number.isSafeInteger(n)&&n>=min&&n<=max?n:null}
function daily(date){
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return null;
 const [year,month,day]=date.split('-').map(Number);
 if(year<2000||year>2100||month<1||month>12||day<1||day>31)return null;
 const time=Date.UTC(year,month-1,day),d=new Date(time);
 if(d.getUTCFullYear()!==year||d.getUTCMonth()!==month-1||d.getUTCDate()!==day)return null;
 const ordinal=1+Math.round((time-Date.UTC(year,0,1))/86400000);
 return {date,ordinal,region:regions[(ordinal+year)%5],modifier:modifiers[(ordinal-1)%4],score:scoreFactors[(ordinal+year)%5],clear:clearFactors[(ordinal*2+year)%5]};
}
function streak(value){
 const day=integer(value,1,3650);if(day===null)return null;
 const rising=Math.min(day,10),milestones=Math.floor(day/3),nextDay=(milestones+1)*3;
 return {day,dew:Math.min(12,2+day),total:2*rising+rising*(rising+1)/2+12*(day-rising),milestones,booster:day%3===0?boosters[(day/3-1)%3]:null,nextDay,nextBooster:boosters[(nextDay/3-1)%3]};
}
function power(value,festival,tiny){
 const length=integer(value,3,12);if(length===null)return null;
 const firework=Math.max(4,5-(festival?1:0)-(tiny?1:0)),comet=firework+2,starburst=firework+4;
 return {length,firework,comet,starburst,result:length>=starburst?'Starburst':length>=comet?'Comet':length>=firework?'Firework':'No power lantern'};
}
function bellCharge(length,count){
 const n=integer(length,3,12),c=integer(count,1,7);if(n===null||c===null)return 0;
 return Math.min(45,(n-3)*6+(c>=3?4:0));
}
function bellStart(mode){
 const valid=['standard','still','locked'].includes(mode)?mode:'locked';
 return {mode:valid,charge:valid==='still'?100:0,rings:0};
}
function bellStep(state,action,length,count){
 if(action==='ring'&&state.mode!=='locked'&&state.charge===100)return {...state,charge:0,rings:state.rings+1};
 if(action==='chain'&&state.mode==='standard')return {...state,charge:Math.min(100,state.charge+bellCharge(length,count))};
 return {...state};
}
if(typeof module!=='undefined'&&module.exports){module.exports={daily,streak,power,bellCharge,bellStart,bellStep};return}
const today=()=>{const d=new Date();return String(d.getFullYear()).padStart(4,'0')+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const q=(root,selector)=>root.querySelector(selector);
const put=(root,selector,value)=>{q(root,selector).textContent=value};
const pct=x=>Math.round(x*100)+'% of baseline';
const dateRoot=document.querySelector('[data-daily]');
if(dateRoot){
 const date=q(dateRoot,'[data-date]');const update=()=>{const d=daily(date.value);
  put(dateRoot,'[data-date-label]',d?d.date:'Invalid date');put(dateRoot,'[data-daily-region]',d?d.region:'Choose a valid date');
  put(dateRoot,'[data-daily-modifier]',d?'Night modifier: '+d.modifier:'');put(dateRoot,'[data-score-factor]',d?pct(d.score):'—');put(dateRoot,'[data-clear-factor]',d?pct(d.clear):'—');
  put(dateRoot,'[data-daily-note]',d?'Day '+d.ordinal+' of the year · source-derived conditions only.':'Select a calendar date between 2000 and 2100.');
 };
 date.addEventListener('change',update);date.addEventListener('input',update);q(dateRoot,'[data-today]').addEventListener('click',()=>{date.value=today();update()});date.value=today();update();dateRoot.hidden=false;
}
const streakRoot=document.querySelector('[data-streak]');
if(streakRoot){
 const input=q(streakRoot,'[data-streak-days]');const update=()=>{const s=streak(input.value);
  put(streakRoot,'[data-day-dew]',s?String(s.dew):'—');put(streakRoot,'[data-total-dew]',s?s.total.toLocaleString('en-US'):'—');put(streakRoot,'[data-boosters]',s?String(s.milestones):'—');
  put(streakRoot,'[data-streak-note]',!s?'Enter a whole number from 1 to 3,650.':s.booster?'Day '+s.day+' booster: '+s.booster+'.':'No booster milestone on day '+s.day+'.');
  put(streakRoot,'[data-next-booster]',s?'Next milestone: day '+s.nextDay+' · '+s.nextBooster+'.':'');
 };
 input.addEventListener('input',update);update();streakRoot.hidden=false;
}
const powerRoot=document.querySelector('[data-power]');
if(powerRoot){
 const length=q(powerRoot,'[data-chain-length]'),festival=q(powerRoot,'[data-festival]'),tiny=q(powerRoot,'[data-tiny]');
 const update=()=>{const p=power(length.value,festival.checked,tiny.checked);if(!p)return;
  put(powerRoot,'[data-power-length]',String(p.length));put(powerRoot,'[data-power-result]',p.result);put(powerRoot,'[data-firework]',String(p.firework));put(powerRoot,'[data-comet]',String(p.comet));put(powerRoot,'[data-starburst]',String(p.starburst));
 };
 length.addEventListener('input',update);festival.addEventListener('change',update);tiny.addEventListener('change',update);update();powerRoot.hidden=false;
}
const bellRoot=document.querySelector('[data-bell]');
if(bellRoot){
 const mode=q(bellRoot,'[data-bell-mode]'),length=q(bellRoot,'[data-bell-length]'),combo=q(bellRoot,'[data-bell-combo]'),add=q(bellRoot,'[data-bell-add]'),ring=q(bellRoot,'[data-bell-ring]');
 let state=bellStart(mode.value);
 const update=()=>{const gain=bellCharge(length.value,combo.value);
  put(bellRoot,'[data-bell-length-label]',length.value);put(bellRoot,'[data-bell-combo-label]',combo.value);
  put(bellRoot,'[data-bell-gain]',state.mode==='standard'?'This qualifying chain can add '+gain+' percentage points, up to 100%.':'This scenario does not refill from chains.');
  put(bellRoot,'[data-bell-state]',state.mode==='locked'?'Bell not unlocked':state.charge===100?'Bell ready':state.mode==='still'?'Still Night charge spent':'Charging the bell');
  q(bellRoot,'[data-bell-meter]').value=state.charge;put(bellRoot,'[data-bell-percent]',state.charge+'% stored');put(bellRoot,'[data-bell-rings]',state.rings+' practice ring'+(state.rings===1?'':'s'));
  add.disabled=state.mode!=='standard'||state.charge===100;ring.disabled=state.mode==='locked'||state.charge!==100;
 };
 const reset=()=>{state=bellStart(mode.value);put(bellRoot,'[data-bell-message]','Scenario reset.');update()};
 mode.addEventListener('change',reset);length.addEventListener('input',update);combo.addEventListener('input',update);
 add.addEventListener('click',()=>{const prev=state.charge;state=bellStep(state,'chain',length.value,combo.value);put(bellRoot,'[data-bell-message]','Charge added: '+(state.charge-prev)+' percentage points.');update()});
 ring.addEventListener('click',()=>{state=bellStep(state,'ring');put(bellRoot,'[data-bell-message]','Stored charge spent.');update()});
 q(bellRoot,'[data-bell-reset]').addEventListener('click',reset);update();bellRoot.hidden=false;
}
})();
