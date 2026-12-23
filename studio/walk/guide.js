// Schematic plans. Bearings are clockwise from the top of each drawing.
const plans={
 'red-hill':{
  stops:[[58,214,36],[115,160,54],[162,66,278],[254,108,238],[73,53,126]],
  order:[0,1,3,2,4],
  trees:[[28,27,43],[51,75,31],[91,18,27],[138,15,19],[45,131,40],[214,238,31],[297,206,40]],
  line:`<path d="M103 219V95H226V39H99 M286 25H212V186H286Z M214 65H286 M214 149H286 M241 25V65"/>
    <path fill="#406d68" d="M140 118H211V247H140Z"/><path d="M146 124H205V246H146Z M111 48V90H201V48Z"/>
    <circle cx="156" cy="69" r="10"/><path d="M115 113H131V231H115ZM227 177H273V157H227Z"/>`
 },
 mosman:{
  stops:[[166,213,-14],[76,162,55],[144,121,18],[241,94,58],[166,42,189]],
  order:[0,1,2,4,3],
  trees:[[28,92,37],[101,41,34],[222,157,37],[75,219,37],[224,20,31],[238,217,25]],
  line:`<path fill="#406d68" d="M246 0Q225 64 266 108T270 250H320V0Z"/>
   <path d="M232 0Q211 64 252 108T255 250 M215 0Q194 56 235 110T242 250"/>
   <path d="M147 250V193L121 135V98L148 51V0H190V60L165 105V130L190 187V250Z"/>
   <path d="M119 179H25V117H80V68H10 M210 250V184L182 133V108L218 85"/>
   ${Array.from({length:6},(_,i)=>`<path d="M${121+i*4} ${98-i*7}l43 6 M${121+i*4} ${135+i*9}l44 -6"/>`).join('')}`
 },
 bondi:{
  stops:[[105,212,26],[155,162,-38],[64,100,93],[163,49,225],[255,151,70]],
  order:[0,1,2,3,4],
  trees:[[14,219,47],[94,29,31],[190,26,31],[234,68,27],[236,221,41],[206,189,18]],
  line:`<path d="M0 65H91V174H0 M24 65V174 M0 123H24 M0 88H24 M40 65V174 M77 65V174"/>
   <path fill="#406d68" d="M120 100C152 51 247 89 221 130S97 162 120 100Z"/>
   <path d="M106 93C145 34 272 80 234 138S74 170 106 93Z M266 0Q289 45 268 115T287 250"/>
   <path fill="#406d68" d="M282 0Q305 45 284 115T303 250H320V0Z"/>`
 }
};
function guideFor(id,t,labels,visit,dialog){
 const {stops,trees,line,order}=plans[id];
 const notes={
  'red-hill':t([
   'Follow the left edge of the pool towards the lights.',
   'Look across the reflections to the timber pavilion.',
   'Turn towards the lit trunk behind the seating.',
   'Step out towards the fire at the far end of the terrace.',
   'Look back along the pool. Return to the entrance to see the whole garden.'
  ],['沿水池左岸，向灯光走近。','越过水面倒影，望向对岸的木亭。','转向座椅后方被灯光照亮的树干。','走出木亭，朝露台尽头的火塘走去。','沿池面回望，回到入口可以再看一次庭院全貌。']),
  mosman:t([
   'Start beside the rust-coloured steel on the left.',
   'Follow the stone treads beside the grasses.',
   'Climb the last steps to the upper landing.',
   'Look through the branches to the bridge, then return to the foot of the steps.',
   'Turn left towards the water beneath the gum.'
  ],['从左侧锈红色的耐候钢花台出发。','沿观赏草旁的石阶向上走。','再上几级台阶，走到坡顶平台。','透过枝叶看海港大桥，再回到坡脚入口。','向左转，从桉树下望向海面。']),
  bondi:t([
   'Take the curved path beside the pool.',
   'Turn left towards the shade of the pergola.',
   'Follow the pool edge towards the gum on the far bank.',
   'Continue past the water to the coastal grasses.',
   'Look out to sea, then return to the courtyard entrance.'
  ],['沿泳池边的弧形步道出发。','向左转，走入廊架下的阴影。','沿池岸走向对面的桉树。','经过水边，走向海岸旁的草丛。','望向海面，再回到庭院入口。'])
 }[id];
 const seen=new Set(),panel=dialog.querySelector('.guide'),mapButton=dialog.querySelector('.map-switch');
 panel.innerHTML=`<div class="guide-top"><span>${t('Garden plan','路线示意')}</span><small></small></div>
  <div class="site-plan">
   <svg aria-hidden="true" viewBox="0 0 320 250">
    <g opacity=".75" stroke="#80988b" fill="none" stroke-width="1">${line}</g>
    <g fill="#254036" stroke="#53705d">${trees.map(([x,y,r])=>`<g transform="translate(${x} ${y})"><circle r="${r}"/><circle r="${r*.73}" fill="none"/><path d="M-4 0H4M0-4V4"/></g>`).join('')}</g>
    <polyline fill="none" stroke="#efe2be" stroke-width="1.6" stroke-dasharray="4 5" points="${order.map(k=>stops[k].slice(0,2).join(',')).join(' ')}"/>
    <path class="bearing" d="M0 0L-35 -48A60 60 0 0 1 35 -48Z" fill="#f1c58a" opacity=".55"/>
   </svg></div>
  <div class="plan-key">${t('Field of view · indicative only','扇形表示朝向 · 非实测比例')}</div>
  <p class="guide-note"></p><button class="onward"></button>`;
 const map=panel.querySelector('.site-plan'),go=panel.querySelector('.onward');
 const nodes=stops.map(([x,y],i)=>{
  const node=document.createElement('button');
  node.style.left=x/3.2+'%';node.style.top=y/2.5+'%';
  node.innerHTML='<span>0'+i+'</span>';node.title=labels[i];
  node.setAttribute('aria-label',labels[i]);node.onclick=()=>visit(i);map.append(node);
  return node;
 });
 function show(open){
  panel.hidden=!open;mapButton.setAttribute('aria-expanded',open);
  dialog.classList.toggle('has-plan',open);
 }
 const compact=matchMedia('(max-width:1099px), (max-height:600px)');
 show(!compact.matches);
 mapButton.onclick=()=>show(panel.hidden);
 return (current,edges)=>{
  seen.add(current);
  panel.querySelector('.guide-note').textContent=notes[current];
  panel.querySelector('small').textContent=[1,2,3,4].filter(k=>seen.has(k)).length+' / 4 '+t('visited','已到访');
  nodes.forEach((node,i)=>{
   node.setAttribute('aria-current',current===i?'location':'false');
   node.classList.toggle('visited',seen.has(i));
  });
  const [x,y,r]=stops[current];
  map.querySelector('.bearing').setAttribute('transform',`translate(${x} ${y}) rotate(${r})`);
  const next=order[order.indexOf(current)+1]??0;
  const dest=next===0?0:edges.find(([k])=>k===next)?.[0]??edges[0][0];
  go.innerHTML='<small>'+ (dest?t('Next stop','下一站'):t('Return','返回'))+'</small>'+labels[dest]+' →';
  go.onclick=()=>visit(dest,false,dialog.querySelector('.trail-links [data-stop="'+dest+'"]'));
 };
}
