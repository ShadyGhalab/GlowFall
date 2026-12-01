/* Static practice cards stay discoverable without JavaScript. */
(function(){
'use strict';
function matchesBoard(board,query,group,target){
 const term=String(query||'').trim().toLowerCase();
 const byGroup=group==='all'||group===board.group;
 const byTarget=target==='all'||(target==='short'&&board.target<=4)||(target==='medium'&&board.target>=5&&board.target<=7)||(target==='long'&&board.target>=8);
 const hay=(board.title+' '+board.group+' '+board.target+' links '+board.description).toLowerCase();
 return byGroup&&byTarget&&(!term||term.split(/\s+/).every(word=>hay.includes(word)));
}
if(typeof module!=='undefined'&&module.exports){module.exports={matchesBoard};return;}
const panel=document.querySelector('[data-practice-finder]');if(!panel)return;
const cards=[];
for(const [id,group] of [['practice-library','festival'],['expert-library','expert']]){
 const section=document.getElementById(id);if(!section)continue;
 for(const el of section.querySelectorAll('.festival-practice-card')){
  const number=el.querySelector('.practice-number'),heading=el.querySelector('h3'),description=el.querySelector('p');
  if(!number||!heading||!description)continue;
  const target=Number(number.dataset.target);if(!Number.isInteger(target))continue;
  cards.push({el,group,target,title:heading.textContent,description:description.textContent});
 }
}
if(!cards.length)return;
const query=panel.querySelector('[data-search]'),group=panel.querySelector('[data-group]'),target=panel.querySelector('[data-target]'),count=panel.querySelector('[data-count]'),reset=panel.querySelector('[data-reset-filter]');
function update(){
 let total=0;const counts={festival:0,expert:0};
 for(const card of cards){const visible=matchesBoard(card,query.value,group.value,target.value);card.el.hidden=!visible;if(visible){total++;counts[card.group]++;}}
 count.textContent='Showing '+total+' of '+cards.length+' practice boards · '+counts.festival+' Festival, '+counts.expert+' Expert.';
 for(const name of ['festival','expert']){const empty=document.querySelector('[data-empty="'+name+'"]');if(empty)empty.hidden=counts[name]!==0;}
}
query.addEventListener('input',update);group.addEventListener('change',update);target.addEventListener('change',update);
reset.addEventListener('click',()=>{query.value='';group.value='all';target.value='all';update();query.focus();});
update();panel.hidden=false;
})();
