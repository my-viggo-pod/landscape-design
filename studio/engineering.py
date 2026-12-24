"""Inline axonometric concept drawing. Only the Python standard library is required."""
from math import cos, sin, tau
import json


def _point(x, y, z=0):
    return f'{278+1.58*(x-y):.1f},{.47*(x+y)-z:.1f}'


def _box(x, y, w, d, h, palette, z=0):
    a,b,c,e = (x,y), (x+w,y), (x+w,y+d), (x,y+d)
    def face(vertices, heights, color):
        pts = ' '.join(_point(*xy, zz) for xy,zz in zip(vertices, heights))
        return f'<polygon points="{pts}" fill="{color}"/>'
    sides=[z,z,z+h,z+h]
    return (face([b,c,c,b],sides,palette[1])+face([c,e,e,c],sides,palette[2])
            +face([a,b,c,e],[z+h]*4,palette[0]))


def _tree(x,y,h,r):
    cx,cy = _point(x,y).split(',')
    rings=[]
    for k,color in enumerate(['#39614c','#66866b','#93a67b','#b0bc94']):
        pts=[]
        for j in range(72):
            a=tau*j/72
            rad=r*(.96-.16*k+.066*sin(11*a+x)+.055*cos(19*a+y)+.1*sin(a*3+k))
            pts.append(f'{cos(a)*rad-k:.1f},{sin(a)*rad*.9-h-k*2:.1f}')
        rings.append(f'<polygon points="{" ".join(pts)}" fill="{color}" stroke="#bbcea2"/>')
    return f'<g transform="translate({cx} {cy})"><path d="M0 0 V-{h}" stroke="#a18159" stroke-width="3"/>{"".join(rings)}</g>'


def _layers():
    soil=('#907457','#675241','#504235')
    base=('#a6a598','#726f61','#54584e')
    stone=('#e3d3b3','#b6a587','#897761')
    wood=('#cc9964','#926039','#62452d')
    grass=('#6e8659','#465940','#384435')
    result=[_box(0,0,120,92,18,soil),_box(0,0,120,92,11,base)]
    for ix in (0,1):
        result[ix]+=''.join(f'<circle cx="{(v*31)%184+135}" cy="{(v*31)%184*.297+26-ix*0.1+(v*13)%7+ix*4:.1f}" r=".7" fill="#cebc9a" stroke="none"/>' for v in range(90))
    def pipe(coords, color, size):
        points=' '.join(_point(x,y,3) for x,y in coords)
        return ''.join(f'<polyline points="{points}" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' for c,w in [('#20332c',size+2),(color,size),('#f1e6d3',1)])
    result.append(pipe([(9,83),(113,83)],'#87b5ba',6)+''.join(pipe([(x,8),(x,83)],'#87b5ba',5) for x in (10,44,78,112)))
    result.append(pipe([(6,10),(115,10),(115,80),(7,80),(7,20),(106,20)],'#c77e44',4))
    result.append(''.join(_box(x,y,12,12,13,base) for x in (14,50,86) for y in (10,37,64)))
    result.append(''.join(_box(x,y,13.6,13.6,6,stone) for x in range(14,112,14) for y in range(10,80,14)))
    posts=''.join(_box(x,y,2,2,49,wood) for x in (19,55,91) for y in (15,69))
    beams=''.join(_box(14,y,85,2,4,wood,49) for y in (15,69))
    result.append(posts+beams+''.join(_box(x,9,2.1,68,3,wood,53) for x in range(14,100,5)))
    result.append(_box(30,26,46,10,11,wood)+_box(30,26,46,2,9,wood,11)
                  +_box(44,43,23,13,7,stone)+_box(47,46,17,7,2,soil,7)
                  +''.join(_box(43+i,47,2,3,i%7+2,('#ffe4a5','#ee9854','#efba6c'),9) for i in (6,10,12,15,17))
                  +''.join(_box(83,y,3,3,14,base)+_box(83,y,3,3,4,('#fff0c0','#ecb87b','#d49c5c'),14) for y in (26,55)))
    result.append(_box(0,0,120,8,5,grass)+_box(0,8,9,84,5,grass)+_box(112,8,8,84,5,grass)
                  +''.join(_tree(*p) for p in [(6,9,46,25),(42,3,58,30),(82,4,35,23),(4,46,44,29),(4,80,20,16),(116,32,45,28),(116,68,28,22)]))
    return result


