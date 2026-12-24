const panel=q('.designLab'),bar=q('.splitBar'),split=q('.splitBar input');
const choose=k=>+q('[name='+k+']').value;
const zh=document.documentElement.lang.startsWith('zh');
let comparing=false,flying=false;
function sync(){
 panel.hidden=canvas.hidden;
 bar.hidden=canvas.hidden||!comparing;
 q('.flyPad').hidden=canvas.hidden||!flying;
 q('.splitMode').setAttribute('aria-pressed',comparing);
 q('.labNote').hidden=canvas.hidden||(!comparing&&!flying);
 q('.labNote').textContent=[
 comparing?(zh?'左侧为模拟原场地，右侧为设计模型。拖动圆形手柄对比。':'Illustrative site on the left, design on the right. Drag the divider to compare.'):'',
 flying?(zh?'拖动转向，使用方向按钮或 WASD 移动，Q/E 降低或升高。自由相机可穿过模型。':'Drag to look around. Use the arrows or WASD to move, Q/E to lower or raise the camera. The camera can pass through geometry.'):''
 ].join(' ');
}
function updateSplit(){
 bar.style.setProperty('--split',split.value+'%');draw();
}
split.oninput=updateSplit;
q('.splitMode').onclick=()=>{comparing=!comparing;sync();updateSplit()};
panel.querySelectorAll('select').forEach(el=>el.onchange=()=>draw());
q('.labReset').onclick=()=>{
 panel.querySelectorAll('select').forEach(el=>el.selectedIndex=0);
 range.value=i?1020:1110;split.value=45;comparing=false;
 sync();updateSplit();
};
function pilot(n){
 if(!flying)return;
 const f=[1,0,-1,0,0,0][n]*.56,r=[0,-1,0,1,0,0][n]*.56;
 x=clamp(x-f*sin(yaw)+r*cos(yaw),-10,10);
 z=clamp(z-f*cos(yaw)-r*sin(yaw),-10,11);
 y=clamp(y+(n===4 ? .36 : n===5 ? -.36 : 0),.38,10);
 schedule();
}
function fly(on){
 if(on&&!flying){
  x=[-.85,1.1,3.8][i];y=[1.55,2.95,1.65][i];z=[8.5,5.9,5.6][i];
  yaw=[-.17,.13,.68][i];pitch=[.05,-.11,.18][i];
  flying=true;cam=0;zoom=1;
  buttons.forEach(b=>b.setAttribute('aria-pressed','false'));
 }else if(!on&&flying){flying=false;reset()}
 sync();
}
root.querySelectorAll('[data-fly]').forEach(b=>{
 let timer;
 b.onpointerdown=e=>{
  if(e.button!==0)return;
  b.setPointerCapture(e.pointerId);
  timer=setTimeout(()=>{timer=setInterval(()=>pilot(+b.dataset.fly),135)},280);
 };
 b.onlostpointercapture=()=>clearInterval(timer);
 b.onclick=()=>pilot(+b.dataset.fly);
});
canvas.addEventListener('keydown',e=>{
 if(!flying)return;
 const n='wasdeq'.indexOf(e.key.toLowerCase());
 if(n>=0&&e.key.length===1){e.preventDefault();pilot(n)}
});
