from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil
base=Path(__file__).parent.resolve()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('chromium') if Path('/usr/lib/chromium/chromium').exists() else None)
    print(b.version)
    for w in (390,768,1440):
        page=b.new_page(viewport={'width':w,'height':844},reduced_motion='reduce')
        bad=[]
        page.on('request',lambda req:bad.append(req.url) if not req.url.startswith('file:') else None)
        page.on('pageerror',lambda err:bad.append(str(err)))
        page.goto((base/'index.html').as_uri())
        for lang in ('en-AU','zh-CN'):
            assert page.locator('html').get_attribute('lang')==lang
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            btn=page.locator('section button')
            assert btn.bounding_box()['y']+btn.bounding_box()['height']<844
            btn.focus()
            page.keyboard.press('Enter')
            assert page.locator('dialog').is_visible()
            page.keyboard.press('Escape')
            assert not page.locator('dialog').is_visible()
            if w!=768:page.screenshot(path=str(base/f'{lang}-{w}.png'),full_page=True)
            page.locator('a').click()
            page.wait_for_load_state()
        assert page.locator('html').get_attribute('lang')=='en-AU'
        assert not bad,bad
        print(w,'ok')
    b.close()
