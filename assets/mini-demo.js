(() => {
"use strict";
const root=document.querySelector('[data-game="chain"]'); if(!root)return;
const cells=[...root.querySelectorAll('[data-cell]')], status=root.querySelector('.web-demo-status'), progress=root.querySelector('[data-progress]'), score=root.querySelector('[data-score]');
const boards=[["A","A","B","C","A","A","B","D","B","C","C","D","B","C","D","D"],["A","B","B","C","A","C","B","D","A","A","C","D","B","C","D","A"],["A","B","C","D","A","B","B","D","C","C","B","D","C","A","A","D"]], names=["Gold","Rose","Jade","Violet"], symbols=["☀","◆","✧","☾"];
function adjacent(a,b){return Math.abs(Math.floor(a/4)-Math.floor(b/4))+Math.abs(a%4-b%4)===1}
let round=0, selected=[], done=false;
function render(message){
  const b=boards[Math.min(round,boards.length-1)];
  cells.forEach((cell,i)=>{const k=b[i],n=k.charCodeAt(0)-65;cell.dataset.kind=k;cell.querySelector('span').textContent=symbols[n];cell.setAttribute('aria-label',names[n]+', row '+(Math.floor(i/4)+1)+', column '+(i%4+1));cell.setAttribute('aria-pressed',String(selected.includes(i)));cell.disabled=done;});
  progress.textContent=done?'All puzzles complete':'Puzzle '+(round+1)+' / '+boards.length;
  score.textContent=round+' / '+boards.length+' solved'; status.textContent=message;
  root.querySelector('[data-light]').disabled=done||selected.length<3;root.querySelector('[data-undo]').disabled=done||selected.length===0;
}
function advance(){round++;selected=[];done=round===boards.length;render(done?'Wonderful! You solved every puzzle. Restart to play again.':'Great! Next puzzle is ready.'); if(done)root.querySelector('[data-reset]').focus();}
root.querySelector('[data-reset]').addEventListener('click',()=>{round=0;selected=[];done=false;render('Select a lantern to begin your chain.');cells[0].focus();});
cells.forEach((cell,i)=>cell.addEventListener('click',()=>{if(done)return;if(!selected.length){selected=[i];render('Choose a matching neighboring lantern.');return}const last=selected[selected.length-1];if(i===last){selected.pop();render('Removed the last lantern.');return}if(selected.includes(i)||!adjacent(last,i)||boards[round][last]!==boards[round][i]){render('Choose an unused neighboring lantern of the same color.');return}selected.push(i);render(selected.length>=3?'Chain ready! Light it or connect more lanterns.':selected.length+' linked. Keep going.');}));
root.querySelector('[data-undo]').addEventListener('click',()=>{if(selected.length){selected.pop();render('Removed the last lantern.');}});
root.querySelector('[data-light]').addEventListener('click',()=>{if(selected.length>=3&&!done)advance();});
render('Select a lantern to begin your chain.');
})();