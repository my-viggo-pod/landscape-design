"""Garden studies. Self-contained WebGL with an image fallback."""
from pathlib import Path
from lab.panel import folder, panel, overlay

def showroom(zh,base):
    def t(en,cn): return cn if zh else en
    return _CSS + '<style>'+(folder/'panel.css').read_text()+'</style>' + f'''
    <section class="gardenModel">
    <div class="gmTop"><div><small>{t('SPATIAL STUDIES · CONCEPT MODEL','空间研究 · 设计模型')}</small>
    <h1>{t('Garden studies','庭院空间研究')}</h1></div>
    <nav aria-label="{t('Gardens','庭院')}">
    <a href="?project=red-hill">Red Hill</a><span>Mosman · {t('Coming soon','暂未开放')}</span><span>Bondi · {t('Coming soon','暂未开放')}</span></nav></div>
    <div class="rhViews" hidden aria-label="{t('Camera views','观察机位')}">
    {''.join(f'<button data-camera="{k}">{label}</button>' for k,label in enumerate(t(['Overview','Poolside','Hearth','Pavilion'],['总览','池畔','火塘','凉亭'])))}
    </div>
    <div class="gmWorkspace"><div class="gmScene">
    <img src="{base}assets/gardens/red-hill/red-hill.webp" alt="{t('Garden concept illustration','庭院概念效果图')}">
    <canvas hidden tabindex="0" aria-label="{t('Use the arrow keys to orbit, Shift and arrows to pan, plus or minus to zoom.','方向键环绕，按住 Shift 加方向键平移，加减键缩放。')}"></canvas>
    <span class="gmBadge"></span>
    <button class="gmSwitch" hidden>{t('View illustration','查看效果图')}</button>
    {overlay(t)}</div>{panel(t)}</div>
    <div class="labNote" hidden></div>
    <div class="gmControls" hidden>
    <div class="gmTools">
    <button data-op="orbit" aria-pressed="true">{t('Orbit','环绕')}</button>
    <button data-op="fly" aria-pressed="false">{t('Fly','漫游')}</button>
    <button data-op="pan" aria-pressed="false">{t('Pan','平移')}</button>
    <button data-op="in" aria-label="{t('Zoom in','放大')}">+</button>
    <button data-op="out" aria-label="{t('Zoom out','缩小')}">−</button>
    <button data-op="reset">{t('Reset','复位')}</button>
    </div>
    <label>{t('Light','光照')} <input type="range" min="360" max="1320" step="5" value="1020"><output>17:00</output></label>
    </div>
    <div class="gmBottom"><p>{t('A schematic study of form and light. Drag the model to explore. A still illustration is shown when 3D is unavailable.','体块与光照概念示意。拖动模型探索空间，设备无法显示三维时将展示静态效果图。')}</p>
    <a href="project.html?project=red-hill">{t('Explore the design','了解设计')} ↗</a></div></section>
    '''+_JS.replace('/* BORDERS */',(folder/'planting.js').read_text()).replace('/* PANEL */',(folder/'control.js').read_text()).replace('/* SURFACE */',(folder/'lights.glsl').read_text()).replace('CAMERA_DATA',Path(__file__).with_name('redhill').joinpath('cameras.json').read_text()).replace('/* SHARED GEOMETRY */',Path(__file__).with_name('redhill').joinpath('scene.js').read_text()).replace('ASSETROOT',base).replace('VIEWART',t('View illustration','查看效果图')).replace('VIEWMODEL',t('View model','查看模型')).replace('ILLUSTRATION',t('Concept illustration','概念效果图')).replace('STUDY',t('Massing model','体块模型')).replace('REALTIMELABEL',t('Live model','实时模型'))


