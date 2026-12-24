"""Serve deploy under its project prefix. Test both languages and real browser engines."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from urllib.parse import urlsplit
import os,json,xml.etree.ElementTree as ET

root=Path(__file__).resolve().parents[1]/'deploy'
urls=[e.text for e in ET.parse(root/'sitemap.xml').iter() if e.tag.endswith('}loc')]
assert len(set(urls))==14
prefix=urlsplit(urls[0]).path
class Handler(SimpleHTTPRequestHandler):
    def translate_path(self,path):
        if not path.startswith(prefix):return str(root/'missing')
        return super().translate_path('/'+path[len(prefix):])
    def log_message(self,*args):pass
    def __init__(self,*a,**kw):super().__init__(*a,directory=root,**kw)

with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    host=f'http://127.0.0.1:{server.server_port}'+prefix
    for name in ['chromium','firefox','webkit']:
        engine=getattr(pw,name)
        b=engine.launch(executable_path=os.environ.get('CHROMIUM') if name=='chromium' else engine.executable_path)
        page=b.new_page(reduced_motion='reduce')
        page.set_default_timeout(45000)
        errors=[]; seen=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('response',lambda r:errors.append((r.url,r.status)) if r.status>=400 else None)
        page.on('request',lambda r:seen.append(r.url))
        for lang,w,h in [('',390,844),('zh/',1440,900)]:
            page.set_viewport_size({'width':w,'height':h})
            seen.clear()
            page.goto(host+lang)
            page.wait_for_timeout(300)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert page.locator('link[rel=canonical]').get_attribute('href')==urls[0]+lang
            assert json.loads(page.locator('[type="application/ld+json"]').inner_text())['url']==urls[0]+lang
            assert not any('walk/' in r or '.texture.js' in r or 'walk-runtime' in r for r in seen)
            print(name,b.version,lang or 'en',page.locator('.hero img').evaluate('e=>e.currentSrc'),flush=True)
            for slug in ['red-hill','mosman','bondi']:
                page.wait_for_function("slug=>document.querySelector('.hero img').currentSrc.includes(slug)&&document.querySelector('.hero img').naturalWidth>0",arg=slug)
                assert page.locator('.hero .walk-pin:visible').count()==4
                page.locator('.hero .walk-pin').first.click()
                page.wait_for_function("()=>document.querySelector('.trail img')?.naturalWidth>0")
                if page.locator('.guide').is_hidden():page.locator('.map-switch').click()
                page.locator('.onward').click()
                page.wait_for_function("()=>document.querySelector('.guide-top').innerText.includes('2 / 4')")
                page.locator('.leave').click()
                page.wait_for_selector('.walk-tour',state='detached')
                page.locator('.steps button').last.click()
            page.locator('.brief [name=priority]').select_option('pool')
            page.locator('.brief button').click()
            page.wait_for_selector('.sheet select')
            assert page.locator('.sheet select').nth(1).input_value()=='pool'
            page.locator('.sheet button[type=submit]').click()
            assert page.locator('.result').is_visible()
            page.goto(host+lang+'engineering.html')
            page.locator('[data-fold]').click()
            page.wait_for_function("document.querySelector('.axSlider input').value==='0'")
            page.goto(host+lang+'showroom.html?project=bondi')
            assert page.locator('.gmScene canvas').is_visible() or page.locator('.gmScene img').is_visible()
            print('3D' if page.locator('.gmScene canvas').is_visible() else 'still fallback',flush=True)
        b.close()
        assert not errors,errors
        print(name,'passed',flush=True)
