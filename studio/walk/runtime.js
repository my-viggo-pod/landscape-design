const style=document.createElement('style');
style.textContent=sheet;document.head.append(style);
window.walkImages={};
// offline packs start
const pending=new Map();
function photo(base,key){
 if(!pending.has(key))pending.set(key,new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src=base+'walk/'+key+'.js';
  script.onload=()=>{script.remove();resolve(window.walkImages[key])};
  script.onerror=()=>{script.remove();pending.delete(key);reject(Error(key))};
  document.head.append(script);
 }));
 return pending.get(key);
}
// offline packs end
window.startWalk=({id,j,names,points,arrow,base,t})=>{
 if(document.querySelector('.walk-tour'))return;
 const labels=[t('Overview','庭院总览'),...names[id].slice(1)];
 const dialog=document.createElement('dialog');
 dialog.className='walk-tour';dialog.setAttribute('aria-label',names[id][0]);
 dialog.innerHTML=`
 <div class="trail">
  <div class="trail-head"><button class="reverse">← ${t('Back','上一步')}</button>
    <span>${names[id][0]}</span>
    <div class="walk-actions"><button class="weather" hidden></button><button class="leave">${t('Close','退出')} ×</button></div></div>
  <div class="trail-view"><div class="trail-layer"><img alt=""><canvas aria-hidden="true"></canvas></div><div class="trail-links"></div>
   <span role="status"></span></div>
  <div class="trail-meta"><strong aria-live="polite"></strong><button class="map-switch" aria-controls="walk-plan"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22"/></svg>${t('Map','路线图')}</button><button class="depth"></button></div>
  <aside class="guide" id="walk-plan" hidden></aside>
  <nav aria-label="${t('Viewpoints','选择机位')}"></nav>
 </div>`;
 const $=s=>dialog.querySelector(s),frame=$('.trail-view'),canvas=$('canvas'),image=$('img'),
  back=$('.reverse'),links=$('.trail-links'),toggle=$('.depth'),status=$('[role=status]');
 document.body.append(dialog);
 const html=document.documentElement,overflow=html.style.overflow;
 html.style.overflow='hidden';dialog.showModal();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let enabled=!reduced.matches,gl,draw,raf,token=0,current=-1,x=0,y=0,a=0,b=0;
 const weather=$('.weather');
 let running=!reduced.matches,elapsed=0,last=0,visible=true;
 const history=j?[0]:[];
 const updateGuide=guideFor(id,t,labels,visit,dialog);
 const order=plans[id].order;
 let outgoing;
 function fade(pin,reverse){
  if(current<0||reduced.matches)return;
  // Capture the active projection before reusing the GPU surface. Falling
  // back to the source photo here would snap the view back to its centre.
  let old;
  if(draw){
   old=document.createElement('canvas');
   old.width=canvas.width;old.height=canvas.height;
   draw(a,b,1,elapsed);
   old.getContext('2d').drawImage(canvas,0,0);
  }else{old=image.cloneNode();old.alt=''}
  old.className='departing';old.setAttribute('aria-hidden','true');
  old.style.transformOrigin=pin?pin.style.left+' '+pin.style.top:'center';
  $('.trail-layer').append(old);
  outgoing=old;
  const scale=1;
  const effect=old.animate([{opacity:1,transform:'scale('+scale+')'},
   {opacity:0,transform:'scale('+(reverse ? .96 : scale*1.14)+')'}],
   {duration:460,easing:'cubic-bezier(.22,.65,.28,1)',fill:'both'});
  effect.onfinish=()=>old.remove();
 }
 const stops=labels.map((name,i)=>{
  const btn=document.createElement('button');
  btn.innerHTML='<small>0'+i+'</small>'+name;
  btn.onclick=()=>visit(i);$('nav').append(btn);return btn;
 });
 function dispose(){
  cancelAnimationFrame(raf);raf=0;if(draw)draw.dispose();draw=null;
  canvas.hidden=true;
 }
 function tick(now){
  raf=0;
  if(!draw||document.hidden||!visible)return;
  const delta=Math.min(90,Math.max(0,now-last));
  const moving=Math.abs(a-x)+Math.abs(b-y)>.001;
  if(!last||delta>=32||moving){
   const damping=1-Math.exp(-delta/115);
   a+=(x-a)*damping;b+=(y-b)*damping;
   if(running)elapsed+=delta*.001;
   last=now;
   draw(a,b,1,elapsed);
  }
  if(running||moving)animate();
 }
 function animate(){
  if(draw&&!raf&&visible&&!document.hidden)raf=requestAnimationFrame(tick);
 }
 function syncWeather(){
  weather.hidden=!draw;
  weather.setAttribute('aria-pressed',running);
  weather.textContent=running?t('Ⅱ Pause','Ⅱ 暂停'):t('▷ Play','▷ 播放');
  weather.title=t('Water, foliage and fire','水面、草木与火光');
 }
 weather.onclick=()=>{running=!running;syncWeather();animate()};
 function visibility(){
  if(document.hidden||!visible){cancelAnimationFrame(raf);raf=0}
  else{last=0;animate()}
 }
 const observer=new IntersectionObserver(entries=>{
  visible=entries[0].isIntersecting;visibility();
 });
 observer.observe(frame);
 document.addEventListener('visibilitychange',visibility);
 function preference(){
  if(reduced.matches){running=false;enabled=false;if(current>=0)render()}
 }
 reduced.addEventListener('change',preference);
 function render(){
  dispose();
  const plate=plates[current?id+'-'+current:id],pins=[...links.children];
  const coords=(plate.links||points[id]).map(([,x,y])=>[x/100,y/100]);
  pins.forEach((p,k)=>{p.style.left=coords[k][0]*100+'%';p.style.top=coords[k][1]*100+'%'});
  x=y=a=b=0;
  if(enabled){
   try{
    gl??=canvas.getContext('webgl2',{alpha:false,antialias:false});
    if(!gl||gl.isContextLost())throw Error('WebGL');
    canvas.hidden=false;
    draw=makeRenderer(gl,image,surfaces(plate),{plate,frame,canvas,pins,coords,selection:()=>0});
    last=0;tick(performance.now());
   }catch{enabled=false;toggle.disabled=true;dispose()}
  }
  syncWeather();
  toggle.setAttribute('aria-pressed',enabled);
  toggle.textContent=toggle.disabled?t('Still view','静态视图'):t('Depth','景深')+(enabled?' ●':' ○');
 }
 canvas.onwebglcontextlost=e=>{e.preventDefault();enabled=false;render()};
 toggle.onclick=()=>{if(current>=0){enabled=!enabled;render()}};
 const resize=new ResizeObserver(()=>{last=0;animate()});resize.observe(frame);
 frame.onpointermove=e=>{
  const r=frame.getBoundingClientRect();
  x=2*(e.clientX-r.left)/r.width-1;y=2*(e.clientY-r.top)/r.height-1;animate();
 };
 frame.onpointerleave=()=>{x=y=0;animate()};
 async function visit(next,reverse=false,pin=null){
  const request=++token;
  status.textContent='';back.disabled=!history.length;
  if(next===current){if(image.complete&&!draw&&enabled)render();return;}
  status.textContent=t('Opening ','正在前往')+labels[next]+'…';
  const shot=new Image();
  try{
   shot.src=await photo(base,id+'-'+next);await shot.decode();
  }catch{
   if(request===token)status.textContent=t('View unavailable. Select a stop to retry.','加载失败，请重选机位。');
   return;
  }
  if(request!==token)return;
  outgoing?.remove();
  fade(pin,reverse);
  dispose();
  if(reverse)history.pop();else if(current>=0)history.push(current);
  current=next;image.src=shot.src;image.alt=names[id][0]+' · '+labels[current];
  status.textContent='';$('strong').textContent=labels[current];back.disabled=!history.length;
  stops.forEach((el,i)=>el.setAttribute('aria-current',i===current?'step':'false'));
  links.replaceChildren();
  const edges=current?routes[id][current-1][0]:points[id];
  for(const [k,,,rotation] of edges){
   const button=arrow(id,k,rotation);
   button.onclick=()=>visit(k,false,button);links.append(button);
  }
  updateGuide(current,edges);
  if(!reduced.matches)links.animate([{opacity:0},{opacity:1}],{duration:380});
  await image.decode().catch(()=>{});
  if(request===token){render();if(pin&&dialog.matches(':focus-within')===false)stops[current].focus()}
 }
 back.onclick=()=>visit(history.at(-1),true);
 $('.leave').onclick=()=>dialog.close();
 dialog.onkeydown=e=>{
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
   e.preventDefault();visit(order[(order.indexOf(Math.max(current,0))+(e.key==='ArrowRight'?1:4))%5]);
  }
 };
 dialog.onclose=()=>{
  reduced.removeEventListener('change',preference);
  document.removeEventListener('visibilitychange',visibility);
  observer.disconnect();
  token++;resize.disconnect();dispose();canvas.onwebglcontextlost=null;
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  dialog.remove();html.style.overflow=overflow;document.dispatchEvent(new Event('walkend'));
 };
 visit(j);
};