def engineering(zh,base):
    def t(en,cn):
        return cn if zh else en
    names=t(['Terrain','Subgrade','Drainage','Irrigation','Foundations','Paving','Pavilion','Hearth & lighting','Planting'],
            ['原地形','压实基层','排水','灌溉','基础','铺装','凉亭','火塘与照明','种植'])
    group=t(['Site preparation','Below ground','Base & paving','Outdoor living','Planting'],
            ['场地准备','地下系统','基础与面层','户外空间','植物配置'])
    details=t([
        'The original slope sets the relationship between the lower fire court and the raised pavilion.',
        'A compacted base sits beneath the paved terrace. The ground conditions determine its specification.',
        'Branch drains meet a collector beneath the terrace. An outlet would require a site survey.',
        'A separate loop runs around the planting beds so the centre of the court stays clear.',
        'The posts land on individual supports, leaving room for services between them.',
        'A sandstone grid marks the level change from the softer garden edge to the dining terrace.',
        'Parallel timber battens cast narrow bands of shade across the seating area.',
        'A low bench faces the hearth. Small lights mark the path back to the pavilion.',
        'Layered foliage softens the perimeter while keeping the centre open to the sky.'
    ],[
        '林地的原始坡度决定了下沉火塘与高处木亭之间的关系。','铺装下方是压实基层，具体做法需要根据场地条件确定。',
        '支管汇入露台下的集水管，排出口需现场勘察。','灌溉管线沿种植带独立布置，避开中庭活动区。',
        '木柱下方设独立支撑，支撑之间为管线预留空间。','砂岩方格铺装界定了花园边缘与用餐露台的分界。',
        '平行木格栅在座椅上投下细长的阴影。','长凳朝向火塘，低位灯沿返回木亭的小径布置。','高低错落的树冠柔化庭院边界，在中央留出一片天空。'])
    offsets=[0,18,29,37,43,56,62,62,62]
    shapes=[]
    for i,shape in enumerate(_layers()):
        y=493-offsets[i]-i*41
        shapes.append(f'''<g data-part="{i}" data-at="{493-offsets[i]}" transform="translate(0 {y})">
        <title>{names[i]}</title>{shape}<g class="axTag"><path d="M466 52H531" stroke-dasharray="3 4"/>
        <circle cx="548" cy="52" r="16"/><text x="548" y="57" text-anchor="middle">0{i+1}</text></g></g>''')
    return _STYLE+f'''
    <section class="axStudy">
    <div class="axTop"><span>RED HILL &nbsp; / &nbsp; {t("CONCEPT STUDY","概念研究")}</span>
    <h1>{t("Inside the garden","庭院的构造")}</h1></div>
    <div class="axLayout">
    <div class="axBoard">
    <div class="axTools"><button data-iso aria-pressed="false">{t("Isolate","隔离")}</button>
    <button data-cut aria-pressed="false">{t("Cutaway","剖切")}</button>
    <button data-ghost aria-pressed="false">{t("X-ray","透视")}</button></div>
    <svg viewBox="0 0 610 625" role="img" aria-label="{t("Exploded diagram of the nine garden layers","九层庭院爆炸轴测图")}">
    <defs><clipPath id="axClip"><rect width="304" height="625"/></clipPath></defs>
    <path d="M278 24V500 M133 78V551 M468 89V566 M322 119V603" stroke="#ccba9b" stroke-opacity=".42" stroke-dasharray="3 5" fill="none"/>
    <g class="axParts" stroke="#27372e" stroke-width=".65" stroke-linejoin="round">{''.join(shapes)}</g></svg>
    <div class="axPlay"><button data-fold>{t('Assemble','组合模型')}</button>
    <output>100%</output><button data-expand>{t('Explode','展开九层')}</button></div>
    <div class="axSlider"><span>{t("Built","组合")}</span><input type="range" min="0" max="100" value="100" aria-label="{t('Layer spacing','分层间距')}"><span>{t("Exploded","拆分")}</span></div></div>
    <aside class="axInfo">
    <div class="axModes"><button aria-pressed="true">{t("5 groups","五组概览")}</button><button aria-pressed="false">{t("9 layers","九层详图")}</button></div>
    <div class="axList"></div><div aria-live="polite" class="axDetail"><h2>{names[6]}</h2><p>{details[6]}</p></div>
    <small>{t("Concept diagram only. Not to scale or for construction.","概念示意图，非比例绘制，不可用于施工。")}</small>
    <a href="consultation.html?project=red-hill">{t("Discuss Your Project","咨询庭院项目")} ↗</a></aside></div></section>
    <script>(()=>{{
    const labels={json.dumps(names)}, groups={json.dumps(group)}, notes={json.dumps(details)};
    '''+_SCRIPT

