"""Generate self-contained static entries; serve or open dist/index.html."""
from pathlib import Path
from base64 import b64encode
from shutil import copytree
from json import dumps
from engineering import engineering
from showroom import showroom
from enquiry import consultation, visualiser
from works import gallery,project
root=Path(__file__).parent.resolve()
out=root/'dist'
mark='<svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 6H28M10 6V42M5 42H25M10 24H23M41 15C41 -4 12 8 25 20C39 30 44 25 41 35C39 44 24 45 21 34"/></svg>'
names=['Red Hill','Mosman','Bondi']
slugs=['red-hill','mosman','bondi']
def home(zh,base):
    def t(a,b):return b if zh else a
    headlines=t(['Gardens for<br><i>slow evenings.</i>','A hillside<br><i>in layers.</i>','A softer<br><i>shoreline.</i>'],['暮色渐深，<br><i>庭院正好。</i>','拾级而上，<br><i>望见海湾。</i>','沿着水岸，<br><i>慢下来。</i>'])
    desc=t(['A timber pavilion, a sunken hearth and the last of the light on the water.','Stone steps thread through native grasses, opening a view across Sydney Harbour.','A curved pool edge makes room for planting between the terrace and the sea.'],['木亭下，火塘边，水面还留着最后一缕天光。','石阶穿过草丛，层层展开悉尼港的风景。','水池的弧线为露台与海岸之间的植物留出空间。'])
    styles=t(['Woodland retreat','Harbour terraces','Coastal courtyard'],['林间庭院','海湾坡地','滨海小院'])
    cards=''.join(f'<a href="project.html?project={s}"><img loading="lazy" src="{base}assets/{s}-small.webp" alt="{styles[i]}"><span class="eyebrow">0{i+1} / {styles[i]}</span><h3>{names[i]} ↗</h3></a>' for i,s in enumerate(slugs))
    return f'''<section class="hero" aria-label="{t('Featured concepts','精选概念方案')}">
    <img src="{base}assets/red-hill.webp" alt="{styles[0]}" fetchpriority="high">
    <div aria-live="polite"><span class="eyebrow">{t('Australian landscape design','澳洲庭院设计')}</span>
    <h1>{headlines[0]}</h1><p>{desc[0]}</p></div>
    <div><a class="primary" href="consultation.html?project=red-hill">{t('Discuss Your Project','咨询庭院项目')} <span>↗</span></a></div>
    <div class="heroNote"><a href="project.html?project=red-hill"><span>Red Hill</span> · {t('Concept design','概念方案')} ↗</a>
    <div class="steps" hidden><span class="counter">01 / 03</span><button aria-label="{t('Previous garden','上一座庭院')}">←</button><button aria-label="{t('Next garden','下一座庭院')}">→</button></div></div></section>
    <section class="intro"><span class="eyebrow">{t('Selected gardens','精选庭院')} &nbsp; / &nbsp; 01—03</span>
    <div><h2>{t('Three gardens shaped by <i>the land.</i>','三座庭院，<i>因地而生。</i>')}</h2>
    <p>{t('A clearing in the gums, a steep harbour slope, a pocket of coast. Explore how shade, water and stone give each garden a different rhythm.','从桉树林间的空地到海港旁的陡坡，再到海边的一方小院。看看光影、流水和石材怎样改变庭院的节奏。')}</p></div></section>
    <section class="studies">{cards}</section>
    <section class="portal"><a href="showroom.html"><img src="{base}assets/red-hill-small.webp" alt="" loading="lazy"><span class="eyebrow">{t('01 / Interactive model','01 / 交互模型')}</span><h2>{t('Walk the garden','漫游庭院')} ↗</h2></a>
    <a href="engineering.html"><img src="{base}assets/mosman-small.webp" alt="" loading="lazy"><span class="eyebrow">{t('02 / Construction study','02 / 构造研究')}</span><h2>{t('Beneath the surface','探索地面之下')} ↗</h2></a></section>
    <section class="last"><div class="eyebrow">{t('Your garden','你的庭院')}</div><div><h2>{t('Where would you begin?','想从哪里开始？')}</h2>
    <p>{t('Compare planting and material palettes, then sketch out a project brief. This concept studio keeps your selections on this page.','对比植物与材质组合，试着整理一份庭院需求。这里是概念演示，选择仅在当前页面使用。')}</p>
    <a class="browse" href="visualiser.html">{t('Compare designs','对比方案')} ↗</a><a class="primary" href="consultation.html">{t('Discuss Your Project','咨询庭院项目')} ↗</a></div></section>
    <script>
    (()=>{{
    const items={dumps(list(zip(slugs,names,headlines,desc,styles)),ensure_ascii=False)},q=s=>document.querySelector('.hero '+s);
    let i=0;
    function change(d){{
      i=(i+3+d)%3;
      const [slug,name,title,copy,alt]=items[i];
      q('img').src='{base}assets/'+slug+'.webp';q('img').alt=alt;
      q('h1').innerHTML=title;q('p').textContent=copy;q('.heroNote a span').textContent=name;
      q('.counter').textContent='0'+(i+1)+' / 03';
      for(const a of document.querySelectorAll('.hero a, .site a[hreflang]'))a.search='?project='+slug;
    }}
    q('.steps').hidden=false;
    q('.steps button').onclick=()=>change(-1);q('.steps button:last-child').onclick=()=>change(1);
    i=items.findIndex(p=>p[0]===new URLSearchParams(location.search).get('project'));if(i>0)change(0);else i=0;
    }})();</script>'''
