// Alternative border geometry, with one draw range per planting scheme.
const planted=[];
function border(kind){
 const first=verts.length/6;
 seed=8721;
 for(let k=0;k<116;k++){
  const side=k%2?1:-1;
  let x=side*(5.1+rand()*1.4),z=rand()*9-4.5,y=.1;
  if(i===0){
   x=side<0?-3.75-rand()*2:5.48+rand()*1.02;
   z=side<0?rand()*10-4:rand()*5+1.5;
  }
  if(i===1){
   const level=Math.min(3,Math.floor((z+5)/2.5));
   y=3.53-.8*level;x=side*(2.6+rand()*3.6);
  }
  if(kind===1){
   const h=.35+rand()*.75;
   for(let n=0;n<21;n++){
    const angle=n*2.4,dx=sin(angle),dz=cos(angle),r=rand()*.56;
    const base=[x,y,z],mid=[x+r*dx*.4,y+h*.62,z+r*dz*.4];
    const tip=[x+r*dx,y+h*(1.08-r*.68),z+r*dz];
    const l=[mid[0]-.034*dz,mid[1],mid[2]+.034*dx],m=[mid[0]+.034*dz,mid[1],mid[2]-.034*dx];
    const c=[0xabb572,0x879453,0x697941,0x748a55][n%4];
    tri(base,l,m,c);tri(m,l,tip,c);
   }
  }else{
   const r=.34+rand()*.34;
   crown(x,y+r*.46,z,r,0x49663e);
   for(let n=0;n<10;n++){
    const a=n*2.4,w=x+sin(a)*r*.56,d=z+cos(a)*r*.56;
    const h=y+r*(1.09+rand()*.36);
    tri([w-.075,h,d],[w+.075,h,d],[w,h+.16,d+.04],n%2?0xdf986e:0xf5d5b3);
   }
  }
 }
 planted.push([first,verts.length/6-first]);
}
border(1);border(2);
// A deliberately schematic starting site, aligned to the design coordinates.
const siteFirst=verts.length/6;
seed=345;
if(i===1){
 for(let n=0;n<40;n++)box(-7,-.6,-5+n*.25,14,4.34-n*.08,.252,0x8f9364);
}else box(-7,-.55,-5,14,.55,i?10:12,0x949960);
for(let n=0;n<16;n++){
 const z=rand()*9-4.5;
 tree((n%2?1:-1)*(5.6+rand()),i===1?3.74-(z+5)*.32:0,z,1.8+rand()*2);
}
const siteCount=verts.length/6-siteFirst;
