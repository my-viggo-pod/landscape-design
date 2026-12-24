"""Offline V8 interaction tests with real WebGL rendering."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
site=Path(__file__).resolve().parents[1]/'release'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 errors=[]
 page=b.new_page(viewport=dict(width=390,height=844))
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_default_timeout(60000)
 for i,key in enumerate(['red-hill','mosman','bondi']):
  page.goto((site/'zh/showroom.html').as_uri()+'?project='+key)
  assert page.locator('.gmScene canvas').is_visible()
  page.evaluate("""()=>{
   for(const [j,e] of [...document.querySelectorAll('.designLab select')].entries())e.selectedIndex=[2,1,2,3][j];
   document.querySelector('.designLab select').dispatchEvent(new Event('change'))
  }""")
  page.locator('.splitMode').click()
  page.locator('.splitBar input').press('ArrowRight')
  assert page.locator('.splitBar input').input_value()=='46'
  page.locator('[data-op=fly]').click()
  page.locator('.gmScene canvas').press('w')
  page.locator('[data-fly="4"]').click()
  page.wait_for_timeout(400)
  assert page.locator('canvas').evaluate("e=>e.getContext('webgl2').getError()===0")
  page.locator('[data-op=orbit]').click()
  page.locator('.labReset').click()
  assert page.locator('.splitBar').is_hidden()
  assert page.evaluate("Array.from(document.querySelectorAll('.designLab select')).every(e=>!e.selectedIndex)")
  page.locator('.gmSwitch').click()
  assert page.locator('.designLab').is_hidden()
  print(key,'passed',flush=True)
 for width in [320,390,768,1440]:
  page.set_viewport_size(dict(width=width,height=880))
  page.goto((site/'showroom.html').as_uri()+'?project=bondi')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
 page.goto((site/'engineering.html').as_uri())
 page.locator('[data-fold]').click()
 page.wait_for_function("document.querySelector('.axSlider input').value==='0'")
 page.locator('[data-expand]').click()
 page.wait_for_function("document.querySelector('.axSlider input').value==='100'")
 page.goto((site/'zh/visualiser.html').as_uri())
 assert page.locator('figure a[href*="showroom"]').count()==3
 assert not errors,errors
 print('layout, assembly and destinations passed',flush=True)
 b.close()
