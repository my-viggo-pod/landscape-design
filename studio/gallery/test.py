"""Browser regression tests for the standalone V4 gallery."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url=(Path(__file__).resolve().parents[1]/'release'/'gallery.html').as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    errors=[]
    for k,slug in enumerate(['red-hill','mosman','bondi']):
        page=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.set_default_timeout(15000)
        seen=[]
        page.on('request',lambda req:seen.append(req.url))
        page.goto(url+'?project='+slug)
        page.wait_for_selector('canvas:visible')
        assert [r.split('/')[-1] for r in seen if r.endswith('.texture.js')]==[slug+'.texture.js']
        assert not any(r.startswith('http') for r in seen)
        assert not any(r.endswith('/'+other+'.webp') for r in seen for other in ['red-hill','mosman','bondi'] if slug!=other)
        f=page.locator('.wk-frame')
        pos=f.bounding_box()
        def left():
            return page.locator('.wk-pin').first.evaluate("p=>parseFloat(p.style.left)")
        start=left()
        touch=page.context.new_cdp_session(page)
        def finger(event,x):
            p={'x':pos['x']+pos['width']*x,'y':pos['y']+pos['height']*.32}
            touch.send('Input.dispatchTouchEvent',{'type':event,'touchPoints':[] if event=='touchEnd' else [p]})
        finger('touchStart',.3)
        if k:
            finger('touchMove',.57)
            page.wait_for_timeout(180)
        finger('touchMove',.66)
        if k: page.wait_for_timeout(200)
        finger('touchEnd',.66)
        page.wait_for_timeout(400)
        assert abs(start-left())>.05,(start,left())
        page.locator('.wk-reset').tap()
        page.wait_for_timeout(300)
        assert abs(start-left())<.01,(start,left())
        for n in range(3):
            button=page.locator('.wk-choice').nth(n)
            button.tap()
            assert page.locator('.wk-pin').nth(n).get_attribute('aria-pressed')=='true'
            assert page.locator('.wk-material span').inner_text()
            if slug=='red-hill':
                assert 'view='+['pavilion','hearth','poolside'][n] in page.locator('.wk-actions a').first.get_attribute('href')
            assert 'detail='+str(n+1) in page.locator('a[hreflang]').get_attribute('href')
        page.locator('.wk-frame .wk-open').tap()
        assert page.locator('dialog').is_visible()
        page.keyboard.press('Escape')
        assert not page.locator('dialog').is_visible()
        page.locator('.wk-motion').tap()
        assert page.locator('canvas').is_hidden()
        page.locator('.wk-motion').tap()
        page.wait_for_selector('canvas:visible')
        assert page.locator('canvas').evaluate("c=>c.getContext('webgl2').getError()")==0
        page.locator('a[hreflang]').tap()
        page.wait_for_selector('canvas:visible')
        assert page.locator('html').get_attribute('lang')=='zh-CN'
        assert page.locator('.wk-pin').last.get_attribute('aria-pressed')=='true'
        print(slug,'touch, toggles, details, language, fullscreen passed')
        page.close()
    page=browser.new_page(reduced_motion='reduce')
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(url)
    assert page.locator('canvas').is_hidden()
    assert page.locator('.wk-motion').get_attribute('aria-pressed')=='false'
    page.locator('.wk-motion').click()
    page.wait_for_selector('canvas:visible')
    page.locator('.wk-frame').press('ArrowLeft')
    page.locator('.wk-frame').press('Home')
    page.emulate_media(reduced_motion='no-preference')
    page.add_init_script("HTMLCanvasElement.prototype.getContext=()=>null")
    page.goto(url+'?project=bondi')
    assert page.locator('canvas').is_hidden()
    assert page.locator('.wk-frame img').evaluate('i=>i.naturalWidth>0')
    page.locator('.wk-pin').last.click()
    assert page.locator('.wk-note h2').inner_text()=='Coastal planting'
    assert not errors,errors
    print('Reduced motion, manual enable, WebGL fallback passed.')
    browser.close()
