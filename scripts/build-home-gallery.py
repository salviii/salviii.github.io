"""Render the curated journal selection into home and the shared photo popup."""
from pathlib import Path
import json,re
from html import escape
ROOT=Path(__file__).resolve().parents[1]
items=json.loads((ROOT/'data/home-gallery.json').read_text())['items']
entries=json.loads((ROOT/'journal.json').read_text())['entries']
posts={entry.get('id'):entry for entry in entries}
for item in items:
    assert (ROOT/item['src'].lstrip('/')).is_file(),item['src']
    assert item['src'].lstrip('/') in posts[item['post_id']].get('images',[]),item

def picture(item):
    return '<img loading="lazy" decoding="async" src="'+escape(item['src'],quote=True)+'" alt="'+escape(item['alt'],quote=True)+'" data-journal-post="'+escape(item['post_id'],quote=True)+'">'
grid=''.join(map(picture,items))
preview=''.join(map(picture,items[:3]))
def replace_markup(text):
    text,n=re.subn(r'(<div class="gallery-preview">).*?(</div>)',lambda m:m[1]+preview+m[2],text,count=1,flags=re.S)
    assert n==1
    text,n=re.subn(r'(<div class="gallery-grid"[^>]*>).*?(</div>)',lambda m:m[1]+grid+m[2],text,count=1,flags=re.S)
    assert n==1
    return text
home=ROOT/'index.html';home.write_text(replace_markup(home.read_text()))
shared=ROOT/'scripts/shared.js';text=shared.read_text();start=text.index("{ name: 'photo gallery'");end=text.index("{ name:",start+1)
text=text[:start]+replace_markup(text[start:end])+text[end:];shared.write_text(text)
print(f'Rendered {len(items)} journal images in home and shared photo popup')
