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
