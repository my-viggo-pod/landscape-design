from pathlib import Path
from lxml import html
root=Path(__file__).parent.resolve()
for lang,path,other in [('en-AU','index.html','zh/index.html'),('zh-CN','zh/index.html','index.html')]:
    file=root/path
    raw=file.read_text()
    doc=html.fromstring(raw)
    assert doc.get('lang')==lang
    assert (file.parent/doc.xpath('//a/@href')[0]).resolve()==root/other
    assert len(doc.xpath('//svg'))==2 and len(doc.xpath('//polygon'))==32
    assert doc.xpath('//dialog[@aria-labelledby="head"]//h2[@id="head"]')
    assert doc.xpath('//form[@method="dialog"]') and not doc.xpath('//@src|//@action|//input')
    assert all(x not in raw for x in ['https:', 'http:', 'fetch(', 'XMLHttpRequest', 'localStorage'])
    print(lang,len(file.read_bytes()),'PASS')
