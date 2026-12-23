// Shared, deterministic, metre-scale scene. Y is up, +Z faces the pool approach.
function redHill(emit){
 let seed=9512,group='Terrace';
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const {PI,sin,cos}=Math, tau=2*PI;
 const pick=arr=>arr[Math.floor(random()*arr.length)];
 function tri(a,b,c,col){
  // Keep canopy and shrub geometry outside the roof and dining room.
  if((group==='Woodland'||group==='Shrub border')&&[a,b,c].some(
    ([x,y,z])=>x>1.32&&x<6.24&&z>-5.06&&z<1.35&&y<3.28))return;
  emit(group,a,b,c,col);
 }
 const quad=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col)};
 function block(x,y,z,w,h,d,col){
  const p=Array.from({length:8},(_,n)=>[x+(n&1?w:0),y+(n&2?h:0),z+(n&4?d:0)]);
  for(const f of ['0231','4576','0462','1375','0154','2673'])quad(...Array.from(f,k=>p[k]),col);
 }
 function rod(a,b,r,s,col,n=8){
  const [x,y,z]=b.map((v,i)=>v-a[i]),l=Math.hypot(x,z)||1,L=Math.hypot(x,y,z);
  const u=x||z?[z/l,0,-x/l]:[1,0,0],v=[y*u[2]/L,(z*u[0]-x*u[2])/L,-y*u[0]/L];
  const pt=(o,k,t)=>o.map((q,j)=>q+k*(u[j]*cos(t)+v[j]*sin(t)));
  for(let j=0;j<n;j++){
   const t=j*tau/n,e=(j+1)*tau/n;
   quad(pt(a,r,t),pt(a,r,e),pt(b,s,e),pt(b,s,t),col);
   if(s>0)tri(b,pt(b,s,t),pt(b,s,e),col);
  }
 }
 const basalt=0x403932,timber=0x80482a,ash=0x302720,linen=0xd6c6aa,brass=0xffb556;
 block(-6,-.57,-5,12,.47,12,0x2c3022);
 for(let j=0;j<15;j++)for(let k=0;k<10;k++){
  const x=k*1.2-6,z=j*.8-5;
  if(z>1.39&&z<6.2&&x>-.01&&x<4.79)continue;
  if(x<-3.61||z>6.19)continue;
  block(x,-.11,z,1.192,.11,.793,pick([0xb4a18c,0xa99884,0xc3b4a0,0xb6a994]));
 }
 group='Reflecting pool';
 block(0,-.16,1.4,4.8,.1,4.8,0x143e40);
 for(let j=0;j<6;j++){
  for(let x of [-.2,4.8])block(x,0,1.4+.8*j,.2,.055,.794,basalt);
  for(let z of [1.2,6.2])block(.8*j,0,z,.794,.055,.2,basalt);
 }
 group='Pavilion';
 block(1.75,0,-4.75,4.05,.23,5.6,ash);
 for(let j=0;j<33;j++)block(1.76+j*.122,.23,-4.74,.116,.035,5.58,timber);
 for(let j=0;j<46;j++)block(5.6,.25,-4.75+j*.12,.1,2.6,.093,ash);
 for(let j=0;j<32;j++)block(1.85+.12*j,.25,-4.67,.105,2.65,.1,timber);
 for(let x of [1.85,5.48])for(let z of [-4.53,-2.05,.55])block(x,.24,z,.13,2.71,.13,ash);
 block(1.35,2.96,-5,4.83,.25,6.3,ash);
 for(let j=0;j<42;j++)block(1.38+.114*j,2.9,-4.99,.105,.06,6.28,timber);
 for(let x of [1.58,5.85])block(x,2.88,-4.8,.023,.024,5.92,brass);
 for(let z of [-4.26,-1.7,.87])block(1.66,2.86,z,4.2,.04,.027,brass);
 for(let j=0;j<15;j++)block(1.67+j*.117,.08,.86,.11,.06,.26,timber);
 group='Joinery';
 block(2.7,1,-3.52,2.2,.08,1.1,timber);
 for(let x of [2.8,4.68])for(let z of [-3.4,-2.62])block(x,.26,z,.09,.75,.09,ash);
 for(let x of [3,3.79,4.58])for(let z of [-3.98,-2.35]){
  block(x-.23,.67,z,.46,.08,.46,linen);block(x-.23,.68,z+(z<-3?0:.42),.46,.5,.045,ash);
  for(let a of [-.2,.16])for(let b of [.02,.4])block(x+a,.26,z+b,.04,.42,.04,ash);
 }
 for(let j=0;j<3;j++){
  let x=2.22+j*1.03;
  block(x,.26,-1.24,1.025,.26,.91,ash);block(x,.52,-1.24,1.01,.18,.91,linen);block(x,.7,-1.24,1.01,.47,.2,linen);
 }
 block(3.05,.27,-.1,1.41,.39,.53,basalt);
 group='Hearth';
 for(let j=0;j<4;j++){
  const x=-2.54+j*.97;
  block(x,0,-2.18,.968,.29,.97,ash);block(x,.29,-2.18,.952,.18,.95,linen);
  block(x,.47,-2.18,.952,.48,.19,linen);
  if(j!==1)block(x+.2,.47,-1.99,.45,.36,.14,j?0x7e5943:0x606049);
 }
 for(let j=0;j<2;j++){
  block(-2.54,0,-1.2+j*.93,.95,.29,.92,ash);block(-2.54,.29,-1.2+j*.93,.94,.18,.91,linen);
  block(-2.54,.47,-1.2+j*.93,.18,.48,.91,linen);
 }
 rod([-.18,0,-.14],[-.18,.35,-.14],.42,.7,basalt,48);
 rod([-.18,.35,-.14],[-.18,.36,-.14],.625,.625,0x1a1610,48);
 for(let j=0;j<30;j++){
  const a=j*2.4,r=.45*random(),x=-.18+r*cos(a),z=-.14+r*sin(a);
  rod([x,.36,z],[x+.052*cos(a),.4+random()*(.42-r*.7),z],.045+.04*random(),0,pick([0xff741e,0xffc163,0xff9829]),5);
 }
 group='Woodland';
 function gum(x,z,h){
  const lean=(random()-.5)*2.1,base=[x,-.1,z],fork=[x+lean*.42,h*.43,z-.28];
  rod(base,fork,h*.033,h*.022,0xa29078);
  for(let k=0;k<4;k++){
   const a=k*1.57+random(),end=[x+lean+cos(a)*h*.22,h*(.73+random()*.25),z+sin(a)*h*.24];
   const elbow=[fork[0]+cos(a)*h*.11,h*.62,fork[2]+sin(a)*h*.09];
   rod(fork,elbow,h*.014,h*.01,0xb4a48d,6);rod(elbow,end,h*.01,.03,0xac9982,6);
   for(let j=0;j<155;j++){
    const t=j*2.4,r=1.95*Math.sqrt(random()),X=end[0]+r*cos(t),Y=end[1]+random()*1.66-r*.47,Z=end[2]+r*sin(t);
    const c=pick([0x304638,0x596440,0x647652,0x425933,0x243e2e]);
    tri([X-.32,Y,Z],[X+.4,Y+.08,Z+.14],[X,Y+.42,Z-.34],c);
    tri([X,Y-.18,Z-.23],[X+.15,Y+.24,Z+.36],[X-.22,Y+.14,Z+.05],c);
   }
  }
 }
 for(let j=0;j<10;j++)gum(-10+j*2.25,-5.7-random()*3,5+random()*5);
 for(let z of [-4,-1.2,1.6,5])gum(-4.4-random(),z,6+random()*4);
 gum(6.6,3,7.2);gum(-2.85,2.7,8.9);
 group='Shrub border';
 for(let j=0;j<82;j++){
  const x=-10+random()*20,z=-4.5-random()*7,h=.95+random()*3;
  if(x>1.6&&z>-5.4)continue;
  const c=pick([0x233927,0x304631,0x475333,0x344935]);
  rod([x,-.2,z],[x,h*.72,z],1.22,.7,c,8);
  for(let k=0;k<100;k++){
    const a=k*2.4,r=1.35*Math.sqrt(random()),X=x+cos(a)*r,Y=h*(1.16-r*.35)+.5*random(),Z=z+sin(a)*r;
    const leaf=pick([c,0x50663c,0x324936]);
    quad([X-.16,Y,Z],[X,Y-.16,Z+.12],[X+.14,Y+.12,Z+.09],[X,Y+.23,Z-.08],leaf);
  }
 }
 group='Understorey';
 for(let j=0;j<360;j++){
  const x=j<140?-6+random()*12:j<306?-5.8+random()*2.5:5.25+random()*1.8;
  const z=j<140?-5+random()*2.5:-4+random()*10.9;
  if(j<140&&x>1.6)continue;
  const h=.35+random()*.86;
  for(let k=0;k<29;k++){
   const a=k*2.4,r=h*(.26+random()*.55),dx=cos(a),dz=sin(a),w=.023;
   const c=pick([0x556336,0x36482e,0x73804b,0xaaa05e,0x535a3d]);
   const mid=[x+.39*r*dx,h*.54,z+.39*r*dz],tip=[x+r*dx,h*(.34+random()*.6),z+r*dz];
   const l=[mid[0]+w*dz,mid[1],mid[2]-w*dx],m=[mid[0]-w*dz,mid[1],mid[2]+w*dx];
   tri([x,-.1,z],m,l,c);tri(l,m,tip,c);
  }
 }
}
