// One coordinate system for the hero and the tour. Positions are percentages
// in the original uncropped 16:9 frame, never in the page viewport.
(()=>{
 const cn=document.documentElement.lang==='zh-CN',t=(a,b)=>cn?b:a;
 const root=document.querySelector('.hero'),gallery=document.querySelector('.wk-frame');
 if(!root&&!gallery)return;
 const names={
  'red-hill':['Red Hill',...t(['Pool edge','Fire bowl','Inside the pavilion','By the gum'],['池畔','火塘旁','凉亭内','桉树下'])],
  mosman:['Mosman',...t(['Steel terrace','Stone steps','Harbour view','Upper landing'],['耐候钢花台','石阶中段','海港观景点','坡顶平台'])],
  bondi:['Bondi',...t(['Pool curve','Under the pergola','Far bank','Coastal grasses'],['弧形池岸','廊架下','泳池对岸','滨海草丛'])]
 };
 const points={
  'red-hill':[[1,48,79,-24],[2,64,68,0],[3,84,55,32],[4,45,57,-30]],
  mosman:[[1,29,74,-35],[2,49,69,0],[3,81,51,35],[4,46,46,-8]],
  bondi:[[1,44,78,12],[2,39,46,-33],[3,58,48,0],[4,81,74,40]]
 };
 const arrow=(id,j,rot)=>{
  const b=document.createElement('button');
  b.type='button';b.className='walk-pin';b.dataset.stop=j;
  b.setAttribute('aria-label',t('Go to ','前往')+names[id][j]);
  b.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20"/><path d="M13 28 24 18 35 28" transform="rotate('+rot+' 24 24)"/></svg><span>'+names[id][j]+'</span>';
  return b;
 };
 const base=cn?'../assets/':'assets/';
 let loader,active;
 function open(id,j,btn,initialDir=0){
  if(id!=='red-hill')return;
  if(!loader)loader=new Promise((resolve,reject)=>{
   const js=document.createElement('script');
   js.onload=resolve;js.onerror=reject;js.src=base+'walk-runtime.js?v=12';document.head.append(js);
  });
  btn.setAttribute('aria-busy','true');
  loader.then(()=>window.startWalk({id,j,names,points,arrow,base,t,cn,initialDir})).catch(()=>{
   loader=null;btn.title=t('Tour unavailable. Please retry.','漫游加载失败，请重试。');
   btn.textContent=btn.title;
  }).finally(()=>btn.removeAttribute('aria-busy'));
 }
 const launch=document.createElement('button');
 launch.className='walk-launch';launch.type='button';
 launch.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m16 7-2.4 6.6L7 17l3-7Z"/></svg>'+t('Walk the garden','进入庭院漫游');
 const original=launch.innerHTML;
 function availability(){
  launch.disabled=active!=='red-hill';
  launch.innerHTML=launch.disabled?t('Tour · Coming soon','庭院漫游 · 暂未开放'):original;
 }
 launch.onclick=()=>open(active,0,launch);
 if(root){
  const quick=document.createElement('div');
  quick.className='hero-directions';quick.setAttribute('role','group');
  quick.setAttribute('aria-label',t('Look around','切换朝向'));
  for(const d of [3,0,2,1]){
   const btn=document.createElement('button');
   btn.title=t(['Front','Right','Rear','Left'],['前方','右侧','后方','左侧'])[d];
   btn.setAttribute('aria-label',btn.title);
   btn.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path transform="rotate('+90*d+' 12 12)" d="M12 21V3M4 11L12 3L20 11" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
   btn.onclick=()=>open(active,0,btn,d);quick.append(btn);
  }
  root.append(quick);
  const img=root.querySelector('img'),pins=document.createElement('div');
  pins.className='walk-spots';root.append(pins);root.querySelector('.primary').after(launch);
  function place(){
   if(launch.disabled)return;
   const w=img.clientWidth,h=img.clientHeight;
   if(!w||!h)return;
   const W=Math.max(w,h*1672/941),H=Math.max(h,w*941/1672);
   pins.style.width=w+'px';pins.style.height=h+'px';pins.style.top=img.offsetTop+'px';
   const tx=(w-W)*.5,ty=(h-H)*.5;
   for(const [j,x,y] of points[active]){
    const b=pins.querySelector('[data-stop="'+j+'"]');
    const X=W*x/100+tx,Y=H*y/100+ty;
    b.style.left=X+'px';b.style.top=Y+'px';
    b.hidden=X<24||X>w-24||Y<25||Y>h-25;
   }
  }
  function show(){
   active=img.getAttribute('src').split('/').pop().split('.')[0];
   root.dataset.garden=active; pins.replaceChildren();
   availability();quick.hidden=launch.disabled;
   if(launch.disabled)return;
   for(const [j,,,r] of points[active]){
    const b=arrow(active,j,r);
    b.onclick=()=>open(active,j,b);pins.append(b);
   }
   place();
  }
  show();
  new MutationObserver(show).observe(img,{attributes:true,attributeFilter:['src']});
  new ResizeObserver(place).observe(img);
 }else{
  const slug=new URLSearchParams(location.search).get('project');
  active=Object.hasOwn(names,slug)?slug:'red-hill';
  availability();gallery.before(launch);
 }
})();
