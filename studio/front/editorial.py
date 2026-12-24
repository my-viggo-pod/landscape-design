from pathlib import Path
from engineering import _layers

folder=Path(__file__).parent

def diagram():
    # Reuse the engineering page's geometry. Remove the small aggregate flecks.
    import re
    offsets=[0,18,29,37,43,56,62,62,62]
    layers=''.join(f'<g transform="translate(0 {493-offsets[i]-41*i})">{shape}</g>' for i,shape in enumerate(_layers()))
    layers=re.sub('<circle [^>]*r=".7" [^>]*/>', '',layers)
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 -14 490 660" stroke="#19291f" stroke-width="1" stroke-linejoin="round"><path d="M278 24V500 M133 78V551 M468 89V566 M322 119V603" stroke="#ccba9b" stroke-opacity=".58" stroke-dasharray="4 5" fill="none"/>'+layers+'</svg>'

def sections(t,base,slugs,names,styles):
    def defer(src,alt='',w=1152,h=648):
        image=f'<img src="{base}assets/{src}" width="{w}" height="{h}" alt="{alt}" decoding="async">'
        return f'<template data-photo>{image}</template><noscript>{image}</noscript>'
    notes=t([
        'A sunken seat gathers everyone around the fire. Across the pool, the pavilion catches the last light.',
        'A series of short flights turns a steep climb into a walk with pauses for the harbour view.',
        'The pool curves around a sheltered terrace. Low grasses leave the horizon open.'
    ],[
        '沿着水边走下几级台阶，便能围着火塘坐下。隔着池水，木亭里亮起了灯。',
        '长坡分成几段短阶。在桉树下的平台停一停，正好望见海港。',
        '泳池顺着露台转弯，池边的草丛低低铺开，留出一整片海景。'])
    palettes=t(['Spotted gum · Basalt · Eucalypts','Weathering steel · Sandstone · Native grasses','Limestone · Timber · Coastal grasses'],
               ['桉木 · 玄武岩 · 桉树','耐候钢 · 砂岩 · 本土观赏草','石灰岩 · 木材 · 海边的观赏草'])
    colours=['#8a5939 #514b44 #63684e','#a4502b #cbb08c #768151','#e4d4b4 #997754 #9a9d69']
    cards=''
    for i,(slug,name) in enumerate(zip(slugs,names)):
        swatches=''.join(f'<b style="background:{col}"></b>' for col in colours[i].split())
        cards+=f'''<article class="folio">
        <a class="plate" href="project.html?project={slug}" aria-label="{t('Explore','探索')} {name}">
          {defer('gardens/'+slug+'/'+slug+'-small.webp',styles[i],680,383)}
          <span aria-hidden="true">↗</span></a>
        <div class="folio-copy"><small>0{i+1} &nbsp; / &nbsp; {styles[i]}</small>
          <h3><a href="project.html?project={slug}">{name}</a></h3><p>{notes[i]}</p>
          <div class="palette"><span aria-hidden="true">{swatches}</span>{palettes[i]}</div>
          <a class="fine" href="gallery.html?project={slug}">{t('View details','查看景观细节')} ↗</a>
        </div></article>'''
    choices=t(['Outdoor dining','Easier access','Shade & privacy','A pool','Easy-care planting'],['户外聚餐','走路更方便','遮阳与私密性','泳池休息区','好打理的植物'])
    options=''.join(f'<option value="{key}">{label}</option>' for key,label in zip(['gather','level','shade','pool','plant'],choices))
    gardens=''.join(f'<option value="{s}">{n}</option>' for s,n in zip(slugs,names))
    return f'''
    <section class="collection" id="gardens" aria-labelledby="collection-title">
      <div class="spread"><div><small>{t('Selected gardens','精选庭院')} &nbsp; / &nbsp; 01—03</small>
      <h2 id="collection-title">{t('Three gardens,<br><i>three landscapes.</i>','三座庭院，<br><i>三种风景。</i>')}</h2></div>
      <div><p>{t('Where would you sit at dusk? In a clearing among the gums, on a terrace above the harbour or at the edge of a coastal pool?', '黄昏时，您想在哪里坐一会儿？是桉树林中的火塘边，能望见海港的坡地露台，还是海风吹过的泳池边？')}</p>
      <a class="fine" href="visualiser.html">{t('Compare all three','并排对比三座庭院')} ↗</a></div></div>
      <div class="folios">{cards}</div>
    </section>
    <section class="workbench" aria-labelledby="bench-title">
      <small>{t('Interactive studies','互动体验')} &nbsp; / &nbsp; Red Hill</small>
      <h2 id="bench-title">{t('From light to <i>layers.</i>','从光影到<i>构造。</i>')}</h2>
      <div class="bench-grid">
       <a href="showroom.html?project=red-hill"><div class="model-photo">{defer('gardens/red-hill/rh-poolside.webp')}</div>
       <h3>{t('Explore in 3D','走进三维庭院')} ↗</h3><p>{t('Move through the pavilion, try different finishes and change the time of day.','走入木亭，换换地面材料，观察一天中的光线变化。')}</p></a>
       <a href="engineering.html"><div class="drawing">{defer('layers.svg','',490,660)}</div>
       <h3>{t('Inside the build','拆解九层构造')} ↗</h3><p>{t('Separate the nine layers, from the ground beneath the paving to the tree canopy.','逐层查看铺装下的基层、管线和头顶的树冠。')}</p></a>
      </div>
    </section>
    <section class="brief" id="brief" aria-labelledby="brief-title">
      <div><small>{t('Your garden','您的庭院')}</small><h2 id="brief-title">{t('What would you<br><i>make room for?</i>','您想为庭院<br><i>添些什么？</i>')}</h2>
      <p>{t('Choose a reference garden and a priority to start a sample brief. You can change both on the next page. Nothing is sent.','选一座参考庭院和一项主要需求，下一页还可以修改。这里只生成示例摘要，不会提交资料。')}</p></div>
      <form action="consultation.html" method="get">
      <label>{t('Reference garden','参考庭院')}<select name="project"><option value="">{t('Undecided','暂未决定')}</option>{gardens}</select></label>
      <label>{t('Main priority','最想改善的地方')}<select name="priority"><option value="">{t('Open to ideas','暂未决定')}</option>{options}</select></label>
      <button type="submit" class="primary">{t('Start my brief','整理庭院需求')} ↗</button></form>
    </section>'''
