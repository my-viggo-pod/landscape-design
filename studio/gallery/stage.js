const $=selector=>scope.querySelector(selector);
const lang=document.documentElement.lang==='zh-CN';
const choices=Array.from(scope.querySelectorAll('.wk-choice'));
const plate=plates[id],source=frame.querySelector('img'),panel=$('.wk-tools');
const media=matchMedia('(prefers-reduced-motion: reduce)');
const toggle=$('.wk-motion'),home=$('.wk-reset'),gain=$('.wk-gain'),tip=$('.wk-help');
const label=$('.wk-material span'),swatch=$('.wk-material i');
const dialog=$('dialog'),expand=frame.querySelector('.wk-open');
const close=dialog.querySelector('button');
const fallback=()=>{if(dialog.open)dialog.close();else dialog.removeAttribute('open');expand.focus()};
expand.onclick=()=>{if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','');close.focus()};
close.onclick=fallback;
dialog.addEventListener('click',e=>{if(e.target===dialog)fallback()});
dialog.addEventListener('close',()=>expand.focus());
const coords=pins.map(p=>[parseFloat(p.style.left)/100,parseFloat(p.style.top)/100]);
let selected=0;
function select(j){
 selected=j;
 const pin=pins[j];
 pins.forEach((p,k)=>{for(const el of [p,choices[k]])el.setAttribute('aria-pressed',String(k===j))});
 $('.wk-note h2').textContent=pin.getAttribute('aria-label');
 $('.wk-note p').textContent=pin.dataset.caption;
 label.textContent=pin.dataset.surface;
 swatch.style.backgroundColor=pin.dataset.swatch;
 const search='?project='+id+'&detail='+(j+1);
 document.querySelector('.site a[hreflang]').search=search;
 if(location.search!==search)try{history.replaceState(null,'',search)}catch{}
 if(id==='red-hill')$('.wk-actions a').href='showroom.html?project=red-hill&view='+['pavilion','hearth','poolside'][j];
}
pins.forEach((pin,j)=>{pin.onclick=choices[j].onclick=()=>select(j)});
const requested=Number(params.get('detail'));
select(Number.isInteger(requested)&&requested>0&&requested<=3?requested-1:0);
for(const [j,choice] of choices.entries()){
 const crop=choice.querySelector('.wk-crop');
 crop.style.backgroundImage='url("'+source.src+'")';
 // Match a fixed crop centre despite the background-position percentage rule.
 crop.style.backgroundPosition=coords[j].map(v=>Math.max(0,Math.min(100,(6.5*v-.5)/5.5*100))+'%').join(' ');
}
const canvas=frame.querySelector('canvas');
let enabled=!media.matches,ready=false,failed=false,visible=true,renderer=null;
let x=0,y=0,tx=0,ty=0,drag=null,raf=0,last=-100,stamp=0;
const cap=v=>Math.max(-1,Math.min(1,v));
function flat(){
 canvas.hidden=true;
 pins.forEach((p,k)=>{p.style.left=coords[k][0]*100+'%';p.style.top=coords[k][1]*100+'%'});
}
function fail(){
 failed=true;enabled=false;flat();toggle.disabled=true;
 toggle.textContent=lang?'静态':'Still';
 tip.textContent=lang?'静态画廊 · 选择标记查看细节':'Still gallery · Select a marker to explore';
 for(const el of [home,gain])el.disabled=true;
}
function ui(){
 toggle.setAttribute('aria-pressed',String(enabled));
 toggle.textContent=enabled?(lang?'动效开':'Motion on'):(lang?'动效关':'Motion off');
 home.disabled=gain.disabled=!enabled;
 tip.textContent=enabled?(lang?'移动指针或左右拖动 · 选择标记查看细节':'Move or drag sideways · Select a detail'):(lang?'静态画廊 · 选择标记查看细节':'Still gallery · Select a marker to explore');
 frame.style.touchAction=enabled?'pan-y pinch-zoom':'auto';
 frame.tabIndex=enabled?0:-1;
}
function schedule(){
 if(!raf&&ready&&enabled&&visible&&!document.hidden&&!dialog.open)raf=requestAnimationFrame(tick);
}
function tick(now){
 raf=0;
 if(!ready||!enabled||!visible||document.hidden||dialog.open||document.querySelector(".walk-tour[open]"))return;
 if(now-last>=32){
  const delta=Math.min(60,now-last);last=now;stamp+=delta*.001;
  const f=1-Math.exp(-delta/88);
  x+=(tx-x)*f;y+=(ty-y)*f;
  renderer(x,y,Number(gain.value)/100,stamp);
  if(canvas.hidden)canvas.hidden=false;
 }
 schedule();
}
function centre(){tx=ty=x=y=0;drag=null;schedule()}
function switchMode(on){
 if(failed)return;
 enabled=on;centre();ui();
 if(!enabled){flat();return}
 if(!ready)start();else schedule();
}
toggle.onclick=()=>switchMode(!enabled);
home.onclick=centre;
// Touch browsers can suppress click after a flick. Re-centring is idempotent.
home.onpointerup=e=>{
 if(e.pointerType==='touch'&&home.contains(document.elementFromPoint(e.clientX,e.clientY)))centre();
};
frame.onkeydown=e=>{
 if(!enabled||e.target!==frame)return;
 if(['Home','Escape'].includes(e.key)){centre();e.preventDefault();return}
 const d={ArrowLeft:[-.4,0],ArrowRight:[.4,0],ArrowUp:[0,-.4],ArrowDown:[0,.4]}[e.key];
 if(d){e.preventDefault();tx=cap(tx+d[0]);ty=cap(ty+d[1])}
};
frame.onpointerdown=e=>{
 if(!enabled||!e.isPrimary||e.target.closest('button'))return;
 if(e.pointerType!=='mouse'){
  drag=[e.pointerId,e.clientX,e.clientY,tx,ty];frame.setPointerCapture(e.pointerId);
 }
};
frame.onpointermove=e=>{
 if(!enabled||!e.isPrimary)return;
 const r=frame.getBoundingClientRect();
 if(e.pointerType==='mouse'){
  tx=cap(2*(e.clientX-r.left)/r.width-1);ty=cap(2*(e.clientY-r.top)/r.height-1);
 }else if(drag&&e.pointerId===drag[0]){
  tx=cap(drag[3]+(e.clientX-drag[1])*3/r.width);
  ty=cap(drag[4]+(e.clientY-drag[2])*2/r.height);
 }
};
frame.onpointerleave=e=>{if(e.pointerType==='mouse'){tx=ty=0}};
frame.onlostpointercapture=()=>drag=null;
frame.onpointercancel=centre;
media.addEventListener('change',()=>switchMode(!media.matches));
document.addEventListener('visibilitychange',schedule);
dialog.addEventListener('close',schedule);
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule()}).observe(frame);
canvas.addEventListener('webglcontextlost',()=>{ready=false;fail()});
let loading=false;
async function start(){
 if(loading||failed)return;
 loading=true;
 try{
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false});
  if(!gl)throw Error('WebGL2');
  // file:// images are opaque origins. The local pack supplies only the active
  // photograph as a data URL, so no server or browser security flags are needed.
  let picture=source;
  if(location.protocol==='file:'){
   const pack=document.createElement('script');
   pack.src=source.src.replace(/\.webp$/,'.texture.js');
   await new Promise((ok,bad)=>{pack.onload=ok;pack.onerror=bad;document.head.append(pack)});
   picture=new Image();picture.src=window.gardenTexture;delete window.gardenTexture;pack.remove();
  }
  await picture.decode();
  renderer=makeRenderer(gl,picture,surfaces(plate),{plate,canvas,frame,pins,coords,selection:()=>selected});
  ready=true;schedule();
 }catch{fail()}
}
panel.hidden=false;ui();if(enabled)start();
document.addEventListener('walkend',schedule);
