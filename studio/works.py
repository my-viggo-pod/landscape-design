"""Static garden studies, with progressive close-ups and keyboard navigation."""
from html import escape
from pathlib import Path

_GALLERY = Path(__file__).with_name('gallery')

def _studies(zh):
    def t(en, cn):
        return cn if zh else en
    return [
        ('red-hill', 'Red Hill', 'VIC',
         t('A clearing at dusk', '暮色林间'),
         t('A timber pavilion beside a hearth and reflecting pool under the gums.', '桉树下，木亭与火塘紧邻倒影池。'),
         [
             (83,46,t('Timber pavilion','炭木亭'),
              t('The low roof cuts a dark line across the trunks. From beneath it, the eye settles on the clearing.', '低矮的檐口在树干间划出一道暗线，从檐下望去，目光落向林间空地。')),
             (64,65,t('Sunken hearth','下沉火塘'),
              t('A broad step down from the terrace leads to a sheltered bench beside the fire.', '从露台沿宽阶拾级而下，围合的坐席让人近距离感受火光。')),
             (57,83,t('Reflecting pool','倒影池'),
              t('A still ribbon of water brings the high branches down to the level of the paving.', '平静的水面将高处的枝叶映到脚边。'))
         ], [
             t('How do you make a place for a long supper without closing in the trees?', '如何在不遮挡林景的前提下，留出一处长桌晚宴的空间？'),
             t('The pavilion sits to one side of the clearing. A step down brings the conversation closer to the fire while keeping the view open from the house.', '木亭靠空地一侧布置。顺阶而下便可围炉相聚，屋内望向庭院的视线仍然开阔。'),
             t('Charred timber picks up the dark lines of the trunks. A pale sandstone threshold marks the change from shelter to open sky.', '炭化木呼应树干的深色肌理。浅色砂岩铺在檐下与露天的交界处。'),
             t('At dusk, the pool holds the last blue of the sky. The first lights come on at ankle height, just enough to pick out the step.', '暮色中，池面留住最后一抹蓝。低处的灯次第亮起，勾勒出台阶的边缘。')
         ]),
        ('mosman','Mosman','NSW',
         t('A walk down to the harbour', '循坡望海'),
         t('Terraces of weathering steel and a garden stair facing the harbour.', '耐候钢围合的层叠花台与面向海湾的庭院步道。'),
         [
             (25,81,t('Weathering steel','耐候钢'),
              t('Warm steel edges draw the contours of the slope through soft planting.', '暖色钢板在柔软草丛间勾勒出坡地的轮廓。')),
             (51,70,t('Stone treads','石阶'),
              t('The flight widens towards the lower path, where grasses brush the edges of the steps.', '台阶向下逐渐变宽，步道两侧的草丛轻拂石阶边缘。')),
             (83,45,t('Harbour outlook','海湾视野'),
              t('The branches of a gum frame the harbour bridge just above the planting.', '桉树枝干框出远处的海港大桥，桥拱恰好露在草木之上。'))
         ], [
             t('A steep garden gives the house a harbour view, but leaves little room to stop on the way down.', '坡地为住宅带来海湾视野，却很难在下行途中找到一处可停留的平地。'),
             t('Stone steps link narrow terraces against the hillside. Beside the gum, a wider tread makes room for a pause.', '石阶沿坡串起狭长的台地。走到桉树旁，宽阔的踏步让人可以稍作停留。'),
             t('The fine edge of weathering steel contrasts with broad stone steps. Clumps of grass spill across the joins.', '耐候钢纤细的边缘与宽阔石阶形成对比，观赏草从接缝边舒展开来。'),
             t('Walking uphill, the harbour slips behind the trees. The afternoon sun picks out each tread in turn.', '沿阶而上，海湾渐隐于树后。午后阳光依次勾亮石阶边缘。')
         ]),
        ('bondi','Bondi','NSW',
         t('A pool within the curve', '曲岸水庭'),
         t('A curving plunge pool between a sheltered terrace and coastal planting.', '曲线小泳池坐落在遮阳露台与滨海植物之间。'),
         [
             (20,42,t('Shaded terrace','遮阳露台'),
              t('Deep shade beside the house leaves a cool place to sit while the pool catches the sun.', '屋边深荫留出清凉的座位，池面却能接住阳光。')),
             (35,71,t('Sandstone edge','砂岩池岸'),
              t('The coping sweeps around the water to leave a wider path at the doorway.', '砂岩压顶沿水面弯转，在门前让出更宽的通道。')),
             (79,76,t('Coastal planting','滨海种植'),
              t('Soft grasses follow the pool edge and give way to taller foliage along the boundary.', '柔软的草丛追随池岸的曲线，靠近边界处逐渐过渡到较高的枝叶。'))
         ], [
             t('A compact coastal courtyard needs room for an afternoon swim and a shaded seat close to the kitchen.', '紧凑的海边庭院既要容纳午后游泳的水池，也要在厨房附近留出遮阴休息区。'),
             t('The pool narrows near the doors and widens at the far end. The curve leaves space for two people to pass on the terrace.', '水池在门前收窄，向远端舒展。曲线为露台上两人错身而过留出余地。'),
             t('Pale sandstone runs to the water. The same warm tone continues under the eaves where the surface falls into shade.', '浅砂岩从檐下延伸至水边，暖色石面在光影之间保持连贯。'),
             t('From the terrace, the curve of the pool leads the eye past the grasses to a second stretch of blue on the horizon.', '从露台望去，视线沿着池岸曲线越过草丛，落在天际另一片蓝色的海面上。')
         ])
    ]


