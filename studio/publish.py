"""Generate a project-path-aware deployment without modifying the offline preview."""
import json, os, shutil
from pathlib import Path
from urllib.parse import urlsplit
from html import escape

descriptions={
'index':('Explore three Australian landscape design concepts, step through garden viewpoints, try materials in 3D and create a sample brief.', '探索三座澳洲概念庭院，沿不同机位漫游，在三维模型中试选铺装和植物，并整理示例庭院需求。'),
'project':('Discover the planting, materials and spatial ideas behind the Red Hill, Mosman and Bondi concept gardens.', '了解 Red Hill、Mosman 与 Bondi 三座庭院的设计思路、种植层次和材料选择。'),
'gallery':('Explore pool edges, stone terraces and timber pavilions in an interactive gallery of Australian garden concepts.', '在交互画廊中走近水池、砂岩台阶与木亭，查看三座概念庭院的景观细节。'),
'showroom':('Experiment with paving, planting, weather and daylight in three interactive garden models. Compare each design with an illustrative starting site.', '在三座庭院的三维模型中切换铺装、植物、季节、天气和日照，对比模拟原场地与设计方案。'),
'engineering':('Explore the nine layers of the Red Hill concept garden, from drainage and irrigation to paving, shade and planting.', '拆解 Red Hill 庭院的九层构造，逐层查看排水、灌溉、铺装、遮阳与种植。'),
'visualiser':('Compare woodland, hillside and coastal garden concepts and choose a reference for your sample brief.', '并排对比林间庭院、海港坡地与海岸小院，选择适合您的设计参考。'),
'consultation':('Prepare a sample garden brief with a reference design, priorities and a budget range. This demonstration does not take bookings.', '选择参考庭院、主要需求和预算区间，在本地预览庭院需求摘要。演示页不接收预约。')
}

def deploy():
    root=Path(__file__).resolve().parent
    base=os.environ.get('SITE_URL','https://my-viggo-pod.github.io/landscape-design/').rstrip('/')+'/'
    url=urlsplit(base)
    if url.scheme!='https' or not url.hostname or url.query or url.fragment or url.username or escape(base)!=base:
        raise ValueError('SITE_URL must be an HTTPS site root with no query or fragment')
    out=root/'deploy'
    if out.exists(): shutil.rmtree(out)
    shutil.copytree(root/'release',out)
    # HTTP can load same-origin photos directly. Keep the offline fallback in release.
    for script in (out/'assets').glob('*.texture.js'): script.unlink()
    for pack in (out/'assets/walk').glob('*.js'): pack.unlink()
    shutil.copytree(root/'assets/walk',out/'assets/walk',dirs_exist_ok=True)
    runtime=out/'assets/walk-runtime.js'
    code=runtime.read_text()
    start=code.index('// offline packs start')
    end=code.index('// offline packs end')
    runtime.write_text(code[:start]+"""function photo(base,key){
 return base+(key.endsWith('-0')?key.slice(0,-2):'walk/'+key)+'.webp';
}
"""+code[end:])
    urls=[]
    for name,pair in descriptions.items():
        path='' if name=='index' else name+'.html'
        for lang,folder,desc in zip(('en-AU','zh-CN'),('','zh/'),pair):
            current=base+folder+path
            urls.append(current)
            page=out/folder/(name+'.html')
            html=page.read_text()
            title=html.split('<title>')[1].split('</title>')[0]
            data={'@context':'https://schema.org','@type':'WebPage','name':title.replace('&amp;','&'),'inLanguage':lang,
                  'url':current,'description':desc,'isPartOf':{'@type':'WebSite','name':'Eucalyptus & Stone','url':base}}
            extra=f'''<link rel="canonical" href="{current}">
<link rel="alternate" hreflang="en-AU" href="{base}{path}">
<link rel="alternate" hreflang="zh-CN" href="{base}zh/{path}">
<link rel="alternate" hreflang="x-default" href="{base}{path}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{escape(desc)}">
<meta property="og:type" content="website"><meta property="og:url" content="{current}">
<meta property="og:image" content="{base}assets/red-hill.webp">
<script type="application/ld+json">{json.dumps(data,ensure_ascii=False)}</script>'''
            assert 'name="robots" content="noindex"' in html
            page.write_text(html.replace('<meta name="robots" content="noindex">',extra))
    (out/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
        ''.join('<url><loc>'+escape(u)+'</loc></url>\n' for u in urls)+'</urlset>\n')
    (out/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n')
    (out/'.nojekyll').touch()
    print('Deployment ready at',out,'for',base)

if __name__=='__main__':deploy()
