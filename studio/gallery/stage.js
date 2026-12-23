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
 if(!ready||!enabled||!visible||document.hidden||dialog.open)return;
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
  renderer=makeRenderer(gl,picture,surfaces(plate));
  ready=true;schedule();
 }catch{fail()}
}
panel.hidden=false;ui();if(enabled)start();

function makeRenderer(gl,picture,map){
 const program=gl.createProgram();
 function compile(type,code){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,code);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 compile(gl.VERTEX_SHADER,`#version 300 es
 out vec2 uv;
 void main(){
   vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
   gl_Position=vec4(p*2.-1.,0.,1.);
   uv=vec2(p.x,1.-p.y);
 }`);
 compile(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec2 uv;
 uniform sampler2D photo,field;
 uniform vec2 shift,flame;
 uniform float clock,strength,focus;
 out vec4 frag;
 void main(){
   vec2 p=(uv-.5)*.946+.5;
   // Two inverse projection iterations avoid hard seams at the plane boundaries.
   vec2 s=p;
   for(int j=0;j<2;j++){
     float z=texture(field,s).r;
     s=p+shift*(.24+.76*z);
   }
   vec3 mask=texture(field,s).rgb;
   float water=smoothstep(.64,.96,mask.g);
   float reeds=smoothstep(.62,.98,mask.b);
   float wave=sin(s.y*360.+clock*1.3+2.*sin(s.x*34.+clock));
   s.y+=strength*water*wave*.00085;
   s.x+=strength*reeds*.00155*sin(clock*1.4+s.x*19.+s.y*5.);
   // Keep the selected depth sharp. Bias the mip level only for distant planes.
   float defocus=strength*smoothstep(.22,.72,abs(mask.r-focus));
   vec3 rgb=texture(photo,s,defocus*1.25).rgb;
   rgb+=water*strength*.016*wave*vec3(.64,.84,1.);
   vec2 d=(s-flame)*vec2(42.,25.);
   float glow=exp(-dot(d,d)*1.55);
   rgb+=glow*strength*(.13+.085*sin(clock*5.2)+.035*sin(clock*12.1))*vec3(1.,.44,.08);
   frag=vec4(rgb,1.);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Link');
 gl.useProgram(program);
 const u=name=>gl.getUniformLocation(program,name);
 [picture,map].forEach((data,n)=>{
  gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,n?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,data);
  if(!n)gl.generateMipmap(gl.TEXTURE_2D);
  gl.uniform1i(u(n?'field':'photo'),n);
 });
 const light=plate.flame||[-560,-315];
 gl.uniform2f(u('flame'),light[0]/560,light[1]/315);
 const depths=coords.map(([a,b])=>.24+.76*map.data[(Math.floor(b*315)*560+Math.floor(a*560))*4]/255);
 const focus=u('focus'),shift=u('shift'),power=u('strength'),clock=u('clock');
 let w,h;
 function resize(){
  const ratio=Math.min(devicePixelRatio||1,2,1440/Math.max(1,frame.clientWidth));
  w=Math.max(1,Math.round(frame.clientWidth*ratio));h=Math.max(1,Math.round(frame.clientHeight*ratio));
  canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);
 }
 resize();new ResizeObserver(resize).observe(frame);
 return (a,b,g,t)=>{
  const dx=.018*a*g,dy=.014*b*g;
  gl.uniform1f(focus,(depths[selected]-.24)/.76);
  gl.uniform2f(shift,dx,dy);gl.uniform1f(clock,t);gl.uniform1f(power,g);
  gl.drawArrays(gl.TRIANGLES,0,3);
  pins.forEach((pin,k)=>{
   pin.style.left=(.5+(coords[k][0]-.5-dx*depths[k])/.946)*100+'%';
   pin.style.top=(.5+(coords[k][1]-.5-dy*depths[k])/.946)*100+'%';
  });
 };
}
