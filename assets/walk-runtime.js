(()=>{const sheet="dialog.walk-tour{box-sizing:border-box;margin:0;padding:0;inset:0;width:100%;height:100dvh;max-width:none;max-height:none;border:0;background:#0d1d18;color:#faf5e8;overscroll-behavior:contain}\n.walk-tour::backdrop{background:#0d1d18}\n.trail{width:min(100%,max(570px,(100dvh - 186px)*1.77778));margin:auto;min-height:100%;display:flex;flex-direction:column;justify-content:center}\n.trail-head,.trail-meta{display:flex;align-items:center;justify-content:space-between;padding:6px 14px;min-height:54px}\n.trail-head span,.trail-meta strong{font:normal 26px/1.15 Georgia,serif}\n.trail-head span{font-style:italic}\n.trail-meta strong{font-size:24px}\n.trail button:not(.walk-pin){border:0;background:none;color:inherit;cursor:pointer;padding:8px;min-height:44px;font:14px/1.35 Arial,sans-serif}\n.trail button:disabled{opacity:.45;cursor:default}\n.trail-view{isolation:isolate;position:relative;overflow:hidden;width:100%;aspect-ratio:16/9;flex:none;touch-action:pan-y pinch-zoom;background:#152c24}\n.trail-layer,.trail-layer img,.trail-layer canvas,.trail-links{position:absolute;inset:0;width:100%;height:100%}\n.trail-layer img{object-fit:cover}\n.trail-layer canvas[hidden]{display:none}\n.trail-view [role=status]:not(:empty){position:absolute;top:10px;left:50%;transform:translateX(-50%);padding:8px 15px;background:#0d1d18e0;font-size:14px;pointer-events:none}\n.trail nav{display:grid;grid-template-columns:repeat(5,1fr);padding-bottom:12px}\n.trail nav button:not(.walk-pin){border-top:1px solid #eeefdf47;min-height:58px}\n.trail button small{color:#d4b786;margin-right:10px;font:12px monospace}\n.trail nav button[aria-current=step]:not(.walk-pin),.trail nav button:hover:not(.walk-pin){background:#20382f;border-color:#deb77b;color:#f6d6a3}\n.trail .depth[aria-pressed=true]{color:#edcb91}\n@media(max-width:720px){\n .trail{width:100%;justify-content:flex-start}\n .trail-head{padding:12px}\n .trail-meta{margin:9px 0}\n .trail nav{grid-template-columns:1fr;margin:0 16px}\n .trail nav button:not(.walk-pin){text-align:left;min-height:49px;padding-left:18px}\n .trail button small{margin-right:22px}\n .trail .walk-pin span{display:none}\n}\n@media(max-height:540px) and (orientation:landscape){\n .trail{width:100%;position:relative;align-items:center}\n .trail-view{width:min(100%,177.77dvh)}\n .trail-head,.trail-meta{position:absolute;left:0;right:0;z-index:1;background:linear-gradient(#000a,transparent);pointer-events:none;padding:0 10px;min-height:44px}\n .trail-head{top:0}.trail-meta{bottom:0;background:linear-gradient(transparent,#000a)}\n .trail-head button,.trail-meta button{pointer-events:auto}\n .trail-head span,.trail-meta strong{font-size:18px}\n .trail nav{display:none}\n}\n.departing{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}\n.trail .map-switch{margin-left:auto;display:flex;align-items:center;gap:7px}\n.trail .map-switch[aria-expanded=true]{color:#edcb91}\n.trail .trail-meta strong{font-size:clamp(17px,2vw,24px)}\n.guide{width:min(100%,410px);padding:16px 20px 19px;background:#152b24;margin:0 auto 16px;box-sizing:border-box}\n.guide-top,.plan-key,.guide .onward small{font:12px/1.6 Arial,sans-serif;letter-spacing:.05em;color:#ccd4c5}\n.guide-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:13px;font-size:15px}\n.guide-top small{color:#eaca97;letter-spacing:.025em;font-size:13px}\n.site-plan{width:100%;aspect-ratio:320/250;position:relative;background:#10241e;overflow:hidden}\n.site-plan svg{display:block;width:100%;height:100%}\n.site-plan button:not(.walk-pin){position:absolute;transform:translate(-50%,-50%);width:44px;height:44px;display:grid;place-items:center;padding:0}\n.site-plan button span{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;border:1px solid #e1dfc9;background:#11271f;color:#fff;font:13px monospace}\n.site-plan .visited span{background:#4e6956}\n.site-plan button:hover span,.site-plan [aria-current=location] span{background:#efd3aa;color:#11271f;box-shadow:0 0 0 4px #e6ce9a38}\n.plan-key{padding:9px 0 14px;margin:0;color:#b0c2b5}\n.guide button.onward{width:100%;display:flex;align-items:center;justify-content:space-between;background:#ecd0a4;color:#10231c;padding:11px 14px;font-size:15px}\n.guide .onward small{color:#374d41;margin-right:5px}\n.guide .onward:hover{background:#ffe3b8}\n@media(min-width:1100px) and (min-height:601px){\n .has-plan .trail{width:min(96vw,calc((100dvh - 196px)*1.77778 + 352px));display:grid;grid-template-columns:minmax(0,1fr) 316px;grid-template-rows:auto auto auto auto;column-gap:24px;align-content:center}\n .has-plan .trail-head{grid-column:1/3;border-bottom:1px solid #ffffff29;margin-bottom:12px}\n .has-plan .trail-view,.has-plan .trail-meta,.has-plan .trail nav{grid-column:1}\n .has-plan .guide{grid-column:2;grid-row:2/5;align-self:start;margin:0}\n}\n@media(max-width:480px){\n .trail .trail-meta{padding:2px 8px 2px 13px;margin:4px 0}\n .trail .trail-meta button:not(.walk-pin){padding:5px;font-size:13px;flex:none}\n .trail .trail-meta strong{font-size:16px}\n .guide{padding:12px 16px}\n .has-plan .trail nav{display:none}\n}\n@media(max-height:540px) and (orientation:landscape){\n .has-plan .trail{flex-direction:row;align-items:center}\n .has-plan .trail-view{width:calc(100% - 250px)}\n .has-plan .guide{width:250px;margin:0;padding:6px 12px}\n .has-plan .plan-key{display:none}\n .has-plan .guide-top{margin:0 0 4px}\n .has-plan .trail-head,.has-plan .trail-meta{right:250px}\n .has-plan .onward{margin-top:5px;font-size:13px}\n .has-plan .site-plan{width:min(100%,calc((100dvh - 96px)*1.28));margin:auto}\n}\n.trail-layer{overflow:hidden}\n.guide .guide-note{border-top:1px solid #ffffff26;padding:14px 0;margin:0;font:16px/1.6 Georgia,serif;color:#f8f3e8}\n@media(max-height:540px) and (orientation:landscape){.guide .guide-note{display:none}}\n.walk-actions{display:flex;align-items:center}\n.trail .weather[aria-pressed=true]{color:#edcb91}\n@media(max-width:480px),(max-height:540px) and (orientation:landscape){\n .trail .trail-head{padding:4px}\n .trail-head span{font-size:18px}\n .trail .trail-head button:not(.walk-pin){padding:4px;font-size:12px}\n}\n.trail .bearings{position:absolute;top:14px;left:50%;transform:translateX(-50%);display:flex;padding:3px;background:#0c211de6;border:1px solid #fff3;border-radius:32px;box-shadow:0 3px 14px #0003}\n.trail .bearings button:not(.walk-pin){display:flex;align-items:center;justify-content:center;gap:6px;border-radius:26px;padding:0 15px;white-space:nowrap}\n.trail .bearings button:hover{background:#ffffff1a}\n.trail .bearings button[aria-pressed=true]{background:#f3d19f;color:#10241e}\n.trail .bearings button:focus-visible{outline:2px solid white}\n.trail-view [role=status]:not(:empty){top:auto;bottom:5%;width:max-content;max-width:92%}\n@media(max-width:720px),(max-height:540px){\n .trail .bearings{top:4px;padding:1px}\n .trail .bearings button:not(.walk-pin){min-height:40px;padding:0 8px;gap:3px;font-size:12px}\n .bearings svg{width:14px}\n}\n@media(max-height:540px) and (orientation:landscape){.trail .bearings{top:42px}}\n/* Wedges and their central number scale with the same 320 \u00d7 250 plan. */\n.trail .site-plan button:not(.walk-pin){\n width:7.5%;height:auto;aspect-ratio:1;min-height:0;padding:0;\n}\n.site-plan button span{\n width:100%;height:100%;box-sizing:border-box;font:600 11px/1 monospace;\n}\n.site-plan button:hover span,.site-plan [aria-current=location] span{box-shadow:none}\n.site-plan .plan-sector{\n color:#e2eadb;cursor:pointer;touch-action:manipulation;outline:none;\n}\n.plan-sector .fan{\n fill:#24473e;fill-opacity:.89;stroke:#9ab4a4;stroke-width:1;\n}\n.plan-sector .fan-arrow{\n fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round;stroke-linecap:round;pointer-events:none;\n}\n.plan-sector[data-dir=\"0\"] .fan-arrow{fill:currentColor}\n.site-plan .plan-sector[aria-pressed=true]{color:#10241e}\n.plan-sector[aria-pressed=true] .fan{fill:#f3c785;fill-opacity:1;stroke:#ffe5b9;stroke-width:2}\n@media(hover:hover){\n .plan-sector:hover .fan{fill:#f6e7ca;fill-opacity:1;stroke:white}\n .site-plan .plan-sector:hover{color:#10241e}\n}\n.site-plan .plan-sector:focus-visible{color:#0d1d18}\n.plan-sector:focus-visible .fan{stroke:#fff;stroke-width:3;fill:#88ebd9;fill-opacity:1}\n@media(max-height:540px) and (orientation:landscape){\n .site-plan button span{font-size:9px}\n}\n";
// All paths use 560 x 315 image coordinates. Keep the roof and coping on
// continuous depth fields. Local effects use separate, inset silhouettes.
const plates={
 'red-hill':{
  depth:[
    [64,'M0 0H305L262 98L230 188H0Z'],
    [104,'M0 194L204 178H560V315H0Z'],
    [104,'M355 130L560 40V230H350Z'],
    [137,'M137 186L227 179L261 54L292 0H311L277 68L251 181L276 213L143 235Z'],
    [187,'M0 210L142 194L243 208L268 238L295 315H0Z'],
    [247,'M0 253Q83 222 139 249Q206 195 238 248L265 315H0Z']
  ],
  water:'M285 232H447L560 255V315H302Z',
  grass:'M0 237L126 226L196 220L240 211L267 260V315H0Z',
  flame:[356,204]
 },
 mosman:{
  depth:[
    [52,'M0 0H400L365 177L278 180L216 140H0Z'],
    [98,'M0 0H166L183 105L253 116V155H0Z'],
    [127,'M0 139L240 147L279 150L377 203L560 277V315H0Z'],
    [154,'M365 236L356 169L381 109L343 0H367L392 98L504 32L533 0H560V26L444 95L411 133L380 226Z'],
    [199,'M0 115L94 127L99 220L190 192L222 264L155 315H0Z'],
    [238,'M298 315L333 218Q378 155 416 214L560 282V315Z']
  ],
  water:'M440 163L560 160V228L496 207Z',
  grass:'M322 306Q354 182 403 224L471 296V315H322Z'
 },
 bondi:{
  depth:[
    [61,'M0 0H474L339 160L172 173H0Z'],
    [114,'M0 0H250L271 152Q395 166 560 193V315H0Z'],
    [114,'M248 151L311 144L385 0H427L354 142L456 174Z'],
    [165,'M0 183L122 181L174 238L327 304L346 315H0Z'],
    [217,'M298 315Q336 267 411 220L520 209L560 193V315Z'],
    [250,'M0 248Q58 245 93 315H0Z']
  ],
  water:'M191 218Q191 207 232 196L249 178Q308 154 457 175Q521 184 518 199L422 208L365 246Q243 248 191 218Z',
  grass:'M323 315Q384 208 454 209L522 231L560 205V315Z'
 }
};
function surfaces(plate){
 const bitmap=()=>Object.assign(document.createElement('canvas'),{width:560,height:315});
 const raw=bitmap(),out=bitmap(),a=raw.getContext('2d'),b=out.getContext('2d');
 a.fillStyle='rgb(24,0,0)';a.fillRect(0,0,560,315);
 if(plate.ground){
  const grade=a.createLinearGradient(0,88,0,315);
  for(const [position,value] of [[0,34],[.34,83],[.65,158],[1,246]]){
   grade.addColorStop(position,'rgb('+value+',0,0)');
  }
  a.fillStyle=grade;a.fillRect(0,0,560,315);
 }
 for(const [value,path] of plate.depth){
  a.fillStyle='rgb('+value+',0,0)';a.fill(new Path2D(path));
 }
 a.globalCompositeOperation='lighter';
 for(const [key,col] of [['grass','#0000ff'],['water','#00ff00']]){
  a.fillStyle=col;a.fill(new Path2D(plate[key]));
 }
 b.filter='blur(4px)';b.drawImage(raw,0,0);
 return b.getImageData(0,0,560,315);
}

function makeRenderer(gl,picture,map,{plate,canvas,frame,pins,coords,selection}){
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
 uniform float clock,strength,focus,radius;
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
   float water=smoothstep(.55,.96,mask.g);
   float reeds=smoothstep(.45,.95,mask.b)*(1.-water);
   float t=clock;
   // Two crossing wave trains distort the reflection within the bank.
   float chop=sin(48.*s.x-33.*s.y+t*.88);
   float crest=sin(s.y*377.+t*1.7+chop*2.2+sin(s.x*64.+t));
   float swell=sin(s.y*179.-t*1.26+s.x*41.+1.8*chop);
   float ripple=.6*crest+.4*swell;
   float gain=water*strength*(.24+.76*mask.r);
   s+=gain*vec2(.0012*swell,.0027*ripple);
   // Stagger the motion of individual clumps within each wind front.
   float gust=sin(t*1.45-s.x*11.+s.y*3.)+.32*sin(t*2.91+s.x*42.);
   float leaf=sin(t*3.2+s.x*95.+s.y*15.);
   s+=strength*reeds*vec2(.0026*gust+.00048*leaf,.00065*leaf);
   vec2 d=(s-flame)*vec2(560.,315.)/radius;
   float heat=exp(-dot(d,d)*1.6);
   float pulse=.52*sin(t*6.1)+.31*sin(t*9.73)+.17*sin(t*15.7);
   s.x+=heat*.0028*strength*sin(t*6.7+d.y*5.);
   s.y+=heat*.005*strength*pulse;
   float defocus=strength*smoothstep(.28,.79,abs(mask.r-focus));
   vec3 rgb=texture(photo,s,defocus*.9).rgb;
   float glint=pow(max(0.,ripple),8.);
   float clearWater=smoothstep(.015,.22,rgb.g-rgb.r);
   float caustic=pow(max(0.,1.-abs(crest+swell*.7+chop*.65)),5.);
   rgb+=gain*(.022*ripple+.052*glint+.062*caustic*clearWater)*vec3(.79,.97,1.);
   rgb*=1.+reeds*strength*(.022*gust+.012*leaf);
   rgb+=strength*vec3(1.,.46,.12)*(heat*(.11+.095*pulse)+exp(-dot(d,d)*.13)*(.038+.028*pulse));
   frag=vec4(rgb,1.);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Link');
 gl.useProgram(program);
 const u=name=>gl.getUniformLocation(program,name);
 const textures=[];
 [picture,map].forEach((data,n)=>{
  textures.push(gl.createTexture());gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,textures[n]);
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,n?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,data);
  if(!n)gl.generateMipmap(gl.TEXTURE_2D);
  gl.uniform1i(u(n?'field':'photo'),n);
 });
 const light=plate.flame||[-560,-315];
 gl.uniform1f(u('radius'),light[2]||11);
 gl.uniform2f(u('flame'),light[0]/560,light[1]/315);
 const depths=coords.map(([a,b])=>.24+.76*map.data[(Math.floor(b*315)*560+Math.floor(a*560))*4]/255);
 const focus=u('focus'),shift=u('shift'),power=u('strength'),clock=u('clock');
 let w,h,lastX,lastY;
 function resize(){
  const ratio=Math.min(devicePixelRatio||1,2,1440/Math.max(1,frame.clientWidth));
  w=Math.max(1,Math.round(frame.clientWidth*ratio));h=Math.max(1,Math.round(frame.clientHeight*ratio));
  canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);
 }
 resize();const observer=new ResizeObserver(resize);observer.observe(frame);
 const draw=(a,b,g,t)=>{
  const dx=.018*a*g,dy=.014*b*g;
  gl.uniform1f(focus,((depths[selection()]??.62)-.24)/.76);
  gl.uniform2f(shift,dx,dy);gl.uniform1f(clock,t);gl.uniform1f(power,g);
  gl.drawArrays(gl.TRIANGLES,0,3);
  if(dx===lastX&&dy===lastY)return;
  lastX=dx;lastY=dy;
  pins.forEach((pin,k)=>{
   pin.style.left=(.5+(coords[k][0]-.5-dx*depths[k])/.946)*100+'%';
   pin.style.top=(.5+(coords[k][1]-.5-dy*depths[k])/.946)*100+'%';
  });
 };
 draw.dispose=()=>{
  observer.disconnect();
  textures.forEach(tex=>gl.deleteTexture(tex));
  gl.deleteProgram(program);
 };
 return draw;
}

