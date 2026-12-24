"""Bilingual home, on-demand assets, hit boxes and enquiry handoff."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
site=Path(__file__).resolve().parents[1]/'release'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 page=b.new_page(reduced_motion='reduce')
 page.set_default_timeout(12000)
 errors=[];seen=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('request',lambda r:seen.append(r.url))
 for lang in ('','zh/'):
  seen.clear()
  page.goto((site/lang/'index.html').as_uri())
  page.wait_for_timeout(200)
  print(lang or 'en', [url.split('/')[-1] for url in seen],flush=True)
  assert not any('/walk' in url or '.texture.js' in url or 'showroom.html' in url for url in seen)
  assert not any('-small.webp' in url or 'layers.svg' in url or 'rh-poolside.webp' in url for url in seen)
  for host in page.locator('.plate,.model-photo,.drawing').all():
   host.scroll_into_view_if_needed()
   host.locator('img').wait_for()
   assert host.locator('img').evaluate('async im=>{await im.decode();return im.naturalWidth>0}')
  page.evaluate('scrollTo(0,0)')
  for w,h in [(320,690),(390,844),(768,1024),(1024,768),(1100,730),(1280,720),(1440,900),(1920,1080),(2560,1080)]:
   page.set_viewport_size(dict(width=w,height=h))
   for slug in ['red-hill','mosman','bondi']:
    page.wait_for_function('slug=>document.querySelector(".hero").dataset.garden===slug',arg=slug)
    page.wait_for_timeout(60)
    page.evaluate('window.scrollTo(0,0)')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(lang,w,slug)
    assert page.locator('.hero .walk-pin:visible').count()==4,(lang,w,slug)
    assert page.locator('.brief [name=project]').input_value()==slug
    assert 'project='+slug in page.locator('.site .book').get_attribute('href')
    assert page.evaluate("""()=>[...document.querySelectorAll('.hero .walk-pin')].every(pin=>{
       const r=pin.getBoundingClientRect(), x=r.x+r.width/2,y=r.y+r.height/2;
       return y>=innerHeight||pin.contains(document.elementFromPoint(x,y))
    })"""),(lang,w,slug)
    page.locator('.steps button').last.evaluate('b=>b.click()')
  page.set_viewport_size(dict(width=390,height=844))
  page.locator('summary').click()
  page.keyboard.press('Escape')
  assert not page.locator('.tools details').evaluate('e=>e.open')
  page.locator('.brief [name=project]').select_option('bondi')
  page.locator('.brief [name=priority]').select_option('pool')
  page.locator('.steps button').last.click()
  assert page.locator('.brief [name=project]').input_value()=='bondi'
  page.locator('.brief button').click()
  for turn in range(2):
   assert page.locator('.sheet select').nth(0).input_value()=='bondi',page.url
   assert page.locator('.sheet select').nth(1).input_value()=='pool',page.url
   if turn==0:page.locator('.site a[hreflang]').click()
  page.locator('.sheet button[type=button]').click()
  assert not page.locator('.sheet select').nth(1).input_value()
  assert 'priority=' not in page.locator('.site a[hreflang]').get_attribute('href')
  print(lang or 'en','layout and brief passed',flush=True)
 assert not errors,errors
 b.close()
