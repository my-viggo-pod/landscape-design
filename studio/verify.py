import os
from pathlib import Path
from urllib.parse import urlsplit,unquote
from playwright.sync_api import sync_playwright
root=Path(__file__).parent.resolve()/os.getenv('SITE','dist')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 errors=[]
 print(b.version)
 for width in [390,1440,768]:
  page=b.new_page(viewport={'width':width,'height':850})
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  for f in sorted(root.rglob('*.html')):
   page.goto(f.as_uri(),wait_until='load')
   page.wait_for_timeout(75)
   x=page.evaluate('document.documentElement.scrollWidth')
   assert x<=width,(width,f,x)
   if width==390:
    for href in page.locator('[href],[src]').evaluate_all("els=>els.map(e=>e.href||e.src).filter(x=>typeof x==='string')"):
     u=urlsplit(href)
     assert u.scheme=='file' and Path(unquote(u.path)).is_file(),href
   if f.name=='showroom.html' and width==390:print(page.locator('main').inner_text()[:140])
   if width!=768 and f.parent==root:page.screenshot(path=f'/tmp/{width}-{f.stem}.png')
   if f.name=='index.html':
    page.locator('.steps button').last.click()
    assert 'mosman' in page.locator('.hero a').first.get_attribute('href')
    page.locator('.site a[hreflang]').click()
    assert 'mosman' in page.locator('.hero a').first.get_attribute('href')
  print(width,'done')
  page.close()
 page=b.new_page(viewport={'width':390,'height':844})
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_default_timeout(60000)
 def visit(stem,q=''):
  page.goto((root/(stem+'.html')).as_uri()+q)
 for slug in ['red-hill','mosman','bondi']:
  visit('showroom','?project='+slug)
  assert page.locator('canvas').is_visible()
  page.locator('.gmControls input').press('ArrowRight')
  assert ('18:35' if slug=='red-hill' else '17:05') in page.locator('output').inner_text()
  page.locator('canvas').press('ArrowLeft')
  page.screenshot(path='/tmp/'+slug+'-model.png')
  page.locator('.gmSwitch').click()
  assert page.locator('.gmScene img').is_visible()
  visit('gallery','?project='+slug)
  page.locator('.wk-pin').last.click()
  assert page.locator('.wk-pin').last.get_attribute('aria-pressed')=='true'
  page.locator('.wk-frame .wk-open').click()
  assert page.locator('dialog').is_visible()
  page.keyboard.press('Escape')
 for n,view in enumerate(['poolside','hearth','pavilion'],1):
  visit('project','?project=red-hill')
  page.locator('.rh-frames a').nth(n-1).click()
  assert page.locator(f'[data-camera="{n}"]').get_attribute('aria-pressed')=='true'
  assert 'view='+view in page.locator('a[hreflang]').get_attribute('href')
  assert page.locator('canvas').evaluate("c=>c.getContext('webgl2').getError()")==0
 visit('engineering')
 page.locator('.axModes button').last.click()
 assert page.locator('.axList button').count()==9
 for s in ['iso','ghost','cut']:
  page.locator('[data-'+s+']').click()
  assert page.locator('[data-'+s+']').get_attribute('aria-pressed')=='true'
 visit('visualiser')
 page.locator('[data-key="mosman"]').click()
 assert page.locator('figure:visible').count()==1
 page.locator('.eq a.cta').click()
 assert 'mosman' in page.url
 page.locator('form button[type=submit]').click()
 assert page.locator('.result').is_visible()
 page.locator('form button[type=button]').click()
 assert not page.locator('.result').is_visible()
 page.add_init_script('HTMLCanvasElement.prototype.getContext=()=>null')
 visit('showroom')
 assert page.locator('.gmScene img').is_visible()
 visit('zh/showroom','?project=red-hill&view=hearth')
 assert page.locator('.gmScene img').get_attribute('src').endswith('rh-hearth.webp')
 assert page.locator('.gmScene img').evaluate('el=>el.naturalWidth>0')
 assert not errors,errors
 print('Interaction tests passed')
 b.close()