// [destination, x%, y%, bearing] in each camera's local coordinates.
// Silhouettes use the gallery's 560 x 315 reference plane.
const routes={
 'red-hill':[
  [[[2,17,56,-40],[3,67,49,18]],'M0 0H300L180 162H0Z'],
  [[[4,21,39,-28],[3,87,46,45]],'M0 0H198L142 170H0Z'],
  [[[1,30,66,-25],[2,75,70,28],[4,72,39,0]],'M0 0H560V50H100V315H0Z'],
  [[[3,19,49,-45],[2,50,73,0],[1,50,49,0]],'M464 0H560V315L527 244Z']
 ],
 mosman:[
  [[[2,69,77,5],[3,85,45,38],[4,44,38,-27]],'M0 0H193L152 155L211 315H0Z'],
  [[[1,27,54,-40],[4,52,50,0]],'M0 61L234 119L126 315H0Z'],
  [[[2,24,76,-70],[4,75,78,65]],'M0 0H187L81 159L41 315H0Z'],
  [[[1,83,63,40],[2,50,71,0],[3,15,47,-50]],'M560 52L372 115L490 315H560Z']
 ],
 bondi:[
  [[[2,28,49,-30],[3,55,45,0],[4,81,52,33]],'M0 0H230L210 30V194L0 285Z'],
  [[[1,37,76,-18],[3,23,44,-32],[4,71,55,24]],'M0 0H560V34H98V315H0Z'],
  [[[1,78,74,30],[2,67,48,10],[4,19,80,-60]],'M0 0H560V315H522L487 29H0Z'],
  [[[3,15,53,-40],[1,21,80,-65]],'M0 0H560V44L127 30L27 181H0Z']
 ]
};
for(const [id,views] of Object.entries(routes)){
 views.forEach(([links,near],i)=>{
  plates[id+'-'+(i+1)]={links,depth:[[199,near]]};
 });
}

