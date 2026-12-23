"""Offline tour regression, including all 12 original point-of-view assets."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

site=Path(__file__).resolve().parents[1]/'release'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    errors=[]
    for width,lang in [(390,'zh/'),(1440,'')]:
        page=browser.new_page(viewport={'width':width,'height':844 if lang else 900},reduced_motion='reduce' if lang else 'no-preference')
        page.set_default_timeout(12000)
        page.on('pageerror',lambda e:errors.append(str(e)))
        requests=[]
        page.on('request',lambda req:requests.append(req.url))
        if lang:page.add_init_script('HTMLCanvasElement.prototype.getContext=()=>null')
        def arrived(n):
            page.wait_for_function("""n=>{
             const el=document.querySelector('.trail-layer img');
             return el?.complete && el.naturalWidth>1000 &&
             document.querySelectorAll('.trail-links button').length>=2 &&
             document.querySelector('.trail nav button:nth-child('+(n+1)+')[aria-current=step]') &&
             document.querySelector('.depth').innerText.length
            }""",arg=n)
            assert page.locator('.trail-view').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        for garden in ['red-hill','mosman','bondi']:
            requests.clear()
            page.goto((site/lang/'index.html').as_uri()+'?project='+garden)
            assert not any('/walk' in r for r in requests)
            assert page.locator('.hero .walk-pin:visible').count()==4
            page.locator('.hero .walk-pin').first.click()
            arrived(1)
            if lang:
                page.locator('.depth').click()
                assert page.locator('.depth').is_disabled()
            else:
                assert page.locator('.trail canvas').is_visible()
            pin=page.locator('.trail-links button').first
            k=int(pin.get_attribute('data-stop'))
            pin.click()
            arrived(k)
            page.locator('.reverse').click()
            arrived(1)
            for n in range(5):
                page.locator('.trail nav button').nth(n).click()
                arrived(n)
            assert all(any(r.endswith(f'/walk/{garden}-{n}.js') for r in requests) for n in range(5))
            page.keyboard.press('Escape')
            page.wait_for_selector('.walk-tour',state='detached')
            print(width,garden,'passed',flush=True)
        page.goto((site/lang/'gallery.html').as_uri()+'?project=mosman')
        page.locator('.walk-launch').click()
        arrived(0)
        page.locator('.trail-links [data-stop="3"]').click()
        arrived(3)
        page.locator('.leave').click()
        page.close()
    assert not errors,errors
    browser.close()
