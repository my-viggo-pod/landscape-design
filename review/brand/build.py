"""Generate two standalone, offline brand review sheets."""
from pathlib import Path
from math import sin, cos, tau
root = Path(__file__).parent
def illustration():
    lines = []
    for i in range(35):
        y = i * 14
        lines.append(f'<path d="M-20 {y} C160 {y-150} 260 {y+180} 410 {y-8} S650 {y-40} 760 {y-180}"/>')
    trees = []
    for x,y,r in [(160,135,62),(88,236,41),(197,359,58),(464,95,45),(535,162,69),(501,346,36),(105,338,27),(603,338,55)]:
        for k in range(4):
            pts=[]
            for i in range(144):
                a=i*tau/144
                d=r*(.9-.15*k+.075*sin(13*a+x)+.04*sin(31*a+y)+.09*cos(5*a+k))
                pts.append(f'{x+d*cos(a):.1f},{y+d*sin(a):.1f}')
            trees.append('<polygon points="'+' '.join(pts)+'"/>')
        trees.append(f'<circle cx="{x}" cy="{y}" r="3" fill="currentColor"/>')
    return f'''<svg viewBox="0 0 680 460" aria-hidden="true" fill="none" stroke="currentColor">
    <defs><pattern width="7" height="7" id="slats" patternUnits="userSpaceOnUse"><path d="M0 0V7" stroke="currentColor" opacity=".65"/></pattern></defs>
    <g opacity=".22">{''.join(lines)}</g>
    <g transform="rotate(-12 340 230)" fill="var(--pine)" stroke-width="1.4">
    <path d="M180 119H405V195H552V341H262V249H180Z"/>
    <path d="M191 130H394V238H191Z" fill="url(#slats)"/>
    <path d="M273 249H394V330H273Z M405 206H541V330H405Z"/>
    <rect x="416" y="218" width="114" height="101" fill="#41625b"/>
    <path d="M273 259H394M273 269H394M273 279H394M273 289H394M273 299H394M273 309H394M273 319H394"/>
    <circle cx="334" cy="290" r="33"/><circle cx="334" cy="290" r="14" fill="var(--brass)"/>
    </g><g stroke-width=".95" fill="var(--pine)">{''.join(trees)}</g>
    <path d="M620 78V32l-7 17 7-4 7 4-7-17" /><text x="615" y="23" stroke="none" fill="currentColor" font-size="14">N</text></svg>'''
mark='<svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 6H28M10 6V42M5 42H25M10 24H23M41 15C41 -4 12 8 25 20C29 24 44 25 41 35C39 44 24 45 21 34"/></svg>'
def page(zh):
    def t(a,b):return b if zh else a
    return f'''<!DOCTYPE html><html lang="{t('en-AU','zh-CN')}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Eucalyptus &amp; Stone · {t('Brand study','品牌样张')}</title>
<style>
*{{box-sizing:border-box}}body{{margin:0;--pine:#152e27;--paper:#f4f0e6;--brass:#e1b785;background:var(--paper);color:var(--pine);font:16px/1.55 Arial,sans-serif}}header,footer,.row,nav,.logo{{display:flex;align-items:center;justify-content:space-between;gap:16px}}header,footer,main{{padding:0 6vw}}header{{height:94px}}.logo{{font:clamp(18px,2vw,30px) Georgia,serif;letter-spacing:-.04em;gap:10px}}.logo svg{{width:43px}}small,a,label,button{{font:12px/1.45 monospace;letter-spacing:.09em;text-transform:uppercase}}a{{color:inherit;text-underline-offset:6px;padding:12px 0}}main{{display:grid;grid-template-columns:43% 57%;min-height:64vh;align-items:center;background:var(--pine);color:var(--paper);padding-block:52px}}main small,figure{{color:var(--brass)}}h1{{font:normal clamp(55px,6.7vw,120px)/.98 Georgia,serif;letter-spacing:-.058em;margin:.46em 0 .35em}}i{{color:var(--brass)}}:lang(zh-CN) h1{{font-size:clamp(40px,5.6vw,88px);line-height:1.2;letter-spacing:.02em}}p{{max-width:39ch;color:#d0d9ce;margin:0 0 32px}}button{{background:var(--brass);color:#152e27;border:none;padding:16px 21px;cursor:pointer}}button:hover{{background:white}}button:focus-visible,a:focus-visible{{outline:3px solid #ba7034;outline-offset:4px}}figure{{margin:0 0 0 3vw}}figure svg{{width:100%;display:block}}figcaption{{border-top:1px solid #958765;padding-top:16px}}footer{{padding-block:36px;flex-wrap:wrap}}.chip{{display:inline-block;width:24px;height:24px;vertical-align:middle;margin-right:8px;border:1px solid #152e2730}}dialog{{color:var(--pine);background:var(--paper);max-width:min(440px,90vw);padding:36px;border:0}}dialog::backdrop{{background:#071a15bd}}dialog p{{color:inherit}}h2{{font:34px Georgia,serif;margin-top:0}}@media(max-width:780px){{main{{grid-template-columns:1fr;padding-block:38px}}header{{height:74px}}header small{{display:none}}figure{{margin:28px 0 0}}footer{{gap:14px}}small{{font-size:10px}}.logo svg{{width:33px}}}}
</style>
<header><div class="logo">{mark} Eucalyptus &amp; Stone</div><nav><small>{t('Identity study','品牌设计')} · 01</small><a href="{t('zh/index.html','../index.html')}">{t('中文','EN')}</a></nav></header>
<main><section><small>01 &nbsp; / &nbsp; Red Hill · {t('Concept design','概念设计')}</small>
<h1>{t('A clearing<br>','林间空地，<br>')}<i>{t('at dusk.','暮色初临。')}</i></h1>
<p>{t('A timber pavilion opens to a sunken hearth. Across the water, the last light catches the trunks of the gums.','木亭向下沉式火塘敞开。水池另一侧，最后一束暮光落在桉树的树干上。')}</p>
<button onclick="document.querySelector('dialog').showModal()">{t('Discuss Your Project','咨询庭院项目')} &nbsp; ↗</button></section>
<figure>{illustration()}<figcaption class="row"><small>{t('Pavilion · Hearth · Pool','木亭 · 火塘 · 水池')}</small><small>{t('Concept plan · NTS','概念平面图 · 非比例')}</small></figcaption></figure></main>
<footer><small>{t('Material palette','材质色板')}</small>
{''.join(f'<small><span class="chip" style="background:{c}"></span>{name} · {c}</small>' for c,name in zip(['#152E27','#F4F0E6','#E1B785'],t(['Gum','Limestone','Brass'],['桉绿','石灰白','黄铜'])))}</footer>
<dialog aria-labelledby="head"><h2 id="head">{t('Project enquiry','项目咨询')}</h2><p>{t('Concept preview only. This studio is fictional. No bookings or payments are accepted, and no details are collected.','这是虚构品牌的设计样张。此处不收集信息，不接受预约或付款。')}</p><form method="dialog"><button>{t('Back to Red Hill','返回庭院')}</button></form></dialog></html>'''
for zh in (True,False):
    (root/('zh/index.html' if zh else 'index.html')).write_text(page(zh))
