"""Early garden massing studies. Self-contained WebGL with an image fallback."""

def showroom(zh,base):
    def t(en,cn): return cn if zh else en
    return _CSS + f'''
    <section class="gardenModel">
    <div class="gmTop"><div><small>{t('SPATIAL STUDIES · EARLY MASSING MODEL','空间研究 · 初步体块模型')}</small>
    <h1>{t('Garden studies','庭院空间研究')}</h1></div>
    <nav aria-label="{t('Gardens','庭院')}">
    <a href="?project=red-hill">Red Hill</a><a href="?project=mosman">Mosman</a><a href="?project=bondi">Bondi</a></nav></div>
    <div class="gmScene">
    <img src="{base}assets/red-hill.webp" alt="{t('Garden concept illustration','庭院概念效果图')}">
    <canvas hidden tabindex="0" aria-label="{t('Use the arrow keys to orbit, Shift and arrows to pan, plus or minus to zoom.','方向键环绕，按住 Shift 加方向键平移，加减键缩放。')}"></canvas>
    <span class="gmBadge"></span>
    <button class="gmSwitch" hidden>{t('View illustration','查看效果图')}</button>
    </div>
    <div class="gmControls" hidden>
    <div class="gmTools">
    <button data-op="orbit" aria-pressed="true">{t('Orbit','环绕')}</button>
    <button data-op="pan" aria-pressed="false">{t('Pan','平移')}</button>
    <button data-op="in" aria-label="{t('Zoom in','放大')}">+</button>
    <button data-op="out" aria-label="{t('Zoom out','缩小')}">−</button>
    <button data-op="reset">{t('Reset','复位')}</button>
    </div>
    <label>{t('Light','光照')} <input type="range" min="360" max="1320" step="5" value="1020"><output>17:00</output></label>
    </div>
    <div class="gmBottom"><p>{t('A schematic study of form and light. Drag the model to explore. A still illustration is shown when 3D is unavailable.','体块与光照概念示意。拖动模型探索空间，设备无法显示三维时将展示静态效果图。')}</p>
    <a href="project.html?project=red-hill">{t('Explore the design','了解设计')} ↗</a></div></section>
    '''+_JS.replace('ASSETROOT',base).replace('VIEWART',t('View illustration','查看效果图')).replace('VIEWMODEL',t('View model','查看模型')).replace('ILLUSTRATION',t('Concept illustration','概念效果图')).replace('STUDY',t('Massing model','体块模型'))


