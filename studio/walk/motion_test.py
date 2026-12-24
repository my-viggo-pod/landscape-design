"""Verify local motion without moving the camera and check render lifecycle."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

site=Path(__file__).resolve().parents[1]/'release'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=b.new_page(viewport={'width':640,'height':800})
    page.set_default_timeout(30000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("""
    window.framesDrawn=0;
    const old=WebGL2RenderingContext.prototype.drawArrays;
    WebGL2RenderingContext.prototype.drawArrays=function(...args){
     old.apply(this,args);
     if(!this.canvas.closest('.walk-tour'))return;
     window.framesDrawn++;
     if(window.sample){
      const data=new Uint8Array(this.drawingBufferWidth*this.drawingBufferHeight*4);
      this.readPixels(0,0,this.drawingBufferWidth,this.drawingBufferHeight,this.RGBA,this.UNSIGNED_BYTE,data);
      if(window.first){
       let changes=0;
       for(let i=0;i<data.length;i+=4)if(Math.abs(data[i+1]-first[i+1])>1)changes++;
       window.delta=changes/(data.length/4);
      }
      window.first=data;window.sample=false;
     }
    }
    """)
    for slug,stop in [('red-hill',2),('mosman',3),('bondi',1)]:
        page.goto((site/'zh/index.html').as_uri()+'?project='+slug)
        page.locator(f'.hero [data-stop="{stop}"]').click()
        page.locator('.weather[aria-pressed=true]').wait_for()
        page.mouse.move(1,1)
        page.wait_for_timeout(1050)
        for _ in range(2):
            page.evaluate('window.sample=true')
            page.wait_for_function('!window.sample')
            page.wait_for_timeout(450)
        fraction=page.evaluate('window.delta')
        assert .0001<fraction<.8,(slug,fraction)
        page.locator('.weather').click()
        page.wait_for_timeout(500)
        before=page.evaluate('framesDrawn')
        page.wait_for_timeout(400)
        assert page.evaluate('framesDrawn')==before
        page.locator('.weather').click()
        page.wait_for_function('n=>framesDrawn>n+1',arg=before)
        page.emulate_media(reduced_motion='reduce')
        page.locator('.trail canvas').wait_for(state='hidden')
        page.locator('.leave').click()
        page.emulate_media(reduced_motion='no-preference')
        print(slug,round(fraction*100,2),'% of pixels changed, pause/resume and reduced motion passed',flush=True)
    assert not errors,errors
    b.close()
