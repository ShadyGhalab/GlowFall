(() => {
"use strict";
const root=document.querySelector('[data-game="chain"]'); if(!root)return;
const cells=[...root.querySelectorAll('[data-cell]')], status=root.querySelector('.web-demo-status'), progress=root.querySelector('[data-progress]'), score=root.querySelector('[data-score]');
const boards=[["A","A","B","C","A","A","B","D","B","C","C","D","B","C","D","D"],["A","B","B","C","A","C","B","D","A","A","C","D","B","C","D","A"],["A","B","C","D","A","B","B","D","C","C","B","D","C","A","A","D"]], names=["Gold","Rose","Jade","Violet"], symbols=["☀","◆","✧","☾"];

/* A UTC-day remix of the existing solvable boards, not a new native level. */
const baseBoards=boards.map(b=>b.slice());let dailyDate=null;
const dailyButton=document.createElement('button');dailyButton.type='button';dailyButton.textContent='Start daily remix (resets puzzles)';
dailyButton.setAttribute('aria-pressed','false');root.querySelector('[data-reset]').before(dailyButton);
function remixBoards(day){
 const order=((day%baseBoards.length)+baseBoards.length)%baseBoards.length;
 const variant=((day%8)+8)%8;
 return baseBoards.map((_,index)=>{
   const source=baseBoards[(index+order)%baseBoards.length],target=Array(16);
   source.forEach((value,i)=>{let r=Math.floor(i/4),c=i%4;if(variant>=4)c=3-c;for(let t=0;t<variant%4;t++){[r,c]=[c,3-r];}target[r*4+c]=value;});
   return target;
 });
}
function setDaily(date){
 dailyDate=date;
 boards.splice(0,boards.length,...(date?remixBoards(Math.floor(Date.parse(date+'T00:00:00Z')/86400000)):baseBoards.map(b=>b.slice())));
 dailyButton.setAttribute('aria-pressed',String(!!dailyDate));
 dailyButton.textContent=dailyDate?'Exit '+dailyDate+' remix (resets puzzles)':'Start daily remix (resets puzzles)';
}
function validDate(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const parsed=new Date(value+'T00:00:00Z');
 return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===value;
}
try{const requested=new URL(window.location.href).searchParams.get('demo-date');if(validDate(requested))setDaily(requested);}catch{}
dailyButton.addEventListener('click',()=>{
 setDaily(dailyDate?null:new Date().toISOString().slice(0,10));
 root.querySelector('[data-reset]').click();
 if(dailyDate)status.textContent='Daily remix '+dailyDate+' (UTC). Existing puzzles in a different arrangement. '+status.textContent;
});
function adjacent(a,b){return Math.abs(Math.floor(a/4)-Math.floor(b/4))+Math.abs(a%4-b%4)===1}
let round=0, selected=[], done=false, hints=[], totalLit=0, longest=0, hintUses=0;
const hintButton=root.querySelector('[data-hint]'),result=root.querySelector('[data-demo-result]');const recap=document.createElement('p');result.querySelector('h4').after(recap);
function render(message){
  const b=boards[Math.min(round,boards.length-1)];
  cells.forEach((cell,i)=>{const k=b[i],n=k.charCodeAt(0)-65;cell.dataset.kind=k;cell.querySelector('span').textContent=symbols[n];cell.setAttribute('aria-label',names[n]+', row '+(Math.floor(i/4)+1)+', column '+(i%4+1));cell.setAttribute('aria-pressed',String(selected.includes(i)));cell.disabled=done;cell.dataset.hint=String(hints.includes(i));const order=selected.indexOf(i);cell.dataset.order=order>=0?String(order+1):'';});
  root.querySelector('[data-chain-meter]').textContent=(selected.length>=3?selected.length+' linked · ready':selected.length+' / 3 linked');root.dataset.chain=String(Math.min(3,selected.length));
  hintButton.disabled=done;result.hidden=!done;if(done)recap.textContent='You lit '+totalLit+' lanterns across '+boards.length+' puzzles. Longest chain: '+longest+'. Hints used: '+hintUses+'. Replay and try longer chains.';
  progress.textContent=done?'All puzzles complete':'Puzzle '+(round+1)+' / '+boards.length;
  score.textContent=round+' / '+boards.length+' solved'; status.textContent=message;
  root.querySelector('[data-light]').disabled=done||selected.length<3;root.querySelector('[data-undo]').disabled=done||selected.length===0;
}
function advance(){totalLit+=selected.length;longest=Math.max(longest,selected.length);round++;selected=[];hints=[];done=round===boards.length;if(done)personalRecords.record(dailyDate?'remix':'classic',totalLit,hintUses);render(done?'Wonderful! You solved every puzzle. Restart to play again.':'Great! Next puzzle is ready.'); if(done)root.querySelector('[data-reset]').focus();else cells[0].focus();}
root.querySelector('[data-reset]').addEventListener('click',()=>{round=0;selected=[];hints=[];done=false;totalLit=longest=hintUses=0;render('Select a lantern to begin your chain.');cells[0].focus();});
cells.forEach((cell,i)=>cell.addEventListener('click',()=>{if(done)return;hints=[];if(!selected.length){selected=[i];render('Choose a matching neighboring lantern.');return}const last=selected[selected.length-1];if(i===last){selected.pop();render('Removed the last lantern.');return}if(selected.includes(i)||!adjacent(last,i)||boards[round][last]!==boards[round][i]){render('Choose an unused neighboring lantern of the same color.');return}selected.push(i);render(selected.length>=3?'Chain ready! Light it or connect more lanterns.':selected.length+' linked. Keep going.');}));
root.querySelector('[data-undo]').addEventListener('click',()=>{if(selected.length){hints=[];selected.pop();render('Removed the last lantern.');}});
root.querySelector('[data-light]').addEventListener('click',()=>{if(selected.length>=3&&!done)advance();});
cells.forEach((cell,i)=>cell.addEventListener('keydown',event=>{const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[event.key];if(delta===undefined||done)return;event.preventDefault();const n=i+delta;if(n>=0&&n<16&&adjacent(i,n))cells[n].focus();}));
function findPath(board,prefix){if(prefix.length>=3)return prefix;const starts=prefix.length?[prefix]:board.map((_,i)=>[i]);for(const p of starts){const tail=p[p.length-1];for(let n=0;n<16;n++){if(p.includes(n)||!adjacent(tail,n)||board[tail]!==board[n])continue;const found=findPath(board,[...p,n]);if(found)return found;}}return null;}
hintButton.addEventListener('click',()=>{if(done)return;if(selected.length>=3){hints=[];render('Your chain is ready. Choose Light chain.');return;}const b=boards[round],path=findPath(b,selected);if(!path){hints=[];render('This chain cannot reach three. Undo the last lantern, then ask for another hint.');return;}const n=path[selected.length];hintUses++;hints=[n];render('Hint: choose '+names[b[n].charCodeAt(0)-65]+' at row '+(Math.floor(n/4)+1)+', column '+(n%4+1)+'.');});


/* Personal demo records. Fixed, anonymous numeric summaries only. */
function makeDemoRecords(mount){
 const rules={"classic":{"label":"Classic puzzle","single":"trail solved","plural":"trails solved","min":9,"max":48,"direction":"max","metric":" lanterns","detail":" hints","detailMax":1000000},"remix":{"label":"Daily remix","single":"trail solved","plural":"trails solved","min":9,"max":48,"direction":"max","metric":" lanterns","detail":" hints","detailMax":1000000}};
 const storageKey="glowfall.web-demo.records.v1";
 const persistent=true;
 let records=Object.create(null), saving=false;
 const panel=document.createElement('section'), heading=document.createElement('h3'), note=document.createElement('p'), summary=document.createElement('div'), feedback=document.createElement('p'), clear=document.createElement('button');
 panel.className='demo-personal-records';summary.className='demo-record-grid';
 heading.textContent="Skyward milestones";
 note.textContent=persistent?'Records stay in this page unless you choose to save them in this browser. No account, uploads or native rewards.':'Records are only kept in this open page. No browser storage or native rewards.';
 summary.setAttribute('aria-live','polite');feedback.setAttribute('role','status');
 clear.type='button';clear.textContent=persistent?'Clear records and turn off saving':'Clear page records';
 const save=document.createElement('button');save.type='button';save.textContent='Save records on this device';
 panel.append(heading,note,summary);
 if(persistent)panel.append(save);
 panel.append(clear,feedback);mount.append(panel);
 const bounded=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 function clean(value){
  const next=Object.create(null);
  if(!value||typeof value!=='object'||Array.isArray(value))return next;
  for(const name of Object.keys(rules)){
   const v=value[name], rule=rules[name];
   if(Array.isArray(v)&&v.length===3&&bounded(v[0],1,1000000)&&bounded(v[1],rule.min,rule.max)&&bounded(v[2],0,rule.detailMax))next[name]=v.slice();
  }
  return next;
 }
 function load(){
  try{
   const raw=window.localStorage.getItem(storageKey);
   if(!raw)return null;
   const data=JSON.parse(raw);
   return data?.version===1&&data.optIn===true?clean(data.records):null;
  }catch{return null;}
 }
 function write(){
  try{window.localStorage.setItem(storageKey,JSON.stringify({version:1,optIn:true,records}));return true;}catch{return false;}
 }
 function render(){
  const entries=Object.keys(rules).filter(name=>records[name]);
  summary.replaceChildren();
  const milestones=["First light","Lantern keeper","Sky traveler"];
  for(const name of Object.keys(rules)){
   const rule=rules[name], record=records[name], count=record?.[0]||0;
   const card=document.createElement('div'), title=document.createElement('strong'), detail=document.createElement('span'), track=document.createElement('div');
   card.className='demo-record-card';title.className='demo-record-title';title.textContent=rule.label;detail.className='demo-record-detail';
   let text=count?count+' '+(count===1?rule.single:rule.plural):'Not completed yet';
   if(record&&rule.metric){const best=record[1], extra=record[2];text+=' · best '+best+rule.metric+(rule.detail?' ('+extra+rule.detail+')':'');}
   detail.textContent=text;track.className='demo-milestone-track';
   [1,3,10].forEach((target,i)=>{
    const stamp=document.createElement('span');stamp.className='demo-milestone';stamp.dataset.earned=String(count>=target);
    stamp.textContent=(count>=target?'✓ ':'○ ')+milestones[i]+' · '+Math.min(count,target)+'/'+target;
    stamp.setAttribute('aria-label',milestones[i]+': '+(count>=target?'earned':count+' of '+target+' completions'));
    track.append(stamp);
   });
   card.append(title,detail,track);summary.append(card);
  }
  save.hidden=saving;clear.disabled=!entries.length&&!saving&&!persistent;
  note.textContent=persistent?(saving?'Saving enabled: these anonymous records are stored in this browser until you clear them.':'Records stay in this page unless you choose to save them in this browser. No account, uploads or native rewards.'):'Records are only kept in this open page. No browser storage or native rewards.';
 }
 function record(name,best=0,detail=0){
  if(!Object.hasOwn(rules,name))return;
  const rule=rules[name];
  if(!bounded(best,rule.min,rule.max)||!bounded(detail,0,rule.detailMax))return;
  if(saving&&load()===null){saving=false;feedback.textContent='Saved records are no longer available. Continuing in this page only.';}
  const old=records[name], improved=!old||(rule.direction==='min'?best<old[1]:best>old[1])||(best===old[1]&&detail<old[2]);
  records[name]=[Math.min(1000000,(old?.[0]||0)+1),improved?best:old[1],improved?detail:old[2]];
  if(saving&&!write()){saving=false;feedback.textContent='Could not save this result. It remains in this page; a previous saved copy may still exist.';}
  else if(improved&&rule.metric)feedback.textContent=old?'New personal best for '+rule.label+'!':'First personal best for '+rule.label+'!';
  else feedback.textContent='';
  render();
 }
 if(persistent){
  const loaded=load();if(loaded!==null){records=loaded;saving=true;}
  save.addEventListener('click',()=>{saving=write();feedback.textContent=saving?'Saving enabled on this device.':'Browser storage is unavailable. Records stay in this page.';render();});
  window.addEventListener('storage',event=>{
   if(event.key!==storageKey&&event.key!==null)return;
   if(!saving)return;
   const loaded=load();
   if(loaded===null){saving=false;records=Object.create(null);feedback.textContent='Saved records were cleared in another tab.';}
   else records=loaded;
   render();
  });
 }
 clear.addEventListener('click',()=>{
  let removed=true;
  if(persistent){try{window.localStorage.removeItem(storageKey);}catch{removed=false;}}
  saving=false;records=Object.create(null);feedback.textContent=removed?'Records cleared.':'Page records cleared; browser storage could not be cleared. Use your browser site-data settings.';render();
 });
 render();return {record};
}

const personalRecords=makeDemoRecords(root);

/* Optional guided-play knowledge check: independent of the actual demo. */
function makePlayGuide(mount){
 const lessons=[["Two adjacent gold lanterns and one diagonal gold lantern.","The browser puzzle links matching side-by-side neighbors.",["Link the diagonal next","Choose a neighboring gold lantern","Switch to any color"],1,"Horizontal and vertical neighbors of the same color can form a chain; diagonals cannot."],["You have linked two lanterns.","A chain needs at least three matching lanterns.",["Light the chain now","Reset the puzzle","Connect a third matching neighbor"],2,"When at least three are linked, the Light chain button becomes available."],["You selected a lantern that leaves no path forward.","You can change a chain before lighting it.",["Undo the last lantern","Light two lanterns","Change the entire board"],0,"Undo removes the last selection. You can also ask for a hint."]];
 const guide=document.createElement('details'), title=document.createElement('summary'), body=document.createElement('div'), label=document.createElement('p'), question=document.createElement('h3'), context=document.createElement('p'), choices=document.createElement('div'), feedback=document.createElement('p'), next=document.createElement('button'), restart=document.createElement('button');
 guide.className='demo-play-guide';title.textContent="Lantern keeper lessons · 3 quick lessons";body.className='demo-guide-body';label.className='demo-guide-label';question.tabIndex=-1;choices.className='demo-guide-choices';feedback.className='demo-guide-feedback';feedback.setAttribute('role','status');next.type=restart.type='button';restart.textContent='Restart lessons';
 guide.append(title,body);body.append(label,question,context,choices,feedback,next,restart);mount.prepend(guide);
 let index=0,answered=false;
 function render(){
  answered=false;feedback.textContent='';choices.replaceChildren();restart.hidden=index===0;next.hidden=true;
  if(index===lessons.length){label.textContent='3 / 3 complete';question.textContent='Ready to play';context.textContent='Try the browser demo below. These lessons do not change your current game or records.';restart.hidden=false;return;}
  const [prompt,description,options,correct,explanation]=lessons[index];
  label.textContent='Lesson '+(index+1)+' of '+lessons.length;question.textContent=prompt;context.textContent=description;
  options.forEach((option,i)=>{
   const button=document.createElement('button');button.type='button';button.textContent=option;
   button.addEventListener('click',()=>{
    if(answered||button.disabled)return;
    if(i!==correct){feedback.textContent='Not quite. '+description+' Try another choice.';return;}
    answered=true;choices.querySelectorAll('button').forEach(b=>{b.disabled=true;});
    button.dataset.correct='true';feedback.textContent='Correct! '+explanation;next.hidden=false;next.textContent=index===lessons.length-1?'Finish lessons':'Next lesson';next.focus();
   });choices.append(button);
  });
 }
 next.addEventListener('click',()=>{if(!answered||index>=lessons.length)return;index++;render();question.focus();});
 restart.addEventListener('click',()=>{index=0;render();question.focus();});
 render();
}
makePlayGuide(root);

/* Explicit, local challenge sharing. Never publish automatically. */
{
 const button=document.createElement('button'), feedback=document.createElement('p'), fallback=document.createElement('textarea');
 button.type='button';button.textContent="Share lantern challenge";button.className="demo-hint";
 feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
 fallback.readOnly=true;fallback.rows=4;fallback.hidden=true;fallback.setAttribute('aria-label',"Lantern challenge text");
 fallback.style.width='100%';fallback.style.boxSizing='border-box';
 result.append(button,feedback,fallback);
 let busy=false;
 button.addEventListener('click',async()=>{
   if(busy)return;busy=true;fallback.hidden=true;feedback.textContent='';
   try{
     let text=(()=>'Glowfall browser puzzle: '+totalLit+' lanterns lit, longest chain '+longest+', '+hintUses+' hints. '+(dailyDate?'Daily remix '+dailyDate+' UTC. Open this link to try the same remix.':'Classic puzzles. Can you light a longer chain?'))();
     const url=new URL(window.location.href);url.search='';if(dailyDate)url.searchParams.set('demo-date',dailyDate);url.hash="#mini-demo";text+='\n'+url.href;
     if(typeof navigator.share==='function'){try{await navigator.share({text});feedback.textContent='Share completed.';return;}catch(error){if(error?.name==='AbortError'){feedback.textContent='Share canceled.';return;}}}
     try{if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(text);feedback.textContent='Copied. You can paste it into a message.';}
     catch{fallback.value=text;fallback.hidden=false;fallback.focus();fallback.select();feedback.textContent='Copy the selected text manually.';}
   }catch{feedback.textContent='Sharing is unavailable. Please try again.';}
   finally{busy=false;}
 });
}
render((dailyDate?'Daily remix '+dailyDate+' (UTC). ':'')+'Select a lantern to begin your chain.');
})();
/* Enhance existing image links only when native modal dialogs are available. */
(() => {
  'use strict';
  const dialog=document.getElementById('shot-viewer'), links=[...document.querySelectorAll(".lantern-gallery a")];
  if(!dialog||typeof dialog.showModal!=='function'||!links.length)return;
  const image=dialog.querySelector('[data-shot-image]'),caption=dialog.querySelector('[data-shot-caption]'),count=dialog.querySelector('[data-shot-count]'),previous=dialog.querySelector('[data-shot-prev]'),next=dialog.querySelector('[data-shot-next]'),close=dialog.querySelector('[data-shot-close]'),original=dialog.querySelector('[data-shot-original]');
  let index=0, opener=null;
  function show(i){index=Math.max(0,Math.min(links.length-1,i));const link=links[index],thumb=link.querySelector('img');image.src=link.href;image.alt=thumb?.alt||link.getAttribute('aria-label')||'App screenshot';caption.textContent=thumb?.alt||link.getAttribute('aria-label')||'App screenshot';count.textContent=(index+1)+' / '+links.length;original.href=link.href;previous.disabled=index===0;next.disabled=index===links.length-1;}
  links.forEach((link,i)=>link.addEventListener('click',e=>{if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;e.preventDefault();opener=link;show(i);if(!dialog.open)dialog.showModal();close.focus();}));
  previous.addEventListener('click',()=>show(index-1));next.addEventListener('click',()=>show(index+1));close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();show(index-1);}else if(e.key==='ArrowRight'){e.preventDefault();show(index+1);}});
  dialog.addEventListener('close',()=>{image.removeAttribute('src');opener?.focus();opener=null;});
})();