_CSS='''<style>
.gardenModel{background:var(--paper);color:var(--pine);padding:clamp(24px,4vw,70px) 6vw}
.gmTop,.gmControls,.gmBottom,.gmTop nav,.gmTools,.gmControls label{display:flex;align-items:center;gap:16px;justify-content:space-between;flex-wrap:wrap}
.gmTop{align-items:end;margin-bottom:24px}.gmTop h1{font:normal clamp(42px,5.5vw,90px)/1 Georgia,serif;letter-spacing:-.05em;margin:12px 0 0}
.gmTop small,.gmBadge{font:12px monospace;letter-spacing:.1em}
.gmTop a,.gmBottom a{font-size:15px;color:inherit;text-decoration:none;line-height:44px;border-bottom:1px solid transparent}
.gmTop a[aria-current],.gmTop a:hover,.gmBottom a{border-color:currentColor}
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
pic.src='ASSETROOTassets/'+id+'.webp';
root.querySelectorAll('nav a')[i].setAttribute('aria-current','page');
q('.gmBottom a').href='project.html?project='+id;
function display(on){
  canvas.hidden=!on;pic.hidden=on;tools.hidden=!on;
  toggle.textContent=on?'VIEWART':'VIEWMODEL';
  q('.gmBadge').textContent=name+'  /  '+(on?'STUDY':'ILLUSTRATION');
}
display(false);
const gl=canvas.getContext('webgl2',{antialias:true,alpha:false});
if(!gl)return;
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
out vec3 world,albedo;
void main(){
 world=point;albedo=colour;
 vec3 p=point-target;
 float d=distanceV-dot(p,backV);
 gl_Position=vec4(vec2(dot(p,rightV),dot(p,upV))*scale,1.01*d-.5025,d);
}`);
shader(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;
in vec3 world,albedo;
uniform vec3 sun,fire;
uniform float lightV;
out vec4 result;
void main(){
 vec3 n=normalize(cross(dFdx(world),dFdy(world)));
 float direct=max(dot(n,sun),0.);
 float glow=1.-smoothstep(.0,.4,sun.y);
 float fall=distance(world,fire);
 vec3 base=albedo*(vec3(.21,.28,.38)+lightV*.36+direct*lightV*vec3(.59,.49,.36));
 base+=glow*vec3(.96,.49,.12)*2./(.85+fall*fall);
 if(albedo.r>.99)base=albedo*(.9+.4*glow);
 result=vec4(base,1.);
}`);
gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return;
gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);
const verts=[], {sin,cos,PI}=Math;
let seed=717;
const rand=()=>((seed=seed*16807%2147483647)/2147483647);
function tri(a,b,c,color){
 const rgb=[color>>16,(color>>8)&255,color&255].map(v=>v/255);
 for(const p of [a,b,c])verts.push(...p,...rgb);
}
function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
function box(x,y,z,w,h,d,col){
 let p=[];
 for(let n=0;n<8;n++)p.push([x+((n&1)?w:0),y+((n&2)?h:0),z+((n&4)?d:0)]);
 for(const f of ['0132','4576','0264','1375','0154','2376'])quad(...Array.from(f,k=>p[k]),col);
}
function crown(x,y,z,r,c){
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
}
function tree(x,y,z,h){
 box(x-.08,y,z-.08,.16,h,.16,0x8e7259);
 for(let a=0;a<4;a++)crown(x+cos(a*2)*.62,y+h-.42*rand(),z+sin(a*2)*.62,.7+rand()*.65,[0x71845a,0x5b725b,0x90a275,0x46663f][a]);
}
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
 if(i===0){
   box(1,.08,-3.9,4.6,.12,8,0x463f36);box(1.15,.2,-3.75,4.3,.02,7.7,0x396561);
   box(-3.3,.08,1.45,1.7,.32,1.7,0x594635);
   for(let k=0;k<16;k++)box(-3+rand(),.4,1.7+rand(),.16,.1+rand()*.5,.13,0xffa340);
   box(-5,.08,1,.6,.49,3.2,wood);box(-5,.08,3.6,4,.49,.6,wood);
 }else{
   for(let k=0;k<64;k++){
     const edge=(a,r,y)=>[2+r*cos(a),y,1+r*.88*sin(a)],a=k*PI/32,b=a+PI/32;
     tri([2,.13,1],edge(a,3,.13),edge(b,3,.13),water);
     quad(edge(a,3,.15),edge(b,3,.15),edge(b,3.4,.15),edge(a,3.4,.15),0xf4e6ce);
   }
   for(let j=0;j<2;j++)box(-4.6+j*1.5,.08,1,1,.36,2.45,0xe0a868);
 }
 for(let k=0;k<6;k++)tree(k*2.4-6,.08,-4.4,2+rand()*(i===0?4:1));
 for(let k=0;k<60;k++)crown((k%2?1:-1)*(6.24+rand()*.5),.32,rand()*9-4.5,.28+rand()*.38,0x74905c);
}
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
for(let k=0;k<2;k++){
 gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.FLOAT,false,24,k*12);
}
const u=s=>gl.getUniformLocation(prog,s);
let yaw,pitch,zoom,x,y,z,pan=false;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function reset(){yaw=.52;pitch=.54;zoom=1;x=z=0;y=i===1?2.4:1.35}
reset();
const range=q('input');
function draw(){
 if(canvas.hidden)return;
 const ratio=Math.min(window.devicePixelRatio||1,2),W=Math.round(canvas.clientWidth*ratio),H=Math.round(canvas.clientHeight*ratio);
 if(!W||!H)return;
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 gl.viewport(0,0,W,H);
 const time=+range.value,angle=(time/60-6)*PI/13,light=clamp(sin(angle)*1.8+.2,0,1);
 q('output').value=String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0');
 gl.clearColor(.05+.71*light,.1+.69*light,.16+.62*light,1);
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform3f(u('target'),x,y,z);
 gl.uniform3f(u('sun'),.88*cos(angle),.88*sin(angle),.475);
 gl.uniform1f(u('lightV'),light);
 gl.uniform3f(u('fire'),...(i===0?[-2.5,.9,2.2]:i===1?[1.7,2,0]:[-3,1,-2]));
 gl.uniform3f(u('rightV'),cos(yaw),0,-sin(yaw));
 gl.uniform3f(u('upV'),-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch));
 gl.uniform3f(u('backV'),sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));
 gl.uniform1f(u('distanceV'),25/zoom);
 const lens=Math.min(2.87,2.56*W/H);
 gl.uniform2f(u('scale'),lens*H/W,lens);
 gl.drawArrays(gl.TRIANGLES,0,verts.length/6);
}
function move(dx,dy,shift){
 if(shift){
   x=clamp(x-dx*cos(yaw)*.024,-7,7);z=clamp(z+dx*sin(yaw)*.024,-6,6);y=clamp(y+dy*.02,-4,7);
 }else{yaw-=dx*.009;pitch=clamp(pitch+dy*.006,.09,1.52)}
 draw();
}
function magnify(v){zoom=clamp(zoom*v,.72,2.1);draw()}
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
 if(op==='reset')reset();
 pan=op==='pan';
 q('[data-op=orbit]').setAttribute('aria-pressed',String(!pan));
 q('[data-op=pan]').setAttribute('aria-pressed',String(pan));draw();
});
range.oninput=draw;
toggle.hidden=false;toggle.onclick=()=>{display(canvas.hidden);draw()};
display(true);draw();
window.addEventListener('resize',draw);
})();
</script>'''
