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
 gl.uniform2f(u('flame'),light[0]/560,light[1]/315);
 const depths=coords.map(([a,b])=>.24+.76*map.data[(Math.floor(b*315)*560+Math.floor(a*560))*4]/255);
 const focus=u('focus'),shift=u('shift'),power=u('strength'),clock=u('clock');
 let w,h;
 function resize(){
  const ratio=Math.min(devicePixelRatio||1,2,1440/Math.max(1,frame.clientWidth));
  w=Math.max(1,Math.round(frame.clientWidth*ratio));h=Math.max(1,Math.round(frame.clientHeight*ratio));
  canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);
 }
 resize();const observer=new ResizeObserver(resize);observer.observe(frame);
 const draw=(a,b,g,t)=>{
  const dx=.018*a*g,dy=.014*b*g;
  gl.uniform1f(focus,(depths[selection()]-.24)/.76);
  gl.uniform2f(shift,dx,dy);gl.uniform1f(clock,t);gl.uniform1f(power,g);
  gl.drawArrays(gl.TRIANGLES,0,3);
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
