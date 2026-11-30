(() => {
"use strict";
const root=document.querySelector('[data-game="chain"]'); if(!root)return;
const cells=[...root.querySelectorAll('[data-cell]')], status=root.querySelector('.web-demo-status'), progress=root.querySelector('[data-progress]'), score=root.querySelector('[data-score]');
const boards=[["A","A","B","C","A","A","B","D","B","C","C","D","B","C","D","D"],["A","B","B","C","A","C","B","D","A","A","C","D","B","C","D","A"],["A","B","C","D","A","B","B","D","C","C","B","D","C","A","A","D"]], names=["Gold","Rose","Jade","Violet"], symbols=["☀","◆","✧","☾"];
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
function advance(){totalLit+=selected.length;longest=Math.max(longest,selected.length);round++;selected=[];hints=[];done=round===boards.length;render(done?'Wonderful! You solved every puzzle. Restart to play again.':'Great! Next puzzle is ready.'); if(done)root.querySelector('[data-reset]').focus();else cells[0].focus();}
root.querySelector('[data-reset]').addEventListener('click',()=>{round=0;selected=[];hints=[];done=false;totalLit=longest=hintUses=0;render('Select a lantern to begin your chain.');cells[0].focus();});
cells.forEach((cell,i)=>cell.addEventListener('click',()=>{if(done)return;hints=[];if(!selected.length){selected=[i];render('Choose a matching neighboring lantern.');return}const last=selected[selected.length-1];if(i===last){selected.pop();render('Removed the last lantern.');return}if(selected.includes(i)||!adjacent(last,i)||boards[round][last]!==boards[round][i]){render('Choose an unused neighboring lantern of the same color.');return}selected.push(i);render(selected.length>=3?'Chain ready! Light it or connect more lanterns.':selected.length+' linked. Keep going.');}));
root.querySelector('[data-undo]').addEventListener('click',()=>{if(selected.length){hints=[];selected.pop();render('Removed the last lantern.');}});
root.querySelector('[data-light]').addEventListener('click',()=>{if(selected.length>=3&&!done)advance();});
cells.forEach((cell,i)=>cell.addEventListener('keydown',event=>{const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[event.key];if(delta===undefined||done)return;event.preventDefault();const n=i+delta;if(n>=0&&n<16&&adjacent(i,n))cells[n].focus();}));
function findPath(board,prefix){if(prefix.length>=3)return prefix;const starts=prefix.length?[prefix]:board.map((_,i)=>[i]);for(const p of starts){const tail=p[p.length-1];for(let n=0;n<16;n++){if(p.includes(n)||!adjacent(tail,n)||board[tail]!==board[n])continue;const found=findPath(board,[...p,n]);if(found)return found;}}return null;}
hintButton.addEventListener('click',()=>{if(done)return;if(selected.length>=3){hints=[];render('Your chain is ready. Choose Light chain.');return;}const b=boards[round],path=findPath(b,selected);if(!path){hints=[];render('This chain cannot reach three. Undo the last lantern, then ask for another hint.');return;}const n=path[selected.length];hintUses++;hints=[n];render('Hint: choose '+names[b[n].charCodeAt(0)-65]+' at row '+(Math.floor(n/4)+1)+', column '+(n%4+1)+'.');});
render('Select a lantern to begin your chain.');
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