_CSS='''<style>
.gardenModel{background:var(--paper);color:var(--pine);padding:clamp(24px,4vw,70px) 6vw}
.gmTop,.gmControls,.gmBottom,.gmTop nav,.gmTools,.gmControls label{display:flex;align-items:center;gap:16px;justify-content:space-between;flex-wrap:wrap}
.gmTop{align-items:end;margin-bottom:24px}.gmTop h1{font:normal clamp(42px,5.5vw,90px)/1 Georgia,serif;letter-spacing:-.05em;margin:12px 0 0}
.gmTop small,.gmBadge{font:12px monospace;letter-spacing:.1em}
.gmTop a,.gmBottom a{font-size:15px;color:inherit;text-decoration:none;line-height:44px;border-bottom:1px solid transparent}
.gmTop a[aria-current],.gmTop a:hover,.gmBottom a{border-color:currentColor}
.rhViews{display:flex;gap:2px;margin:0 0 16px;flex-wrap:wrap}
.rhViews button{border-bottom:1px solid #152e2740}
.rhViews button[aria-pressed=true]{background:var(--pine);color:var(--paper)}
@media(max-width:500px){.rhViews button{font-size:13px;padding-inline:7px;flex:1}}
.gmScene{position:relative;height:clamp(360px,60vh,800px);background:var(--pine);overflow:hidden}
.gmScene img,.gmScene canvas{height:100%;width:100%;object-fit:cover;display:block}
.gmScene canvas{touch-action:none;cursor:grab}.gmScene canvas:active{cursor:grabbing}
.gmScene canvas:focus-visible{outline:3px solid var(--brass);outline-offset:-4px}
.gardenModel button{cursor:pointer;background:transparent;color:inherit;border:0;font:14px Arial,sans-serif;padding:0 14px;min-height:44px;min-width:44px}
.gardenModel .gmSwitch,.gmBadge{position:absolute;background:#152e27e8;color:var(--paper);top:14px;right:14px}
.gmBadge{top:auto;bottom:14px;right:auto;left:14px;padding:9px 12px;pointer-events:none}
.gmControls{padding:16px 0;border-bottom:1px solid #152e2740}
.gmTools{gap:0;border:1px solid var(--pine)}
.gmTools button[aria-pressed=true],.gmTools button:hover{background:var(--pine);color:var(--paper)}
.gmControls label{font:14px monospace;flex:1;max-width:380px;gap:10px}.gmControls input{flex:1;height:40px;accent-color:var(--pine);min-width:90px}
.gmBottom p{font-size:14px;max-width:62ch}.gardenModel [hidden]{display:none!important}
@media(max-width:660px){.gardenModel{padding-inline:4vw}.gmScene{height:50vh}.gmTools{width:100%}.gmTools button{padding:0 8px;flex:1}.gmControls label{flex-basis:100%;max-width:none}.gmBottom{gap:0}}
</style>'''