pages={'index':home,'gallery':gallery,'project':project,'showroom':showroom,'engineering':engineering,'visualiser':visualiser,'consultation':consultation}
def render(page,zh):
    def t(a,b):return b if zh else a
    base='../' if zh else ''
    tour=page in ('index','gallery')
    css='<style>'+(root/'walk/entry.css').read_text()+'</style>' if tour else ''
    js='<script>'+(root/'walk/entry.js').read_text()+'</script>' if tour else ''
    titles=dict(zip(pages,t(['Landscape design','Gallery','Projects','3D tour','Construction','Design ideas','Discuss Your Project'],['庭院设计','画廊','项目','三维漫游','工程拆解','设计灵感','咨询庭院项目'])))
    def links(keys):
        return ''.join('<a '+('aria-current="page" ' if k==page else '')+f'href="{k}.html">{titles[k]}</a>' for k in keys)
    lang=t('en-AU','zh-CN')
    other=t('zh-CN','en-AU')
    brand=f'<a class="wordmark" href="index.html">{mark} Eucalyptus &amp; Stone</a>'
    return f'''<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>{titles[page]} · Eucalyptus &amp; Stone</title>
<link rel="icon" href="{base}assets/icon.svg"><link rel="stylesheet" href="{base}assets/base.css"></head>
<body class="{'home' if page=='index' else 'inner'}">
<header class="site">{brand}<nav>{links(['project','gallery','showroom','engineering'])}</nav>
<div class="tools"><a href="{t('zh/','../')}{page}.html" hreflang="{other}">{t('中文','EN')}</a>
<a class="book" href="consultation.html">{t('Enquire','咨询')} ↗</a><details><summary aria-label="{t('Menu','菜单')}">☰</summary><nav>{links(pages)}</nav></details></div></header>
<script>(()=>{{let s=new URLSearchParams(location.search).get('project');if(['red-hill','mosman','bondi'].includes(s))document.querySelectorAll('.site a:not(.wordmark)').forEach(a=>a.search='?project='+s)}})()</script>
{css}<main>{pages[page](zh,base)}</main>
<footer class="end">{brand}<nav>{links(['gallery','visualiser','consultation'])}</nav><small>{t("Fictional studio · AI-generated concept imagery · No bookings or payments","虚构工作室 · AI 生成的概念图 · 不接受预约或付款")}</small></footer>{js}</body></html>'''
arrow='<svg aria-hidden="true" style="width:.9em;height:.9em;vertical-align:-.07em;display:inline-block" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M2 14 14 2M3 2h11v11"/></svg>'
if __name__=='__main__':
    copytree(root/'assets',out/'assets',dirs_exist_ok=True)
    (out/'assets/base.css').write_text((root/'base.css').read_text()+'\n.steps[hidden]{display:none}')
    (out/'assets/icon.svg').write_text(mark.replace('aria-hidden="true"','xmlns="http://www.w3.org/2000/svg"').replace('currentColor','#aa753a'))
    # file:// browsers require an origin-clean image for WebGL texture upload.
    for slug in slugs:
        packed=b64encode((out/'assets'/(slug+'.webp')).read_bytes()).decode('ascii')
        (out/'assets'/(slug+'.texture.js')).write_text('window.gardenTexture="data:image/webp;base64,'+packed+'";')
    files=['gallery/planes.js','gallery/renderer.js','walk/routes.js','walk/atmosphere.js','walk/guide.js','walk/runtime.js']
    runtime='\n'.join((root/f).read_text() for f in files)
    sheet=dumps((root/'walk/runtime.css').read_text())
    (out/'assets/walk-runtime.js').write_text('(()=>{const sheet='+sheet+';\n'+runtime+'\n})();')
    for slug in slugs:
        for i in range(5):
            key=f'{slug}-{i}'
            photo=root/'assets'/(f'walk/{key}.webp' if i else f'{slug}.webp')
            packed=b64encode(photo.read_bytes()).decode('ascii')
            (out/'assets/walk'/(key+'.js')).write_text(f'window.walkImages["{key}"]="data:image/webp;base64,{packed}";')
    (out/'zh').mkdir(exist_ok=True)
    for zh in (False,True):
        for name in pages:
            (out/('zh' if zh else '')/(name+'.html')).write_text(render(name,zh).replace('↗',arrow))
