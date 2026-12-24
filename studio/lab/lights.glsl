 // Paving is explicitly tagged in the geometry, including the risers.
 if(tag>1.5&&finish!=0){
  vec2 uv=world.xz+vec2(0.,world.y);
  vec3 tone=finish==1?vec3(.88,.82,.69):finish==2?vec3(.32,.39,.42):vec3(.73,.35,.19);
  if(finish==3){
   uv*=vec2(2.,4.);
   uv.x+=.5*mod(floor(uv.y),2.);
   vec2 joint=abs(fract(uv)-.5);
   tone=mix(tone,vec3(.7,.59,.47),smoothstep(.455,.49,max(joint.x,joint.y)));
  }
  float textureV=hash(floor(uv*127.));
  base=tone*(.93+.12*textureV)*(.24+lightV*(.48+.45*direct));
 }
 // Project the pergola slats towards the paving along the sun vector.
 if(garden==2&&tag>1.5&&sun.y>.04){
  vec2 p=world.xz+sun.xz*(2.84-world.y)/sun.y;
  float beam=1.-smoothstep(.33,.45,abs(fract((p.x+6.1)/.26)-.4));
  if(p.x>-6.1&&p.x<.4&&p.y>-3.9&&p.y<.5)
   base*=1.-beam*(weather==0?.36:.14)*lightV;
 }
 if(garden==2&&distance(albedo,vec3(81.,154.,153.)/255.)<.003){
  vec2 uv=world.xz-vec2(2.,1.);
  float edge=length(uv/vec2(3.,2.64));
  float ridge=sin(uv.x*25.+sin(uv.y*29.))+sin(uv.y*34.+cos(uv.x*16.));
  base=mix(base*.75,vec3(.28,.69,.65)*(.25+.75*lightV),edge);
  base+=vec3(.09,.12,.11)*pow(max(0.,1.-abs(ridge)),6.)*lightV;
 }
 if(tag>1.5){
  float edgeShade=garden==1?abs(world.x-.35):abs(world.x);
  base*=1.-smoothstep(garden==1?1.:4.8,garden==1?2.2:6.6,edgeShade)*.28;
 }
 bool leaf=albedo.g>albedo.r*1.02&&albedo.g>albedo.b*1.09;
 if(leaf){
  if(season==1)base*=vec3(1.48,.86,.65);
  if(season==2)base*=vec3(.83,.91,1.06);
  if(season==3)base*=vec3(1.14,1.19,.96);
 }
 if(weather==1)base=mix(base,vec3(dot(base,vec3(.26,.62,.12))),.25)*vec3(.78,.85,.94);
 if(weather==2)base=mix(base,sky,1.-exp(-.0022*pow(distance(camera,world),2.)));
 if(weather==3){
  vec3 eye=normalize(camera-world);
  float sheen=pow(max(dot(normalize(sun+eye),n),0.),18.);
  base=base*vec3(.68,.76,.84)+vec3(.46,.52,.59)*sheen*lightV;
 }
