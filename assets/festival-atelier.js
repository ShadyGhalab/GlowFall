/* Progressive enhancement for the festival world. Native gameplay is not modified. */
(function(){
  'use strict';
  const scene=document.querySelector('[data-atelier-scene]');
  const choices=document.querySelector('[data-atelier-theme]');
  const status=document.querySelector('[data-atelier-theme-status]');
  if(scene&&choices&&status){
    choices.hidden=false;
    const update=()=>{
      const selected=choices.querySelector('input:checked');
      if(!selected)return;
      const theme=selected.value==='founder'?'founder':'night';
      scene.dataset.theme=theme;
      status.textContent=theme==='founder'?'Founder-inspired palette: warm gold and violet.':'Night-inspired palette: cool blue and moonlight.';
    };
    choices.addEventListener('change',update);
    update();
  }
  const picker=document.querySelector('[data-atelier-picker]');
  if(picker){
    const select=picker.querySelector('select');
    const link=picker.querySelector('[data-atelier-choice]');
    const roles={
      power:['tiny-spark','Tiny Spark — Spark Maker'],
      pressure:['moon-moth','Moon Moth — Moon Drift'],
      combo:['chain-sprite','Chain Sprite — Combo Keeper'],
      bonus:['firefly-drifter','Firefly Drifter — Bonus Finder'],
      wind:['sky-kite','Sky Kite — Wind Rider'],
      score:['golden-wisp','Golden Wisp — Golden Touch']
    };
    if(select&&link){
      const update=()=>{
        const result=Object.prototype.hasOwnProperty.call(roles,select.value)?roles[select.value]:roles.power;
        link.href='#'+result[0];
        link.textContent=result[1];
      };
      select.addEventListener('change',update);
      picker.hidden=false;
      update();
    }
  }
  const filter=document.querySelector('[data-atelier-filter]');
  const cards=[...document.querySelectorAll('[data-atelier-art]')];
  const count=document.querySelector('[data-atelier-count]');
  if(filter&&cards.length&&count){
    const buttons=[...filter.querySelectorAll('button[data-category]')];
    const apply=(category)=>{
      let visible=0;
      cards.forEach(card=>{
        const show=category==='all'||card.dataset.atelierArt===category;
        card.hidden=!show;
        if(show)visible++;
      });
      buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.category===category)));
      count.textContent=visible+' of '+cards.length+' artworks shown.';
    };
    buttons.forEach(button=>button.addEventListener('click',()=>apply(button.dataset.category)));
    filter.hidden=false;
    apply('all');
  }
})();
