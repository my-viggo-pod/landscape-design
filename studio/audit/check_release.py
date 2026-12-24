"""Verify deployment URL metadata, local URLs, walk image modes and packaged assets."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote,urlsplit
import json,xml.etree.ElementTree as ET
class Tags(HTMLParser):
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if page.name=='index.html' and tag in ('a','form'):
            assert attrs.get('target')=='_blank' and 'noopener' in attrs['rel']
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
        assert len(list((root/'assets/gardens').rglob('*.webp')))==66
    else:
        assert len(list((root/'assets/walk').glob('*.js')))==60
    print(folder,'passed',len(pages),'pages')

# Check exact camera coverage and identical offline/online photographs.
from base64 import b64decode
photos=set()
for garden in ['red-hill','mosman','bondi']:
    for stop in range(5):
        for suffix in ['','-left','-rear','-right']:
            key=f'{garden}-{stop}{suffix}'
            path='gardens/'+garden+'/'+(garden if key.endswith('-0') else key)
            data=Path('deploy/assets/'+path+'.webp').read_bytes()
            pack=Path('release/assets/walk/'+key+'.js').read_text()
            assert data[8:12]==b'WEBP' and data==b64decode(pack.split('base64,')[1].split('"')[0]),key
            assert data not in photos,key
            photos.add(data)
print(len(photos),'unique camera views verified')
