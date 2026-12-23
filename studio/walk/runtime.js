const style=document.createElement('style');
style.textContent=sheet;document.head.append(style);
window.walkImages={};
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
window.startWalk=({id,j,names,points,arrow,base,t})=>{
 if(document.querySelector('.walk-tour'))return;
 const labels=[t('Overview','庭院总览'),...names[id].slice(1)];
 const dialog=document.createElement('dialog');
 dialog.className='walk-tour';dialog.setAttribute('aria-label',names[id][0]);
 dialog.innerHTML=`
 <div class="trail">
  <div class="trail-head"><button class="reverse">← ${t('Back','上一步')}</button>
    <span>${names[id][0]}</span>
    <button class="leave">${t('Close','退出')} ×</button></div>
  <div class="trail-view"><div class="trail-layer"><img alt=""><canvas aria-hidden="true"></canvas></div><div class="trail-links"></div>
   <span role="status"></span></div>
  <div class="trail-meta"><strong aria-live="polite"></strong><button class="depth"></button></div>
  <nav aria-label="${t('Viewpoints','选择机位')}"></nav>
 </div>`;
 const $=s=>dialog.querySelector(s),frame=$('.trail-view'),canvas=$('canvas'),image=$('img'),
  back=$('.reverse'),links=$('.trail-links'),toggle=$('.depth'),status=$('[role=status]');
 document.body.append(dialog);
 const html=document.documentElement,overflow=html.style.overflow;
 html.style.overflow='hidden';dialog.showModal();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let enabled=!reduced.matches,gl,draw,raf,token=0,current=-1,x=0,y=0,a=0,b=0,start;
 const history=j?[0]:[];
 const stops=labels.map((name,i)=>{
  const btn=document.createElement('button');
  btn.innerHTML='<small>0'+i+'</small>'+name;
  btn.onclick=()=>visit(i);$('nav').append(btn);return btn;
 });
 function dispose(){
  cancelAnimationFrame(raf);if(draw)draw.dispose();draw=null;
  canvas.hidden=true;
 }
 function tick(now){
  if(!draw||document.hidden)return;
  a+=(x-a)*.12;b+=(y-b)*.12;
  draw(a,b,1,(now-start)/1000);
  if(Math.abs(a-x)+Math.abs(b-y)>.001||now-start<700)raf=requestAnimationFrame(tick);
 }
 function animate(){
  if(!draw)return;
  cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);
 }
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
    start=performance.now();tick(start);
   }catch{enabled=false;toggle.disabled=true;dispose()}
  }
  toggle.setAttribute('aria-pressed',enabled);
  toggle.textContent=toggle.disabled?t('Still view','静态视图'):t('Depth','景深')+(enabled?' ●':' ○');
 }
 canvas.onwebglcontextlost=e=>{e.preventDefault();enabled=false;render()};
 toggle.onclick=()=>{enabled=!enabled;render()};
 const resize=new ResizeObserver(animate);resize.observe(frame);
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
  if(current>=0&&!reduced.matches){
   const layer=$('.trail-layer');
   layer.style.transformOrigin=pin?pin.style.left+' '+pin.style.top:'center';
   await layer.animate([{opacity:1},{transform:'scale(1.09)',opacity:.25}],{duration:200,easing:'ease-in'}).finished;
   if(request!==token)return;
   layer.animate([{opacity:.25},{opacity:1}],{duration:250});
  }
  if(reverse)history.pop();else if(current>=0)history.push(current);
  current=next;image.src=shot.src;image.alt=names[id][0]+' · '+labels[current];
  status.textContent='';$('strong').textContent=labels[current];back.disabled=!history.length;
  stops.forEach((el,i)=>el.setAttribute('aria-current',i===current?'step':'false'));
  links.replaceChildren();
  for(const [k,,,rotation] of current?routes[id][current-1][0]:points[id]){
   const button=arrow(id,k,rotation);
   button.onclick=()=>visit(k,false,button);links.append(button);
  }
  await image.decode().catch(()=>{});
  if(request===token){render();if(pin&&dialog.matches(':focus-within')===false)stops[current].focus()}
 }
 back.onclick=()=>visit(history.at(-1),true);
 $('.leave').onclick=()=>dialog.close();
 dialog.onkeydown=e=>{
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
   e.preventDefault();visit((Math.max(current,0)+(e.key==='ArrowRight'?1:4))%5);
  }
 };
 dialog.onclose=()=>{
  token++;resize.disconnect();dispose();canvas.onwebglcontextlost=null;
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  dialog.remove();html.style.overflow=overflow;document.dispatchEvent(new Event('walkend'));
 };
 visit(j);
};
