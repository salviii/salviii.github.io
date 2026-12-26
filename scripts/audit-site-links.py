#!/usr/bin/env python3
"""Check active local links, anchors and homepage/work project cards."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote,urljoin
ROOT=Path(__file__).resolve().parents[1]
VOID={'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}
class Document(HTMLParser):
 def __init__(self,text):
  super().__init__();self.nodes=[];self.stack=[];self.ids=set();self.feed(text)
 def handle_starttag(self,tag,attributes):
  attrs=dict(attributes);node={'tag':tag,'attrs':attrs,'parent':self.stack[-1] if self.stack else None};self.nodes.append(node)
  if attrs.get('id'):self.ids.add(attrs['id'])
  if tag not in VOID:self.stack.append(node)
 def handle_endtag(self,tag):
  for n in range(len(self.stack)-1,-1,-1):
   if self.stack[n]['tag']==tag:self.stack=self.stack[:n];break
 def handle_startendtag(self,tag,attrs):self.handle_starttag(tag,attrs);self.handle_endtag(tag)
paths=list(ROOT.glob('*.html'))+list(ROOT.glob('*/index.html'))+list((ROOT/'projects').glob('*.html'))
paths=[p for p in paths if p.name not in {'old.html','index2.html','index-projects.html'}]
docs={p:Document(p.read_text()) for p in paths};errors=[];links=0;cards=0
for path,doc in docs.items():
 for node in doc.nodes:
  a=node['attrs']
  if node['tag']=='a' and a.get('href'):
   u=urlsplit(urljoin('https://salvi.world/'+str(path.relative_to(ROOT)),a['href']))
   if u.scheme not in {'http','https'} or u.netloc not in {'salvi.world','www.salvi.world'}:continue
   target=ROOT/unquote(u.path).lstrip('/');target=target/'index.html' if target.is_dir() else target
   links+=1
   if not target.exists():errors.append((str(path.relative_to(ROOT)),a['href'],'missing file'))
   elif u.fragment and target.suffix=='.html':
    targetdoc=docs.get(target) or Document(target.read_text())
    if unquote(u.fragment) not in targetdoc.ids:errors.append((str(path.relative_to(ROOT)),a['href'],'missing anchor'))
  if path.name in {'index.html','work.html'} and path.parent==ROOT and set(a.get('class','').split())&{'mosaic-item','project-card'}:
   cards+=1
   def inside(child):
    p=child['parent']
    while p:
     if p is node:return True
     p=p['parent']
    return False
   if not any(n['tag']=='a' and n['attrs'].get('href') and inside(n) for n in doc.nodes):errors.append((path.name,a.get('class'),'card not linked'))
print('Audited',len(paths),'pages,',links,'internal links and',cards,'project tiles')
for error in errors:print(error)
raise SystemExit(bool(errors))