_STYLE='''<style>
.axStudy{background:var(--paper);color:var(--pine);padding:clamp(30px,5vw,80px) 6vw}
.axStudy button{font:inherit;letter-spacing:normal;text-transform:none;color:inherit;border:0;background:none;padding:0;min-height:44px;cursor:pointer}
.axStudy button:focus-visible,.axStudy input:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.axTop span,.axSlider,.axTools,.axModes{font:12px monospace;letter-spacing:.08em}
.axTop h1{font:normal clamp(40px,5vw,86px)/1.1 Georgia,serif;letter-spacing:-.04em;margin:.25em 0 .6em}
.axLayout{display:grid;grid-template-columns:1.5fr 1fr;gap:5vw;align-items:start}
.axBoard{background:var(--pine);background-image:radial-gradient(#ffffff17 .7px, transparent 1px);background-size:16px 16px;color:var(--paper);padding:12px 5% 18px}
.axBoard svg{display:block;width:100%;max-height:68vh;margin:auto}
.axTools,.axSlider,.axModes{display:flex;align-items:center;justify-content:space-between;gap:8px}
.axTools button{border-bottom:1px solid transparent;padding:0 .4em}
.axTools button[aria-pressed=true]{color:var(--brass);border-color:currentColor}
.axPlay{display:flex;align-items:center;justify-content:space-between;border-top:1px solid #fff4}
.axPlay button{font-size:14px;color:#edcd98}
.axPlay output{font:13px monospace}
.axSlider input{min-width:0;flex:1;accent-color:var(--brass);height:40px;cursor:pointer}
.axParts>g{cursor:pointer}.axTag{stroke:#d7c8ab;fill:var(--pine);stroke-width:1}
.axTag text{font:14px monospace;fill:#fff;stroke:none}
.axOn .axTag circle{fill:var(--brass)}.axOn .axTag text{fill:var(--pine)}
.axModes{gap:0;border:1px solid var(--pine)}.axModes button{flex:1}
.axModes button[aria-pressed=true]{background:var(--pine);color:var(--paper)}
.axList{margin:1em 0}.axList button{display:flex;align-items:center;width:100%;border-bottom:1px solid #152e2733;gap:20px;text-align:left}
.axList button span{font:12px monospace;opacity:.76}.axList button[aria-pressed=true]{font-weight:bold}.axList button[aria-pressed=true]:after{content:'●';margin-left:auto;color:#956a39}
.axDetail h2{font:normal 32px Georgia,serif;margin:.8em 0 .3em}.axDetail p{font:16px/1.6 Arial,sans-serif;margin:0 0 1em}
.axInfo small{font:13px/1.45 Arial,sans-serif;color:#53635b}.axInfo a{display:block;margin-top:1.4em;color:inherit;text-decoration:underline;text-underline-offset:5px}
@media(max-width:800px){.axLayout{grid-template-columns:1fr}.axStudy{padding-inline:4vw}.axBoard svg{max-height:48vh}.axTag text{font-size:18px}}
</style>'''

_SCRIPT='''
    const root=document.querySelector('.axStudy'), q=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
    const parts=all('[data-part]'),modes=all('.axModes button'),range=q('input'), list=q('.axList');
    let selected=6, fine=false;
    function draw(){
      const gap=Number(range.value)/100;
      q('.axPlay output').value=range.value+'%';
      const active=i=>fine?i===selected:Math.floor(i/2)===Math.floor(selected/2);
      const on=sel=>q(sel).getAttribute('aria-pressed')==='true';
      const iso=on('[data-iso]'), cut=on('[data-cut]'), xray=on('[data-ghost]');
      const holder=q('.axParts');
      if(cut)holder.setAttribute('clip-path','url(#axClip)');else holder.removeAttribute('clip-path');
      parts.forEach((part,i)=>{
        part.setAttribute('transform','translate(0 '+(iso?295+Number(part.dataset.at)-Number(parts[selected].dataset.at)-(i-selected)*41*gap:Number(part.dataset.at)-i*41*gap)+')');
        part.classList.toggle('axOn',active(i));
        part.style.display=iso&&!active(i)?'none':'';
        part.style.opacity=xray&&!active(i)?'.16':active(i)?'1':'.77';
        part.querySelector('.axTag').style.display=gap<.85&&i!==selected?'none':'';
      });
      modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(i)===fine)));
      all('.axList button').forEach((b,i)=>b.setAttribute('aria-pressed',i===(fine?selected:Math.floor(selected/2))));
      q('.axDetail h2').textContent=fine?labels[selected]:groups[Math.floor(selected/2)];
      q('.axDetail p').textContent=notes.filter((_,i)=>active(i)).join(' ');
    }
    function populate(){
      list.replaceChildren();
      (fine?labels:groups).forEach((name,i)=>{
        const b=document.createElement('button');
        b.innerHTML='<span>0'+(i+1)+'</span>'+name;
        b.onclick=()=>{selected=fine?i:i*2;draw()};
        list.appendChild(b);
      });
      draw();
    }
    modes.forEach((b,i)=>b.onclick=()=>{fine=Boolean(i);populate()});
    parts.forEach((p,i)=>p.onclick=()=>{selected=i;draw()});
    all('.axTools button').forEach(b=>b.onclick=()=>{b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));draw()});
    let frame;
    function unfold(goal){
      cancelAnimationFrame(frame);
      q('[data-iso]').setAttribute('aria-pressed','false');
      const start=performance.now(),from=Number(range.value);
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      function tick(now){
        const t=reduced||from===goal?1:Math.min(1,(now-start)/980);
        range.value=Math.round(from+(goal-from)*t*t*(3-2*t));
        draw();
        if(t<1)frame=requestAnimationFrame(tick);
      }
      tick(start);
    }
    q('[data-fold]').onclick=()=>unfold(0);
    q('[data-expand]').onclick=()=>unfold(100);
    range.oninput=()=>{cancelAnimationFrame(frame);draw()};populate();
    })();</script>'''