_STYLE = """<style>
.esw{--line:color-mix(in srgb,currentColor 23%,transparent);background:var(--paper);color:var(--pine);padding:clamp(28px,4vw,80px) 6vw clamp(46px,6vw,106px)}
.esw [hidden]{display:none!important}.esw :is(h1,h2,p,figure){margin:0}
.esw h1,.esw h2{font-family:Georgia,'Songti SC',serif;font-weight:400;line-height:1.08;letter-spacing:-.04em}
.esw h1{font-size:clamp(42px,6.6vw,112px)}.esw h2{font-size:clamp(28px,3vw,52px)}
.esw :is(button,a){cursor:pointer;color:inherit;text-decoration:none;line-height:1.5}
.esw button{border:none;padding:0;background:none;font:inherit}
.esw :is(button,a):focus-visible{outline:3px solid #cf8841;outline-offset:3px}
.esw small,.esw .wk-index{font:12px/1.65 ui-monospace,monospace;text-transform:uppercase;letter-spacing:.11em}
.esw .wk-bar,.esw .wk-actions{display:flex;flex-wrap:wrap;align-items:center;gap:16px 28px}
.esw .wk-bar{justify-content:space-between;align-items:end;margin-bottom:28px}
.esw small{display:block;margin-bottom:12px}
.esw .wk-links{display:flex;gap:clamp(12px,3vw,44px);align-items:center;flex-wrap:wrap}
.esw .wk-links a,.esw .wk-text{font-size:15px;display:inline-flex;align-items:center;min-height:44px;border-bottom:1px solid var(--line);gap:9px}
.esw .wk-links a[aria-current],.esw .wk-links a:hover,.esw .wk-text:hover{border-bottom:2px solid currentColor}
.esw .wk-index{opacity:.75;font-size:10px}
.esw .wk-img,.esw .wk-frame{position:relative;overflow:hidden;background:#233c33}
.esw img{width:100%;display:block;margin:0;object-fit:cover;height:auto}
.esw .wk-frame{aspect-ratio:16/9}
.esw .wk-frame>img{height:100%}
.esw .wk-primary{padding:15px 23px;display:inline-flex;gap:18px;background:var(--pine);color:var(--paper);align-items:center}
.esw .wk-primary:hover{background:#345246}
.esw .wk-dark{color:var(--paper);background:var(--pine)}
.esw.wk-dark{background:var(--pine);color:var(--paper)}
.esw.wk-dark small,.esw.wk-dark .wk-index{color:var(--brass)}
.esw.wk-dark .wk-primary{background:var(--brass);color:var(--pine)}
.esw.wk-dark .wk-primary:hover{background:var(--paper)}
.esw #views{border-top:1px solid #152e2740;margin-top:38px;padding-top:38px}
.rh-frames{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:24px;margin-top:28px}
.rh-frames span{display:block;padding:16px 0;border-bottom:1px solid #152e2740}
.rh-frames a:hover img{filter:brightness(1.15)}
.esw .wk-note{display:grid;gap:22px;grid-template-columns:1fr 1.1fr auto;align-items:center;padding:26px 0}
.esw .wk-note p,.esw .wk-copy p{line-height:1.65;font-size:clamp(16px,1.2vw,21px);max-width:53ch}
.esw .wk-note small{margin-bottom:6px}
.esw .wk-pin{position:absolute;transform:translate(-50%,-50%);width:46px;height:46px;display:grid;place-items:center;border-radius:50%;background:#f5f3e52e;border:1px solid #fff9;box-shadow:0 0 18px #0003}
.esw .wk-pin span{display:grid;place-items:center;border-radius:50%;background:var(--paper);color:var(--pine);width:29px;height:29px;font:13px monospace}
.esw .wk-pin:is([aria-pressed=true],:hover) span{background:var(--brass);box-shadow:0 0 0 4px #e1b78550}
.esw .wk-open{position:absolute;right:12px;top:12px;background:#081d18aa;color:white;width:44px;height:44px;display:grid;place-items:center}
.esw dialog{border:0;width:100vw;height:100dvh;max-width:100vw;max-height:100dvh;margin:0;padding:0;color:var(--paper);background:#081711}
.esw dialog[open]{display:grid;place-items:center}
.esw dialog img{height:100dvh;object-fit:contain}
.esw dialog .wk-open{border:1px solid #fff8;font-size:28px}
.esw dialog p{position:absolute;bottom:0;left:0;right:0;padding:30px 6vw;background:linear-gradient(transparent,#0009)}
.esw .wk-editorial{display:grid;gap:5vw;grid-template-columns:1.45fr 1fr;align-items:start}
.esw .wk-editorial figure{position:sticky;top:100px;align-self:start}
.esw .wk-copy section{padding:26px 0;border-top:1px solid var(--line)}
.esw .wk-copy h2{font-size:clamp(26px,2.5vw,42px);margin-bottom:14px}
.esw .wk-swatch{display:flex;gap:12px;flex-wrap:wrap;margin-top:18px}
.esw .wk-swatch a{padding:12px 0;font-size:14px;border-bottom:1px solid var(--line)}
.esw .wk-swatch a:hover{border-color:currentColor}
.esw .wk-contact{margin-top:40px;border-top:1px solid var(--line);padding-top:28px}
.esw .wk-cardgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:2vw;margin-top:32px}
.esw .wk-cardgrid h2{margin-top:12px}
.esw .wk-cardgrid small{margin-top:15px}
@media(max-width:920px){
.esw .wk-note,.esw .wk-editorial{grid-template-columns:1fr;gap:18px}.esw .wk-editorial figure{position:relative;top:auto}
.esw .wk-note .wk-primary{justify-self:start}
.esw .wk-links a{font-size:14px;gap:5px}
.esw .wk-bar{margin-bottom:18px}.esw .wk-open{top:4px;right:4px}
.esw .wk-cardgrid{grid-template-columns:1fr;gap:26px}
}
@media(max-width:390px){.esw .wk-links{gap:11px}.esw .wk-index{font-size:9px;letter-spacing:0}}
@media(prefers-reduced-motion:no-preference){
.esw .wk-pin span,.esw .wk-primary{transition:background .18s}

}
</style>"""


