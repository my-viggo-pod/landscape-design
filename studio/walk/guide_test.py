"""Walk every recommended route, checking the map against photo links."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

site=Path(__file__).resolve().parents[1]/'release'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=b.new_page(reduced_motion='reduce')
    page.set_default_timeout(9000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    for slug,order in [('red-hill',[0,1,3,2,4]),('mosman',[0,1,2,4,3]),('bondi',[0,1,2,3,4])]:
        page.set_viewport_size(dict(width=1440,height=900))
        page.goto((site/'zh/index.html').as_uri()+'?project='+slug)
        page.locator('.walk-launch').click()
        def at(i):
            page.locator(f'.site-plan button:nth-of-type({i+1})[aria-current=location]').wait_for(state='attached')
            assert page.locator('.trail nav button').nth(i).get_attribute('aria-current')=='step'
            assert page.locator('.trail-layer img').evaluate('el=>el.complete && el.naturalWidth>1000')
        at(0)
        for i in order[1:]:
            assert page.locator(f'.trail-links [data-stop="{i}"]').count()==1
            page.locator('.onward').click()
            at(i)
        assert '4 / 4' in page.locator('.guide-top').inner_text()
        page.locator('.onward').click()
        at(0)
        page.locator('.reverse').click()
        at(order[-1])
        for w,h in [(1440,900),(1100,620),(390,844),(320,640),(844,390),(667,375)]:
            page.set_viewport_size(dict(width=w,height=h))
            page.wait_for_timeout(100)
            assert page.locator('.walk-tour').evaluate('e=>e.scrollWidth<=e.clientWidth+1'),(w,h)
            page.locator('.site-plan button').nth(1).click()
            at(1)
            if slug=='mosman' and w in [1440,390,844]:
                page.screenshot(path=f'/tmp/v6-{w}.jpg',quality=92)
            page.locator('.map-switch').click()
            assert page.locator('.guide').is_hidden()
            page.locator('.map-switch').click()
            page.locator('.site-plan button').nth(3).click()
            at(3)
        page.locator('.leave').click()
        print(slug,'map passed',flush=True)
    assert not errors,errors
    b.close()
