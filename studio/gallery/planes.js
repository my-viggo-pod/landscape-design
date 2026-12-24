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
