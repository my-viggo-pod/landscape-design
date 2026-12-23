"""Local HTTP test with WebGL sampling probes at the corners of each garden."""
import os
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
directory=Path(__file__).resolve().parents[1]/'release'
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass
with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=directory)) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1360,'height':974})
    page.set_default_timeout(30000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.on('request',lambda r:errors.append(r.url) if '.texture.js' in r.url else None)
    page.add_init_script("""const original=WebGL2RenderingContext.prototype.uniform2f;
        WebGL2RenderingContext.prototype.uniform2f=function(l,x,y){
          window.lastShift=[x,y];return original.call(this,l,x,y)
        }""")
    for slug in ['red-hill','mosman','bondi']:
        page.goto(f'http://127.0.0.1:{srv.server_port}/zh/gallery.html?project={slug}')
        page.wait_for_selector('canvas:visible')
        if slug=='red-hill' and os.getenv('CAPTURE'):
            page.screenshot(path=os.getenv('CAPTURE'),full_page=True,type='jpeg',quality=89)
        page.locator('.wk-gain').press('End')
        screen=page.locator('.wk-frame').bounding_box()
        for x,y in [(1,1),(-1,1),(-1,-1),(1,-1)]:
            page.mouse.move(screen['x']+(.5+.48*x)*screen['width'],screen['y']+(.5+.48*y)*screen['height'])
            page.wait_for_function('([x,y])=>lastShift[0]*x>.016 && lastShift[1]*y>.012',arg=[x,y])
            result=page.evaluate("""()=>{
              const c=document.querySelector('canvas'),r=c.getBoundingClientRect();
              const inside=[...document.querySelectorAll('.wk-pin')].every(p=>{
                const t=p.getBoundingClientRect();
                return t.left>=r.left&&t.right<=r.right&&t.top>=r.top&&t.bottom<=r.bottom
              });
              return [inside, c.getContext('webgl2').getError(),lastShift]
            }""")
            assert result[0] and result[1]==0
            assert abs(result[2][0])<.019 and abs(result[2][1])<.015
        print(slug,'max strength, four corner offsets and pin bounds passed')
    assert not errors,errors
    browser.close()
    srv.shutdown()