_JS='''<script>
(()=>{
const root=document.querySelector('.gardenModel'), q=s=>root.querySelector(s),
canvas=q('canvas'), pic=q('img'), toggle=q('.gmSwitch'), tools=q('.gmControls'),
projects=['red-hill','mosman','bondi'], i=Math.max(0,projects.indexOf(new URLSearchParams(location.search).get('project'))),
id=projects[i],name=['Red Hill','Mosman','Bondi'][i];
pic.src='ASSETROOTassets/gardens/'+id+'/'+id+'.webp';
if(i){
 const notice=document.createElement('h2');
 notice.textContent=name+' · '+(document.documentElement.lang==='zh-CN'?'暂未开放':'Coming soon');
 root.replaceChildren(q('.gmTop'),notice,pic);
 pic.style.width='100%';pic.alt=name;
 return;
}
root.querySelectorAll('nav a')[i].setAttribute('aria-current','page');
q('.gmBottom a').href='project.html?project='+id;
function display(on){
  q('.rhViews').hidden=!on||i!==0;
  canvas.hidden=!on;pic.hidden=on;tools.hidden=!on;
  toggle.textContent=on?'VIEWART':'VIEWMODEL';
  q('.gmBadge').textContent=name+'  /  '+(on?(i?'STUDY':'REALTIMELABEL'):'ILLUSTRATION');
}
display(false);
const gl=canvas.getContext('webgl2',{antialias:window.innerWidth>700,alpha:false});
if(!gl){
 const v=new URLSearchParams(location.search).get('view');
 if(!i&&['poolside','hearth','pavilion'].includes(v)){
  pic.src='ASSETROOTassets/gardens/red-hill/rh-'+v+'.webp';
  q('.gmBadge').textContent='Red Hill / Cycles';
 }
 return;
}
canvas.addEventListener('webglcontextlost',()=>{display(false);toggle.hidden=true});
const prog=gl.createProgram();
function shader(type,src){
 const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
 gl.attachShader(prog,s);
}
shader(gl.VERTEX_SHADER,`#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 colour;
uniform vec3 rightV,upV,backV,target;
uniform vec2 scale;
uniform float distanceV;
uniform int plant;
uniform bool mirror;
out vec3 world,albedo;
flat out float tag;
void main(){
 world=point;tag=floor(colour.r/2.);albedo=colour-vec3(tag*2.,0.,0.);
 if(tag==1.&&plant!=0){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 p=point-target; if(mirror)p.y=-.12-point.y-target.y;
 float d=distanceV-dot(p,backV);
 gl_Position=vec4(vec2(dot(p,rightV),dot(p,upV))*scale,1.002*d-.16,d);
}`);
shader(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;
in vec3 world,albedo;
flat in float tag;
uniform int finish,season,weather,garden;
uniform vec3 sky;
uniform vec3 sun,fire;
uniform float lightV,lamps;
uniform bool redHillView,mirror,reflections;
uniform sampler2D reflection;
uniform vec2 viewport;
uniform vec3 camera;
float hash(vec2 p){
 vec3 p3=fract(p.xyx*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
out vec4 result;
void main(){
 vec3 n=normalize(cross(dFdx(world),dFdy(world)));
 float direct=max(dot(n,sun),0.);
 float glow=1.-smoothstep(.0,.4,sun.y);
 float fall=distance(world,fire);
 vec3 base=albedo*(vec3(.21,.28,.38)+lightV*.36+direct*lightV*vec3(.59,.49,.36));
 base+=glow*vec3(.96,.49,.12)*2./(.85+fall*fall);
 if(albedo.r>.99)base=albedo*(.9+.4*glow);
 if(redHillView){
  bool pool=distance(albedo,vec3(20.,62.,64.)/255.)<.003;
  if(mirror&&(pool||world.y<-.06))discard;
  float grain=hash(floor((world.xz+world.y*vec2(.15,1.))*205.));
  float roof= smoothstep(1.35,2.,world.x)*(1.-smoothstep(.6,1.3,world.z))*(1.-step(2.92,world.y));
  vec3 light=vec3(.16,.22,.32)+lightV*(.39+direct*vec3(.62,.54,.39))*(1.-.62*roof);
  float hearth=lamps*1.02/(.38+fall*fall);
  float ceiling=roof*lamps*(.29+.94/(.7+distance(world,vec3(3.8,2.4,-.8))));
  float upLight=lamps*1.025/(.5+pow(distance(world,vec3(-2.7,.2,3.)),2.));
  base=albedo*(light+vec3(1.,.58,.24)*(ceiling+hearth+upLight))*(.925+grain*.15);
  if(albedo.r>.99)base=albedo*(.6+.65*lamps);
  if(pool){
   vec2 ripple=vec2(sin(world.z*84.+sin(world.x*21.)),sin(world.x*23.+world.z*52.))*.0026;
   vec3 env=reflections?texture(reflection,gl_FragCoord.xy/viewport+ripple).rgb:vec3(.23,.38,.42);
   float f=pow(1.-abs(normalize(camera-world).y),3.);
   base=mix(albedo*(.25+.42*lightV),env,.32+.62*f);
  }
 }
 /* SURFACE */
 result=vec4(base,1.);
}`);
gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return;
gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);
const verts=[], {sin,cos,PI}=Math;
let seed=717;
const rand=()=>((seed=seed*16807%2147483647)/2147483647);
let surface=0;
function tri(a,b,c,color){
 const rgb=[color>>16,(color>>8)&255,color&255].map(v=>v/255);
 rgb[0]+=2*(surface||Number(color===0xe2cfaa||color===0xf4e6ce)*2);
 for(const p of [a,b,c])verts.push(...p,...rgb);
}
function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
function box(x,y,z,w,h,d,col){
 let p=[];
 for(let n=0;n<8;n++)p.push([x+((n&1)?w:0),y+((n&2)?h:0),z+((n&4)?d:0)]);
 for(const f of ['0132','4576','0264','1375','0154','2376'])quad(...Array.from(f,k=>p[k]),col);
}
function crown(x,y,z,r,c){
 const prior=surface;if(c===0x92a063||c===0x74905c)surface=1;
 let last;
 for(let j=0;j<=6;j++){
   const a=PI*j/6,ring=[];
   for(let k=0;k<10;k++){
     const b=PI*k/5+(j%2)*.3,t=r*(.8+.35*rand());
     ring.push([x+t*sin(a)*cos(b),y+r*.85*cos(a),z+t*sin(a)*sin(b)]);
   }
   if(j)for(let k=0;k<10;k++)quad(last[k],last[(k+1)%10],ring[(k+1)%10],ring[k],c);
   last=ring;
 }
 surface=prior;
}
function tree(x,y,z,h){
 box(x-.08,y,z-.08,.16,h,.16,0x8e7259);
 for(let a=0;a<4;a++)crown(x+cos(a*2)*.62,y+h-.42*rand(),z+sin(a*2)*.62,.7+rand()*.65,[0x71845a,0x5b725b,0x90a275,0x46663f][a]);
}
/* SHARED GEOMETRY */
if(!i){
 redHill((g,a,b,c,col)=>{
  surface=g==='Understorey'?1:g==='Terrace'&&col!==0x2c3022?2:0;
  tri(a,b,c,col);
 });
 surface=0;
}else{
const stone=0xe2cfaa,wood=0x84593c,water=0x519a99,steel=0xa35232;
box(-7,-.65,-5,14,.65,10,0x84715a);
for(let a=0;a<14;a++)for(let b=0;b<10;b++)box(a-7,0,b-5,.99,.08,.99,stone);
if(i===1){
 for(let j=0;j<4;j++){
   const z=-5+j*2.5,h=3.35-.8*j;
   box(-7,.08,z,14,h,2.49,steel);
   box(-7,h+.08,z,14,.1,2.45,0x77805c);
   for(let n=0;n<5;n++)box(-1.5+j*.4,.09,z+.5*n,2.55,h+.82-.16*n,.49,stone);
   for(let n=0;n<22;n++)crown((n%2?1:-1)*(2.5+rand()*4),h+.25,z+.4+rand()*1.7,.2+rand()*.5,0x92a063);
   tree(-5,h,z+1,2.6);tree(5.4,h,z+.65,1.4);
   box(1.15+j*.4,h+.22,z+2.45,.25,.12,.1,0xffc064);
 }
}else{
 const m=i===2?0xd7b794:0x46372b;
 for(const x of [-5.7,-3,-.3])for(const z of [-3.4,-.1])box(x,.08,z,.16,2.75,.16,m);
 for(let n=0;n<25;n++)box(-6.1+n*.26,2.84,-3.9,.21,.17,4.4,m);
 for(const z of [-3.4,-.1])box(-6.1,2.62,z,6.6,.22,.2,m);
 box(-5.5,.08,-3.1,4.8,.53,.6,wood);box(-5.5,.08,-3.1,4.8,1,.12,wood);
 box(-4.4,.1,-1.98,3,.64,.9,stone);
   for(let k=0;k<64;k++){
     const edge=(a,r,y)=>[2+r*cos(a),y,1+r*.88*sin(a)],a=k*PI/32,b=a+PI/32;
     tri([2,.13,1],edge(a,3,.13),edge(b,3,.13),water);
     quad(edge(a,3,.15),edge(b,3,.15),edge(b,3.4,.15),edge(a,3.4,.15),0xf4e6ce);
   }
   for(let j=0;j<2;j++)box(-4.6+j*1.5,.08,1,1,.36,2.45,0xe0a868);
 for(let k=0;k<6;k++)tree(k*2.4-6,.08,-4.4,2+rand()*(i===0?4:1));
 for(let k=0;k<60;k++)crown((k%2?1:-1)*(6.24+rand()*.5),.32,rand()*9-4.5,.28+rand()*.38,0x74905c);
}
}
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
const count=verts.length/6;
/* BORDERS */
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
verts.length=0;
for(let k=0;k<2;k++){
 gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.FLOAT,false,24,k*12);
}
const u=s=>gl.getUniformLocation(prog,s);
const mirrorTex=gl.createTexture(), fbo=gl.createFramebuffer();
gl.bindTexture(gl.TEXTURE_2D,mirrorTex);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
for(const wrap of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,wrap,gl.CLAMP_TO_EDGE);
const resolution=i===0?(innerWidth>700?512:256):1;
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,resolution,resolution,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,mirrorTex,0);
const depth=gl.createRenderbuffer();
gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,resolution,resolution);
gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
const canReflect=!i&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
gl.bindFramebuffer(gl.FRAMEBUFFER,null);
gl.uniform1i(u('redHillView'),!i);
gl.uniform1i(u('reflections'),canReflect);
let yaw,pitch,zoom,x,y,z,pan=false,cam=0;
const cameras=CAMERA_DATA, poses=[null,...Object.values(cameras)];
const keys=['overview',...Object.keys(cameras).map(k=>k.toLowerCase())];
const preset=keys.indexOf(new URLSearchParams(location.search).get('view'));
const buttons=root.querySelectorAll('[data-camera]');
function setCamera(j){
 cam=j;
 if(!i){
  const lang=document.querySelector('a[hreflang]');
  lang.search='?project=red-hill&view='+keys[j];
  q('.gmBottom a').hash='views';
 }
 if(!cam){yaw=i ? .52 : .24;pitch=i ? .54 : .46;zoom=i ? 1 : 1.23;x=z=0;y=i===1?2.4:1.35}
 else{
  const [a,b,c,X,Y,Z]=poses[j],d=Math.hypot(a-X,b-Y,c-Z);
  x=X;y=Y;z=Z;zoom=25/d;yaw=Math.atan2(a-X,c-Z);pitch=Math.asin((b-Y)/d);
 }
 buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===cam)));
}
buttons.forEach((b,j)=>b.onclick=()=>{
 flying=pan=false;setCamera(j);sync();
 root.querySelectorAll('[data-op][aria-pressed]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.op==='orbit'));draw();
});
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function reset(){setCamera(i ? 0 : 1)}
setCamera(i ? 0 : preset>=0 ? preset : 1);
const range=q('.gmControls input');
/* PANEL */
if(!i)range.value=1110;
function draw(moving=false){
 if(canvas.hidden)return;
 const ratio=Math.min(window.devicePixelRatio||1,1.6,(moving?940:1600)/Math.max(1,canvas.clientWidth)),W=Math.round(canvas.clientWidth*ratio),H=Math.round(canvas.clientHeight*ratio);
 if(!W||!H)return;
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 gl.viewport(0,0,W,H);
 const time=+range.value,angle=(time/60-6)*PI/13,light=clamp(sin(angle)*1.8+.2,0,1);
 q('output').value=String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0');
 const weather=choose('weather'),season=choose('season'),plant=choose('plant');
 const sky=[[.76,.79,.78],[.58,.65,.7],[.82,.85,.81],[.45,.59,.67]][weather].map((v,j)=>v*light+[.04,.065,.12][j]*(1-light));
 gl.uniform3fv(u('sky'),sky);
 gl.uniform1i(u('garden'),i);gl.uniform1i(u('weather'),weather);gl.uniform1i(u('season'),season);
 gl.uniform1i(u('plant'),plant);gl.uniform1i(u('finish'),choose('finish'));
 gl.clearColor(...sky,1);
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform3f(u('target'),x,y,z);
 gl.uniform1f(u('lamps'),clamp((time-1020)/60,0,1));
 gl.uniform2f(u('viewport'),W,H);
 const distance=flying?0:25/zoom;
 gl.uniform3f(u('camera'),x+distance*sin(yaw)*cos(pitch),y+distance*sin(pitch),z+distance*cos(yaw)*cos(pitch));
 gl.uniform3f(u('sun'),.88*cos(angle),.88*sin(angle),.475);
 gl.uniform1f(u('lightV'),light);
 gl.uniform3f(u('fire'),...(i===0?[-.18,.7,-.14]:i===1?[1.7,2,0]:[-3,1,-2]));
 gl.uniform3f(u('rightV'),cos(yaw),0,-sin(yaw));
 gl.uniform3f(u('upV'),-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch));
 gl.uniform3f(u('backV'),sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));
 gl.uniform1f(u('distanceV'),distance);
 const lens=flying?zoom*Math.min(1.8,1.48*W/H):cam?poses[cam][6]/18*Math.min(W/H,1.95):Math.min(2.87,2.56*W/H);
 gl.uniform2f(u('scale'),lens*H/W,lens);
 const reflect=canReflect&&!moving;
 gl.uniform1i(u('reflections'),reflect);
 if(reflect){
   gl.bindTexture(gl.TEXTURE_2D,null);
   gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
   gl.viewport(0,0,resolution,resolution);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform1i(u('mirror'),1);
   drawGarden();
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);
   gl.bindTexture(gl.TEXTURE_2D,mirrorTex);
   gl.viewport(0,0,W,H);
   gl.uniform1i(u('mirror'),0);
 }
 drawGarden();
 if(comparing){
  gl.enable(gl.SCISSOR_TEST);
  gl.scissor(0,0,Math.round(W*split.value/100),H);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform1i(u('redHillView'),false);
  gl.uniform1i(u('garden'),-1);
  gl.drawArrays(gl.TRIANGLES,siteFirst,siteCount);
  gl.uniform1i(u('redHillView'),!i);
  gl.uniform1i(u('garden'),i);
  gl.disable(gl.SCISSOR_TEST);
 }
 function drawGarden(){
  gl.drawArrays(gl.TRIANGLES,0,count);
  if(plant)gl.drawArrays(gl.TRIANGLES,...planted[plant-1]);
 }
}
let pending=false,rest;
function schedule(){
 if(pending)return;
 pending=true;
 requestAnimationFrame(()=>{
  pending=false;draw(true);
  clearTimeout(rest);rest=setTimeout(()=>draw(),140);
 });
}
function move(dx,dy,shift){
 if(shift&&!flying){
   x=clamp(x-dx*cos(yaw)*.024,-7,7);z=clamp(z+dx*sin(yaw)*.024,-6,6);y=clamp(y+dy*.02,-4,7);
 }else{yaw-=dx*.009;pitch=clamp(pitch+dy*.006,flying ? -1.45 : cam ? .015 : .09,1.52)}
 schedule();
}
function magnify(v){zoom=clamp(zoom*v,cam?1.25:.72,cam?10:2.1);draw()}
let drag=null;
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.pointerId]};
canvas.onpointermove=e=>{
 if(!drag||drag[2]!==e.pointerId)return;
 move(e.clientX-drag[0],e.clientY-drag[1],pan||e.shiftKey);drag=[e.clientX,e.clientY,e.pointerId];
};
canvas.onlostpointercapture=()=>{drag=null};
canvas.onkeydown=e=>{
 const step={ArrowLeft:[-14,0],ArrowRight:[14,0],ArrowDown:[0,14],ArrowUp:[0,-14]}[e.key];
 if(step){e.preventDefault();move(...step,e.shiftKey)}
 if(e.key==='+'||e.key==='=')magnify(1.15);
 if(e.key==='-')magnify(1/1.15);
};
root.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{
 const op=b.dataset.op;
 if(op==='in'||op==='out')return magnify(op==='in'?1.15:1/1.15);
 fly(op==='fly');
 if(op==='reset')reset();
 if(flying)canvas.focus({preventScroll:true});
 q('[data-op=fly]').setAttribute('aria-pressed',String(flying));
 pan=op==='pan';
 q('[data-op=orbit]').setAttribute('aria-pressed',String(!pan&&!flying));
 q('[data-op=pan]').setAttribute('aria-pressed',String(pan));draw();
});
range.oninput=()=>{q('output').value=String(Math.floor(range.value/60)).padStart(2,'0')+':'+String(range.value%60).padStart(2,'0');schedule()};
toggle.hidden=false;toggle.onclick=()=>{display(canvas.hidden);sync();draw()};
display(true);sync();draw();
window.addEventListener('resize',schedule);
})();
</script>'''