// Coordinates are in the same 560 × 315 space as the overview plates.
// Ground depth is continuous. Structural silhouettes override the slope.
const details={
 'red-hill':[
  ['M0 194L31 212L72 315H0Z M495 157Q525 107 560 153V187H505Z',
   'M46 186L274 193L560 221V315H137Z',[90,168,7],
   [[84,'M108 123L560 0V191L108 165Z'],[222,'M0 165L117 315H0Z']]],
  ['M164 158Q183 71 246 147L306 109L431 146L431 162Z M5 109L87 130V164H0Z',
   '',[281,243,34],
   [[128,'M69 165L135 0H211L134 168Z'],[195,'M0 179L144 170L141 244L91 315H0Z'],[231,'M198 255Q272 234 364 254L339 304H221Z']]],
  ['M0 193Q47 126 83 207L70 244H0Z M466 185L495 144L518 187Z',
   'M116 184Q213 193 295 225H114Z',[426,220,10],
   [[216,'M0 0H560V47H0Z M67 43H100V251H67Z M524 36H560V280H524Z M0 266L382 270V315H0Z']]],
  ['M40 310Q114 242 227 312Z M475 315L548 268L560 315Z M302 151L344 113L432 170L397 181Z',
   'M246 168H291L388 214H163Z',[281,224,14],
   [[112,'M0 0L204 121V163L0 192Z'],[205,'M0 264H560V315H0Z']]]
 ],
 mosman:[
  ['M0 43Q77 32 165 163L199 181L0 244Z M237 235Q288 136 405 315H231Z M390 211L460 184L560 238V259L406 229Z',
   'M413 170L560 166V210L447 183Z',null,
   [[142,'M354 183Q350 116 443 0H478Q394 96 365 190Z'],[216,'M0 210L220 180V315H0Z']]],
  ['M11 38Q93 3 173 98L135 208L88 218L87 107Z M381 203Q408 104 489 151L560 123V315H471Z M0 244L79 217L138 315H0Z',
   '',null,[[156,'M0 66L226 122V169L126 277H0Z']]],
  ['M0 283L81 204Q179 198 256 315H0Z M182 315Q249 211 387 315Z M286 0H543L524 94L419 39L373 103Z',
   'M205 175L285 173L314 214L214 188Z M325 178H397L435 199H560V222L384 222Z',null,
   [[227,'M0 315L41 217L294 271L368 315Z']]],
  ['M0 241L118 182L212 211L137 315H0Z M328 205L430 165L449 280L373 269Z M449 134L560 98V143L486 158L463 243Z',
   'M0 139L109 141L40 187H0Z',null,
   [[151,'M147 203L126 114L0 49V22L141 90L155 0H183L164 123L171 207Z'],[196,'M475 153L560 127V315L476 273Z']]]
 ],
 bondi:[
  ['M0 89L87 149L111 219L85 185L0 149Z M238 167Q279 105 365 162L433 129L512 170Z',
   'M142 315Q191 175 363 185L560 198V315Z',null,
   [[167,'M0 0H217V176H200V59H0Z'],[209,'M0 161H114V224H0Z']]],
  ['M137 163L189 139L227 177Z M204 0H487L382 72L271 47Z M449 181L560 124V197L491 221Z',
   'M99 201Q234 177 432 200L428 232Q284 253 99 226Z',null,
   [[196,'M0 0H560V29H0Z M0 0H49V296H0Z M71 0H94V248H71Z M475 210L560 198V298H485Z']]],
  ['M0 250Q68 199 184 286L311 303V315H0Z M31 0H297L184 66L37 45Z M294 62L350 59L339 149Z',
   'M33 209Q276 185 472 228Q531 253 341 282L180 255Z',null,
   [[94,'M38 55H523V180H38Z'],[234,'M0 260L159 265L292 315H0Z M324 315L489 269L560 256V315Z']]],
  ['M77 209Q126 136 266 191L332 159L374 211Q485 182 560 239V315H198Z M270 0H560V95L421 40L339 123Z',
   'M0 243Q138 258 79 315H0Z M321 153H560V196L483 177L446 196Z',null,
   [[171,'M0 193Q63 53 216 0H259Q118 75 35 191Z'],[239,'M291 315L369 268L482 315Z']]]
 ]
};
for(const [id,cameras] of Object.entries(details)){
 cameras.forEach(([grass,water,flame,objects],index)=>{
  const plate=plates[id+'-'+(index+1)];
  Object.assign(plate,{grass,water,flame,ground:true,depth:[...plate.depth,...objects]});
 });
}