def gallery(zh,base):
    return _render(zh,base,True)


def project(zh,base):
    return _render(zh,base,False)


def _render(zh,base,is_gallery):
    def t(en,cn):
        return cn if zh else en
    studies=_studies(zh)
    page='gallery' if is_gallery else 'project'
    label=t('Concept gallery','概念画廊') if is_gallery else t('Project studies','庭院方案')
    cards=[]
    templates=[]
    for i,(slug,name,region,title,alt,pins,notes) in enumerate(studies,1):
        src=f'{base}assets/gardens/{slug}/{slug}.webp'
        image=f'<img src="{src}" alt="{escape(alt)}" width="1600" height="900">'
        thumb=image.replace(slug+".webp",slug+"-small.webp")
        cards.append(f'<a href="{page}.html?project={slug}">{thumb}<small>0{i} / {region}</small><h2>{name} ↗</h2></a>')
        links=''.join(f'<a href="{page}.html?project={s}"'+(' aria-current="page"' if s==slug else '')+f'><span class="wk-index">0{j}</span>{n}</a>' for j,(s,n,*_) in enumerate(studies,1))
        head=f'''<div class="wk-bar">
        <div><small>{label} &nbsp; / &nbsp; {region} &nbsp; · &nbsp; {t("Concept design","概念设计")}</small>
        <h1>{name}</h1></div><div class="wk-links">{links}</div></div>'''
        contact=f'<a class="wk-primary" href="consultation.html?project={slug}">{t("Discuss Your Project","咨询庭院项目")} ↗</a>'
        tour=f'<a class="wk-text" href="showroom.html?project={slug}">{t("Explore showroom","进入展厅")} ↗</a>'
        if slug!='red-hill':
            tour=f'<span class="wk-text">{t("3D tour · Coming soon","三维漫游 · 暂未开放")}</span>'
        if is_gallery:
            palette={
                'red-hill': [('Charred timber','炭化木','#75452c'),('Basalt','玄武岩','#706459'),('Dark coping','深色压顶石','#425455')],
                'mosman': [('Oxidised steel','氧化钢板','#b46336'),('Sawn stone','锯切石材','#cbc0aa'),('Eucalyptus canopy','桉树冠层','#7d905e')],
                'bondi': [('Timber battens','木格栅','#ad895e'),('Pale sandstone','浅色砂岩','#e2d2b9'),('Coastal grasses','滨海观赏草','#c5b37e')]
            }[slug]
            choices=''.join(f"""<button class="wk-choice" type="button" aria-pressed="false"><span class="wk-crop" aria-hidden="true"></span><span><span class="wk-index">0{j}</span>{n}</span></button>""" for j,(_,_,n,_) in enumerate(pins,1))
            dots=''.join(f'''<button type="button" class="wk-pin" aria-label="{n}" aria-pressed="false" data-surface="{palette[j-1][int(zh)]}" data-swatch="{palette[j-1][2]}" data-caption="{escape(note)}" style="left:{x}%;top:{y}%"><span>0{j}</span></button>''' for j,(x,y,n,note) in enumerate(pins,1))
            body=f'''<div class="wk-frame" role="group" aria-label="{t('Move with arrow keys, Home to centre','方向键移动视角，Home 键回正')}">{image}<canvas hidden aria-hidden="true"></canvas>{dots}
            <button type="button" class="wk-open" aria-label="{t('Full image','查看大图')}"><svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" fill="none" aria-hidden="true"><path d="M3 10V3H10 M14 3H21V10 M21 14V21H14 M10 21H3V14"/></svg></button></div>
            <div class="wk-tools" hidden>
              <span class="wk-help"></span><div class="wk-toolset">
              <button class="wk-motion" aria-pressed="false"></button>
              <label><input class="wk-gain" type="range" min="10" max="100" value="70" step="5" aria-label="{t('Depth intensity','景深强度')}"></label>
              <button class="wk-reset">{t('Re-centre','回正')}</button></div></div>
            <div class="wk-nav">{choices}</div>
            <div class="wk-note" aria-live="polite"><div><small>0{i} / 03 &nbsp; · &nbsp; {title}</small><h2></h2><div class="wk-material"><i></i><span></span></div></div><p></p><a class="wk-primary" href="project.html?project={slug}">{t('View project','方案详情')} ↗</a></div>
            <div class="wk-actions">{tour}<a class="wk-text" href="consultation.html?project={slug}">{t("Discuss Your Project","咨询庭院项目")} ↗</a></div>
            <dialog aria-label="{title}">{image}<p>{name} · {title} · {t('Concept design','概念设计')}</p><button class="wk-open" aria-label="{t('Close','关闭')}">×</button></dialog>'''
        else:
            sections=t(['The site','The design','Materials','In the garden'],['场地命题','设计回应','材料细节','置身庭院'])
            story=''.join(f'<section><small>0{j} / 04</small><h2>{h}</h2><p>{p}</p></section>' for j,(h,p) in enumerate(zip(sections,notes),1))
            swatches=''.join(f'<a href="gallery.html?project={slug}&amp;detail={j}">0{j} &nbsp;{n} ↗</a>' for j,(_,_,n,_) in enumerate(pins,1))
            body=f'''<div class="wk-editorial"><figure>{image}<figcaption><div class="wk-swatch">{swatches}</div></figcaption></figure>
            <div class="wk-copy"><h2 style="margin-bottom:28px;font-style:italic">{title}</h2>{story}</div></div>
            <div class="wk-actions wk-contact">{contact}{tour}<a class="wk-text" href="gallery.html?project={slug}">{t('Open gallery','进入画廊')} ↗</a></div>'''
        if not is_gallery and slug=='red-hill':
            names=t(['Poolside','Hearth','Pavilion'],['池畔','火塘','凉亭'])
            frames=''.join(f"""<a href="showroom.html?project=red-hill&amp;view={key}"><img loading="lazy" width="1152" height="648" src="{base}assets/gardens/red-hill/rh-{key}.webp" alt="{name}"><span>0{n} / {name} ↗</span></a>""" for n,(key,name) in enumerate(zip(['poolside','hearth','pavilion'],names),1))
            body+=f"""<section id="views"><small>{t('From the model · Cycles renders','模型实渲 · Cycles')}</small><h2>{t('Three views at dusk','暮色下的三个视角')}</h2>
            <p>{t('Select a view to open the live model at the same camera position.','选择一张渲染图，从同一机位进入实时模型。')}</p><div class="rh-frames">{frames}</div></section>"""
        templates.append(f'<template data-work="{slug}">{head}{body}</template>')
    extra='<style>'+(_GALLERY/'stage.css').read_text()+'</style>' if is_gallery else ''
    runtime=_SCRIPT
    if is_gallery:
        runtime+='\n'.join((_GALLERY/n).read_text() for n in ('planes.js','renderer.js','stage.js'))
    return _STYLE+extra+f'''<div class="esw {'wk-dark' if is_gallery else ''}" id="es-work">
    <div id="wk-root"><h1>{label}</h1><div class="wk-cardgrid">{''.join(cards)}</div></div>
    {''.join(templates)}</div>'''+runtime+'\n})();</script>'


_SCRIPT="""<script>
(()=>{
  const scope=document.getElementById('es-work');
  const params=new URLSearchParams(location.search);
  const id=params.get('project')||'red-hill';
  const tpl=Array.from(scope.querySelectorAll('template')).find(el=>el.dataset.work===id);
  if(!tpl)return;
  scope.querySelector('#wk-root').replaceChildren(tpl.content.cloneNode(true));
  document.title=scope.querySelector('h1').textContent+' · '+document.title;
  const frame=scope.querySelector('.wk-frame');
  if(!frame)return;
  const pins=Array.from(frame.querySelectorAll('.wk-pin'));
"""
