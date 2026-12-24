"""Verify deployment URL metadata, local URLs, walk image modes and packaged assets."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote,urlsplit
import json,xml.etree.ElementTree as ET
class Tags(HTMLParser):
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        for attr in ('src','srcset','href','action'):
            if attr not in attrs:continue
            u=urlsplit(attrs[attr])
            if u.scheme:continue
            path=(page.parent/unquote(u.path)).resolve() if u.path else page
            assert path.is_relative_to(root) and path.is_file(),(page,path)
        if attrs.get('rel')=='canonical':canon.add(attrs['href'])

for folder in ('release','deploy'):
    root=Path(folder).resolve()
    canon=set()
    pages=list(root.rglob('*.html'))
    assert len(pages)==14
    for page in pages:
        html=page.read_text()
        assert ('content="noindex"' in html)==(folder=='release')
        assert 'name="description"' in html
        Tags().feed(html)
        if folder=='deploy':
            data=json.loads(html.split('type="application/ld+json">')[1].split('</script>')[0])
            assert data['url'] in canon and data['description']
            assert html.count('rel="alternate" hreflang=')==3
    if folder=='deploy':
        assert len(canon)==14 and canon=={el.text for el in ET.parse(root/'sitemap.xml').iter() if el.tag.endswith('}loc')}
        assert len(list((root/'assets/walk').glob('*.webp')))==12
    else:
        assert len(list((root/'assets/walk').glob('*.js')))==15
    print(folder,'passed',len(pages),'pages')
