"""Run local axe-core rules across every bilingual static entry."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 page=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
 failures=[]
 for f in sorted(Path('release').resolve().rglob('*.html')):
  page.goto(f.as_uri())
  page.add_script_tag(path=os.environ['AXE_PATH'])
  v=page.evaluate("""async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(x=>[x.id,x.nodes[0].target,x.nodes[0].failureSummary.slice(0,170)])""")
  print(f.parent.name,f.name,v,flush=True)
  failures.extend(v)
 b.close()
 assert not failures