// Schematic plans. Bearings are clockwise from the top of each drawing.
const plans={
 'red-hill':{
  stops:[[53,209,36],[117,155,54],[162,66,278],[254,108,238],[73,53,126]],
  order:[0,1,3,2,4],
  trees:[[28,27,43],[51,75,31],[91,18,27],[138,15,19],[45,131,40],[214,238,31],[297,206,40]],
  line:`<path d="M103 219V95H226V39H99 M286 25H212V186H286Z M214 65H286 M214 149H286 M241 25V65"/>
    <path fill="#406d68" d="M140 118H211V247H140Z"/><path d="M146 124H205V246H146Z M111 48V90H201V48Z"/>
    <circle cx="156" cy="69" r="10"/><path d="M115 113H131V231H115ZM227 177H273V157H227Z"/>`
 },
 mosman:{
  stops:[[166,209,-14],[74,162,55],[144,121,18],[241,94,58],[166,42,189]],
  order:[0,1,2,4,3],
  trees:[[28,92,37],[101,41,34],[222,157,37],[75,219,37],[224,20,31],[238,217,25]],
  line:`<path fill="#406d68" d="M246 0Q225 64 266 108T270 250H320V0Z"/>
   <path d="M232 0Q211 64 252 108T255 250 M215 0Q194 56 235 110T242 250"/>
   <path d="M147 250V193L121 135V98L148 51V0H190V60L165 105V130L190 187V250Z"/>
   <path d="M119 179H25V117H80V68H10 M210 250V184L182 133V108L218 85"/>
   ${Array.from({length:6},(_,i)=>`<path d="M${121+i*4} ${98-i*7}l43 6 M${121+i*4} ${135+i*9}l44 -6"/>`).join('')}`
 },
 bondi:{
  stops:[[99,209,26],[160,155,-38],[64,100,93],[163,49,225],[255,151,70]],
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
 const directions=t(['Front','Right','Rear','Left'],['前方','右侧','后方','左侧']);
 // The rotation is local to each stop. Keep the number upright on top.
 const fans=stops.map(([x,y,bearing],i)=>`<g transform="translate(${x} ${y})">
   ${directions.map((label,dir)=>`<g class="plan-sector" role="button" tabindex="0"
      transform="rotate(${bearing+90*dir})" data-stop="${i}" data-dir="${dir}"
      aria-label="${labels[i]} · ${label}" aria-pressed="false">
      <title>${labels[i]} · ${label}</title>
      <path class="fan" d="M-7 -7L-26.87 -26.87A38 38 0 0 1 26.87 -26.87L7 -7A10 10 0 0 0 -7 -7Z"/>
      <path class="fan-arrow" d="${dir===0?'M-6 -22L0 -30L6 -22Z':'M-5 -23L0 -28L5 -23'}"/>
     </g>`).join('')}
  </g>`).join('');
 panel.innerHTML=`<div class="guide-top"><span>${t('Garden plan','路线示意')}</span><small></small></div>
  <div class="site-plan">
   <svg role="group" aria-label="${t('Camera directions','机位朝向')}" viewBox="0 0 320 250">
    <g opacity=".75" stroke="#80988b" fill="none" stroke-width="1">${line}</g>
    <g fill="#254036" stroke="#53705d">${trees.map(([x,y,r])=>`<g transform="translate(${x} ${y})"><circle r="${r}"/><circle r="${r*.73}" fill="none"/><path d="M-4 0H4M0-4V4"/></g>`).join('')}</g>
    <polyline fill="none" stroke="#efe2be" stroke-width="1.6" stroke-dasharray="4 5" points="${order.map(k=>stops[k].slice(0,2).join(',')).join(' ')}"/>
    ${fans}
   </svg></div>
  <div class="plan-key">${t('Tap a sector to look around. ▲ marks the front.','点按扇形切换视角，实心箭头指向正前方。')}</div>
  <p class="guide-note"></p><button class="onward"></button>`;
 const map=panel.querySelector('.site-plan'),go=panel.querySelector('.onward');
 const sectors=map.querySelectorAll('.plan-sector');
 sectors.forEach(sector=>{
  const select=()=>visit(+sector.dataset.stop,false,null,+sector.dataset.dir);
  sector.onclick=select;
  sector.onkeydown=e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)select()}
  };
 });
 const nodes=stops.map(([x,y],i)=>{
  const node=document.createElement('button');
  node.style.left=x/3.2+'%';node.style.top=y/2.5+'%';
  node.innerHTML='<span>0'+i+'</span>';node.title=labels[i];
  node.setAttribute('aria-label',labels[i]+' · '+directions[0]);node.onclick=()=>visit(i);map.append(node);
  return node;
 });
 function show(open){
  panel.hidden=!open;mapButton.setAttribute('aria-expanded',open);
  dialog.classList.toggle('has-plan',open);
 }
 const compact=matchMedia('(max-width:1099px), (max-height:600px)');
 show(!compact.matches);
 mapButton.onclick=()=>show(panel.hidden);
 return (current,dir=0)=>{
  seen.add(current);
  panel.querySelector('.guide-note').textContent=dir===0?notes[current]:
   labels[current]+' · '+directions[dir]+t('. Select the numbered centre to face forward.','。点击中心编号回到正前方。');
  panel.querySelector('small').textContent=[1,2,3,4].filter(k=>seen.has(k)).length+' / 4 '+t('visited','已到访');
  nodes.forEach((node,i)=>{
   node.setAttribute('aria-current',current===i?'location':'false');
   node.classList.toggle('visited',seen.has(i));
  });
  sectors.forEach(sector=>sector.setAttribute('aria-pressed',
   +sector.dataset.stop===current&&+sector.dataset.dir===dir));
  const dest=order[order.indexOf(current)+1]??0;
  go.innerHTML='<small>'+ (dest?t('Next stop','下一站'):t('Return','返回'))+'</small>'+labels[dest]+' →';
  go.onclick=()=>visit(dest,false,dialog.querySelector('.trail-links [data-stop="'+dest+'"]'));
 };
}

