import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../assets/mini-demo.js',import.meta.url),'utf8');
function smoke(source){
 const assert=(condition,message)=>{if(!condition)throw Error(message);};
 const results=[];
 function check(name,fn){fn();results.push(name);}
 // Deliberately limited URL stub for the fixture's query-string reads.
 class TestURL{constructor(url){const query=url.split('?')[1]?.split('#')[0]||'';const pairs=query.split('&').filter(Boolean).map(p=>p.split('='));this.searchParams={get:k=>pairs.find(p=>p[0]===k)?.[1]??null};}}
 function fixture(url){
  let active=null;
  class N{
   constructor(tag='div'){this.tagName=tag.toUpperCase();this.attributes={};this.dataset={};this.children=[];this.parentElement=null;this.listeners={};this.textContent='';this.className='';this.hidden=false;this.disabled=false;this.style={};this.clientWidth=320;this.clientHeight=320;this.clientTop=0;this.clientLeft=0;}
   setAttribute(k,v){this.attributes[k]=String(v);if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,a)=>a.toUpperCase())]=String(v);if(k==='class')this.className=String(v);}
   getAttribute(k){return this.attributes[k]??null;}
   addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}
   emit(type,props={}){const event={type,target:this,detail:0,preventDefault(){},...props};for(const fn of this.listeners[type]||[])fn(event);}
   click(){if(!this.disabled)this.emit('click');}
   append(...nodes){for(const node of nodes){node.parentElement=this;this.children.push(node);}}
   prepend(...nodes){for(const node of nodes)node.parentElement=this;this.children.unshift(...nodes);}
   before(...nodes){const p=this.parentElement;if(!p)return;for(const node of nodes)node.parentElement=p;p.children.splice(p.children.indexOf(this),0,...nodes);}
   after(...nodes){const p=this.parentElement;if(!p)return;for(const node of nodes)node.parentElement=p;p.children.splice(p.children.indexOf(this)+1,0,...nodes);}
   replaceChildren(...nodes){this.children=[];this.append(...nodes);}
   match(sel){if(sel.startsWith('.'))return this.className.split(/\s+/).includes(sel.slice(1));const attr=sel.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/);if(attr)return Object.hasOwn(this.attributes,attr[1])&&(attr[2]===undefined||this.attributes[attr[1]]===attr[2]);return this.tagName===sel.toUpperCase();}
   querySelectorAll(sel){const out=[];for(const c of this.children){if(c.match(sel))out.push(c);out.push(...c.querySelectorAll(sel));}return out;}
   querySelector(sel){return this.querySelectorAll(sel)[0]??null;}
   focus(){active=this;}
   select(){}
   contains(other){return this===other||this.children.some(c=>c.contains(other));}
   closest(sel){return this.match(sel)?this:this.parentElement?.closest(sel)??null;}
   getBoundingClientRect(){const index=Number(this.dataset.cell);return Number.isInteger(index)?{left:index%4*80,top:Math.floor(index/4)*80,width:80,height:80}:{left:0,top:0,width:320,height:320};}
   setPointerCapture(id){this.capture=id;}
   hasPointerCapture(id){return this.capture===id;}
   releasePointerCapture(id){if(this.capture===id)this.capture=null;}
  }
  const root=new N();root.setAttribute('data-game','chain');
  function add(tag,attrs={},parent=root){const n=new N(tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);parent.append(n);return n;}
  const status=add('p',{class:'web-demo-status'}),progress=add('span',{'data-progress':''}),score=add('strong',{'data-score':''}),meter=add('p',{'data-chain-meter':''});
  const board=add('div',{class:'web-demo-board'}),cells=[];
  for(let i=0;i<16;i++){const c=add('button',{'data-cell':String(i)},board);add('span',{},c);cells.push(c);}
  const actions=add('div',{class:'web-demo-actions'});const controls={};
  for(const name of ['light','undo','hint','reset'])controls[name]=add('button',{['data-'+name]:''},actions);
  const result=add('div',{'data-demo-result':''});add('h4',{},result);
  const stored=new Map(),events={};let hit=null;
  const document={querySelector:s=>s==='[data-game="chain"]'?root:null,createElement:t=>new N(t),createElementNS:(_,t)=>new N(t),get activeElement(){return active;},elementFromPoint:()=>hit};
  const window={location:{href:url},localStorage:{getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,v),removeItem:k=>stored.delete(k)},addEventListener:(k,fn)=>(events[k]??=[]).push(fn),PointerEvent:function(){},ResizeObserver:class{observe(){}},};
  const first=source.split('/* Accessible screenshot viewer;')[0];
  new Function('document','window','navigator','URL',first)(document,window,{},TestURL);
  const button=prefix=>root.querySelectorAll('button').find(n=>n.textContent.startsWith(prefix));
  const data=()=>cells.map(c=>c.dataset.kind);
  const choose=path=>path.forEach(i=>cells[i].click());
  const emit=(type,i,props={})=>{hit=i===null?null:cells[i];board.emit(type,{pointerId:1,isPrimary:true,button:0,clientX:0,clientY:0,...props});};
  return {root,status,progress,score,meter,board,cells,controls,result,stored,button,data,choose,emit,active:()=>active,events};
 }
 const rules=source.split('/* BEGIN FESTIVAL TRAIL */')[1].split('/* END FESTIVAL TRAIL */')[0];
 const {solve,trailGoals,trailBoards,maximumChain}=new Function(rules+';return {solve,trailGoals,trailBoards,maximumChain}')();
 const finish=(f,goals)=>{for(const goal of goals){const path=solve(f.data(),[],goal);assert(path,'board solvable');f.choose(path);assert(!f.controls.light.disabled,'target enables clear');f.controls.light.click();}assert(!f.result.hidden,'completion result');};
 check('classic: three boards, explicit clearing, no automatic storage',()=>{const f=fixture('https://glowfall.app/');assert(f.meter.textContent==='0 / 3 linked','classic meter');f.choose([0,1]);assert(f.controls.light.disabled,'two is not enough');f.controls.undo.click();assert(f.meter.textContent==='1 / 3 linked','undo');f.controls.reset.click();finish(f,[3,3,3]);assert(f.score.textContent==='3 / 3 solved','classic total');assert(f.stored.size===0,'no opt-in storage');assert(f.result.querySelector('ol').children.length===3,'classic recap');});
 check('trail: all six targets, recap and explicit opt-in record',()=>{const f=fixture('https://glowfall.app/play/?demo-mode=trail');assert(f.score.textContent==='0 / 6 solved','trail starts from link');const save=f.button('Save records');save.click();finish(f,trailGoals);assert(f.score.textContent==='6 / 6 solved','trail total');assert(f.result.querySelector('ol').children.length===6,'six recaps');const record=JSON.parse(f.stored.get('glowfall.web-demo.records.v1'));assert(record.records.trail[0]===1&&record.records.trail[1]===27,'trail record separate');assert(!record.records.classic,'no classic pollution');f.button('Clear records').click();assert(f.stored.size===0,'clear storage');});
 check('trail hints preserve path and respect next target',()=>{const f=fixture('https://glowfall.app/play/?demo-mode=trail');const p=solve(f.data(),[],3);f.choose(p);f.controls.light.click();assert(f.meter.textContent==='0 / 4 linked','next target four');const q=solve(f.data(),[],4);f.choose(q.slice(0,2));f.controls.hint.click();assert(f.meter.textContent==='2 / 4 linked','hint did not select');assert(f.cells.some(c=>c.dataset.hint==='true'),'hint exists');f.cells[q[2]].click();assert(f.controls.light.disabled,'three insufficient');f.controls.hint.click();const hint=f.cells.find(c=>c.dataset.hint==='true');assert(hint,'fourth hint exists');hint.click();assert(!f.controls.light.disabled,'four target met');});
 check('mode switching and daily-link precedence',()=>{const f=fixture('https://glowfall.app/play/?demo-mode=trail');f.choose([0]);f.button('Start daily remix').click();assert(f.score.textContent==='0 / 3 solved','daily reset');assert(f.meter.textContent==='0 / 3 linked','selection reset');f.button('Start festival trail').click();assert(f.score.textContent==='0 / 6 solved','trail switch');f.button('Exit festival trail').click();assert(f.score.textContent==='0 / 3 solved','classic switch');const d=fixture('https://glowfall.app/play/?demo-mode=trail&demo-date=2026-12-01');assert(d.status.textContent.includes('Daily remix 2026-12-01'),'valid daily link priority');const invalid=fixture('https://glowfall.app/play/?demo-mode=trail&demo-date=2026-02-31');assert(invalid.score.textContent==='0 / 6 solved','invalid date ignored');});
 check('pointer drawing: line overlay, backtrack, cancel, explicit clear',()=>{const f=fixture('https://glowfall.app/play/?demo-mode=trail');const p=solve(f.data(),[],3);f.cells[p[0]].click();f.button('Draw with finger').click();f.emit('pointerdown',p[0]);f.emit('pointermove',p[1]);f.emit('pointermove',p[2]);assert(f.meter.textContent==='3 linked · ready','drag target');assert(f.board.querySelector('svg').children.length===1,'line overlay');f.emit('pointermove',p[1]);assert(f.meter.textContent==='2 / 3 linked','drag backtrack');f.emit('pointercancel',null);assert(f.meter.textContent==='1 / 3 linked','cancel restores');f.emit('pointerdown',p[0]);f.emit('pointermove',p[1]);f.emit('pointermove',p[2]);f.emit('pointerup',null);assert(f.score.textContent==='0 / 6 solved','release does not clear');f.controls.light.click();assert(f.score.textContent==='1 / 6 solved','explicit clear');});
 check('playable-choice guidance is optional and never selects or saves',()=>{const f=fixture('https://glowfall.app/play/?demo-mode=trail');const p=solve(f.data(),[],3);assert(!f.cells.some(c=>c.dataset.possible==='true'),'off by default');f.button('Show playable choices').click();assert(f.cells[p[0]].dataset.possible==='true','valid start highlighted');f.choose(p.slice(0,2));assert(f.cells[p[2]].dataset.possible==='true','next valid choice highlighted');assert(f.meter.textContent==='2 / 3 linked','guidance does not select');f.button('Hide playable choices').click();assert(!f.cells.some(c=>c.dataset.possible==='true'),'guidance off');assert(f.score.textContent==='0 / 6 solved'&&f.stored.size===0,'no progress or storage side effect');});
 check('tap backtracking and keyboard recovery preserve run progress',()=>{const f=fixture('https://glowfall.app/play/?demo-mode=trail');const p=solve(f.data(),[],3);f.choose(p);f.cells[p[1]].click();assert(f.meter.textContent==='2 / 3 linked','tap previous link backtracks');f.cells[p[1]].emit('keydown',{key:'Backspace'});assert(f.meter.textContent==='1 / 3 linked','keyboard undo');f.cells[p[0]].emit('keydown',{key:'Escape'});assert(f.meter.textContent==='0 / 3 linked','keyboard clear');f.choose(p);f.button('Clear chain').click();assert(f.meter.textContent==='0 / 3 linked'&&f.score.textContent==='0 / 6 solved','clear selection only');});
 check('longest-chain recap compares exact board maximums',()=>{const f=fixture('https://glowfall.app/play/?demo-mode=trail');const expected=[5,4,4,6,5,7];for(const n of expected){assert(maximumChain(f.data())===n,'exact board maximum');f.choose(solve(f.data(),[],n));f.controls.light.click();}assert(!f.result.hidden,'trail finished');assert(f.result.querySelector('p').textContent.includes('You lit 31 of 31 possible lanterns'),'optimal run total');assert(f.result.querySelector('ol').children.every(li=>li.textContent.includes('possible')),'per-board maximum visible');});
 check('each individual board starts with its actual target and does not update saved records',()=>{for(let i=0;i<6;i++){const f=fixture('https://glowfall.app/play/?demo-practice='+(i+1));assert(f.score.textContent==='0 / 1 solved','single board');assert(f.meter.textContent==='0 / '+trailGoals[i]+' linked','practice target');assert(JSON.stringify(f.data())===JSON.stringify(trailBoards[i]),'exact selected board');f.button('Save records').click();const before=f.stored.get('glowfall.web-demo.records.v1');finish(f,[trailGoals[i]]);assert(f.score.textContent==='1 / 1 solved','practice completion');assert(f.stored.get('glowfall.web-demo.records.v1')===before,'practice does not write run records');assert(f.result.querySelector('ol').children[0].querySelector('a').getAttribute('href')==='/play/?demo-practice='+(i+1)+'#mini-demo','practice replay link');}});
 check('practice query bounds and precedence',()=>{for(const n of ['0','7','01','-1','1.5','x'])assert(fixture('https://glowfall.app/play/?demo-practice='+n).score.textContent==='0 / 3 solved','invalid practice fallback');const f=fixture('https://glowfall.app/play/?demo-practice=6&demo-mode=trail');assert(f.score.textContent==='0 / 1 solved','practice precedence');const d=fixture('https://glowfall.app/play/?demo-practice=6&demo-date=2026-12-01');assert(d.score.textContent==='0 / 3 solved'&&d.status.textContent.includes('Daily remix'),'daily precedence');});
 check('practice mode can return to classic and restart the same board',()=>{const f=fixture('https://glowfall.app/play/?demo-practice=6');const board=JSON.stringify(f.data());f.choose(solve(f.data(),[],6).slice(0,2));f.controls.reset.click();assert(f.meter.textContent==='0 / 6 linked'&&JSON.stringify(f.data())===board,'same practice board');f.button('Start classic puzzles').click();assert(f.score.textContent==='0 / 3 solved','classic reset');});
 check('path review uses actual chosen and longest legal routes',()=>{const f=fixture('https://glowfall.app/play/?demo-practice=1');finish(f,[3]);const review=f.result.querySelector('ol').children[0].querySelector('details');assert(review.querySelector('summary').textContent==='Review paths','review affordance');const labels=review.querySelectorAll('p').map(p=>p.textContent);assert(labels[0].startsWith('Your path: ')&&labels[0].split(' → ').length===3,'chosen path length');assert(labels[1].startsWith('One longest path: ')&&labels[1].split(' → ').length===5,'best path length');});
 return results;
}
test('festival gameplay integration with simulated DOM',()=>{assert.equal(smoke(source).length,12);});