const style=document.createElement('style');
style.textContent=sheet;document.head.append(style);
window.walkImages={};
function photo(base,key){
 const slug=key.split(/-[0-4]/)[0];
 return base+'gardens/'+slug+'/'+(key.endsWith('-0')?slug:key)+'.webp';
}
// offline packs end
window.startWalk=({id,j,names,points,arrow,base,t,initialDir=0})=>{
 if(id!=='red-hill'||document.querySelector('.walk-tour'))return;
 const labels=[t('Overview','庭院总览'),...names[id].slice(1)];
 const directions=t(['Front','Right','Rear','Left'],['前方','右侧','后方','左侧']);
 const keys=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];
 const dialog=document.createElement('dialog');
 dialog.className='walk-tour';dialog.setAttribute('aria-label',names[id][0]);
 dialog.innerHTML=`
 <div class="trail">
  <div class="trail-head"><button class="reverse">← ${t('Back','上一步')}</button>
    <span>${names[id][0]}</span>
    <div class="walk-actions"><button class="weather" hidden></button><button class="leave">${t('Close','退出')} ×</button></div></div>
  <div class="trail-view"><div class="trail-layer"><img alt=""><canvas aria-hidden="true"></canvas></div><div class="trail-links"></div>
   <div class="bearings" role="group" aria-label="${t('Look around','切换朝向')}">
    ${[3,0,2,1].map(d=>`<button data-dir="${d}" aria-keyshortcuts="${keys[d]}"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path transform="rotate(${90*d} 12 12)" d="M12 21V3M4 11L12 3L20 11" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>${directions[d]}</button>`).join('')}
   </div>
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
 let direction=0;
 const history=j||initialDir?[[0,0]]:[];
 const bearings=[...dialog.querySelectorAll('.bearings button')];
 bearings.forEach(btn=>btn.onclick=()=>{if(current>=0)visit(current,false,null,+btn.dataset.dir)});
 const updateGuide=guideFor(id,t,labels,visit,dialog);

 let outgoing;
 function fade(pin,reverse,turn){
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
   {opacity:0,transform:'scale('+(turn ? 1 : reverse ? .96 : scale*1.14)+')'}],
   {duration:turn?240:460,easing:'cubic-bezier(.22,.65,.28,1)',fill:'both'});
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
  if((running&&!direction)||moving)animate();
 }
 function animate(){
  if(draw&&!raf&&visible&&!document.hidden)raf=requestAnimationFrame(tick);
 }
 function syncWeather(){
  weather.hidden=!draw||direction!==0;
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
  const plate=direction?{ground:true,depth:[],links:[]}:plates[current?id+'-'+current:id],pins=[...links.children];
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
 async function visit(next,reverse=false,pin=null,dir=0){
  const request=++token;
  status.textContent='';back.disabled=!history.length;
  if(next===current&&direction===dir){if(image.complete&&!draw&&enabled)render();return;}
  status.textContent=t('Opening ','正在前往')+labels[next]+' · '+directions[dir]+'…';
  const shot=new Image();
  try{
   shot.src=await photo(base,id+'-'+next+['','-right','-rear','-left'][dir]);await shot.decode();
  }catch{
   if(request===token)status.textContent=t('View unavailable. Select a stop to retry.','加载失败，请重选机位。');
   return;
  }
  if(request!==token)return;
  outgoing?.remove();
  fade(pin,reverse,next===current);
  dispose();
  if(reverse)history.pop();else if(current>=0)history.push([current,direction]);
  current=next;direction=dir;image.src=shot.src;image.alt=names[id][0]+' · '+labels[current]+' · '+directions[dir];
  status.textContent='';$('strong').textContent=labels[current]+(dir?' · '+directions[dir]:'');back.disabled=!history.length;
  stops.forEach((el,i)=>el.setAttribute('aria-current',i===current?'step':'false'));
  links.replaceChildren();
  bearings.forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.dir===dir));
  const edges=dir?[]:current?routes[id][current-1][0]:points[id];
  for(const [k,,,rotation] of edges){
   const button=arrow(id,k,rotation);
   button.onclick=()=>visit(k,false,button);links.append(button);
  }
  updateGuide(current,dir);
  if(!reduced.matches)links.animate([{opacity:0},{opacity:1}],{duration:380});
  await image.decode().catch(()=>{});
  if(request===token){render();if(pin&&dialog.matches(':focus-within')===false)stops[current].focus()}
 }
 back.onclick=()=>{const [stop,dir]=history.at(-1);visit(stop,true,null,dir)};
 $('.leave').onclick=()=>dialog.close();
 dialog.onkeydown=e=>{
  if(keys.includes(e.key)&&current>=0&&!e.altKey&&!e.metaKey&&!e.ctrlKey){
   e.preventDefault();if(!e.repeat)visit(current,false,null,keys.indexOf(e.key));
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
 visit(j,false,null,initialDir);
};

})();