"""Build the visual-first case-study pages from the existing project inventory."""
from pathlib import Path
from html import escape
import json,re,argparse
ROOT=Path(__file__).resolve().parents[1]
def attrs(values):return ''.join(' '+k+('="'+escape(str(v),quote=True)+'"' if v is not None else '') for k,v in values.items())
def build(slug=None):
 data=json.loads((ROOT/'data/projects.json').read_text())['projects']
 index=[p for p in data if p['slug']!='animation']
 selected=[p for p in data if slug is None or p["slug"]==slug]
 if not selected:raise ValueError("Unknown project: "+str(slug))
 for n,project in enumerate(selected):
  title=project['title'];slug=project['slug'];role=project['discipline'];paragraphs=project['paragraphs'];route=project['route']
  description=re.sub('<[^>]+>','',paragraphs[0]) if paragraphs else title+' — '+role
  extra=''
  if project.get('interactive'):extra='<link rel="stylesheet" href="/style/project-'+project['interactive']+'.css?v=20261223-5">'
  if slug=='slashoverpower':extra+='<link rel="stylesheet" href="/style/closet.css?v=20261226-3">'
  model='<script type="module" src="/scripts/model-viewer.min.js?v=20261220-4"></script>' if slug=='slashoverpower' or any(m['tag']=='model-viewer' for m in project['media']) else ''
  head=f'''<!doctype html><html lang="en"><head><script src="/scripts/site-bootstrap.js?v=20261224-11"></script><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{escape(title)} — salvi.world</title><meta name="description" content="{escape(description[:180],quote=True)}"><link rel="canonical" href="https://salvi.world{route}"><meta property="og:title" content="{escape(title,quote=True)}"><meta property="og:type" content="website"><link rel="icon" href="/assets/favicon-sun.png"><link rel="stylesheet" href="/style/main.css?v=20261220-4"><link rel="stylesheet" href="/style/site-nav.css?v=20261224-10"><link rel="stylesheet" href="/style/windows.css?v=20261224-34"><link rel="stylesheet" href="/style/slash-reader.css?v=20261220-4"><link rel="stylesheet" href="/style/video-library.css?v=20261224-2">{extra}<link rel="stylesheet" href="/style/project.css?v=20261224-36"><link rel="stylesheet" href="/style/footer.css?v=20261224-1"><link rel="alternate" type="application/rss+xml" title="Journal" href="/journal.xml"><script src="/scripts/site-theme.js?v=20261223-1"></script>{model}<link rel="stylesheet" href="/style/frames.css?v=20261224-25"><link rel="stylesheet" href="/style/motion.css?v=20261224-23"><link rel="stylesheet" href="/style/image-loading.css?v=20261224-35"><script defer src="/scripts/image-loading.js?v=20261224-35"></script></head>'''
  context=''.join(paragraphs)
  external=project.get('external');links=''
  if external:links='<a href="'+escape(external['url'],quote=True)+'" '+('download' if external.get('download') else 'target="_blank" rel="noopener"')+'>'+escape(external['label'])+'</a>'
  if slug=='slash':links+='<button type="button" id="slashPageToggle">slash mode</button>'
  media=[]
  for i,m in enumerate(project['media']):
   tag=m['tag'];a=m['attrs'].copy();original=a['src']
   if tag=='img':
    a['src']=m.get('preview',original);a['loading']='eager' if i==0 else 'lazy';a['decoding']='async'
    visual='<a class="project-image-link" data-project-image href="'+escape(original,quote=True)+'"><img'+attrs(a)+'></a>'
    if m.get('link'):
     visual='<a class="project-source-card" href="'+escape(m['link'],quote=True)+'" target="_blank" rel="noopener" aria-label="'+escape(m.get('label','Open original post'),quote=True)+'"><img'+attrs(a)+'><span aria-hidden="true">*</span></a>'
   else:
    a['loading']='eager' if i==0 else 'lazy'
    if tag=='iframe':a['referrerpolicy']='strict-origin-when-cross-origin'
    visual='<'+tag+attrs(a)+'>'+(''.join('<source'+attrs(s)+'>' for s in m.get('sources',[])))+'</'+tag+'>'
   wide=m.get('layout')=='wide' or (slug!='slashoverpower' and (tag!='img' or i%5==0))
   kind='project-visual '+('is-hero ' if i==0 else '')+('is-large ' if m.get('layout')=='large' else '')+('is-wide ' if wide else '')+'visual-'+tag
   media.append('<figure class="'+kind+'">'+visual+'</figure>')
  interactive=''
  if slug=='sodacan':interactive='''<section class="project-type-specimen"><div class="sc-display" id="scDisplay">ABCDEFGHIJKLMNOPQRSTUVWXYZ</div><label class="project-type-label" for="scTester">Try the typeface</label><input class="sc-tester" id="scTester" type="text" placeholder="Type something…" autocomplete="off"><div class="sc-char-grid" id="scCharGrid"></div></section>'''
  if slug=='slash':interactive='''<section class="project-slash-specimen"><label for="slashInput">Write in Slash</label><input id="slashInput" type="text" placeholder="Type something to translate…" autocomplete="off"><div class="slash-output" id="slashOutput"></div><div class="project-slash-samples"><p class="slash-sample">][(-----o  OOo//--))</p><p class="slash-sample">ii OO//o+(- --ii&lt;&lt;(- +][ii(.) (=o// ))Oox_(.)</p></div></section>'''
  closet='<section class="closet-entry" aria-label="Character closet"><model-viewer src="/assets/salva-closet.glb" alt="Salva in the character closet" loading="lazy" autoplay camera-controls disable-zoom interaction-prompt="none" camera-orbit="0deg 80deg auto"></model-viewer><div><p>PLAYER 01<br>make your own outfit</p><button type="button" data-open-closet>open closet *</button></div></section>' if slug=='slashoverpower' else ''
  credits=''.join(project.get('credits',[]))
  current=next((i for i,p in enumerate(index) if p['route']==route),0);previous=index[(current-1)%len(index)];following=index[(current+1)%len(index)]
  body=f'''<body class="project-page project-{slug}"><main class="project-case project-wrapper"><header class="project-case-header"><div class="project-top-nav"><a class="project-back" href="/work.html">all work</a><nav class="project-arrows" aria-label="Project navigation"><a href="{previous['route']}" aria-label="Previous project" title="{escape(previous['title'],quote=True)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg></a><a href="{following['route']}" aria-label="Next project" title="{escape(following['title'],quote=True)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></a></nav></div><h1>{escape(title)}<span class="project-title-star" aria-hidden="true">*</span></h1><div class="project-overview"><div class="project-description">{context}</div><aside class="project-facts">{credits}<div class="project-outbound">{links}</div></aside></div></header><section class="project-sequence" aria-label="{escape(title,quote=True)} visuals">{interactive}{''.join(media)}</section>{closet}<nav class="project-pagination" aria-label="More projects"><a href="{previous['route']}"><span aria-hidden="true">←</span><span>{escape(previous['title'])}</span></a><a href="/work.html">All work</a><a href="{following['route']}"><span>{escape(following['title'])}</span><span aria-hidden="true">→</span></a></nav></main>
<section class="project-viewer lightbox" id="projectViewer" role="dialog" aria-label="Project image viewer" tabindex="-1"><div class="win-titlebar"><span class="win-title">{escape(title)}</span><div class="win-dots"><button class="win-dot win-min">−</button><button class="win-dot win-max">□</button><button class="win-dot win-close">×</button></div></div><div class="project-viewer-stage"><img alt=""></div><nav class="project-viewer-controls" aria-label="Image navigation"><button id="projectPreviousImage" type="button">← previous</button><span id="projectImageCount" aria-live="polite"></span><a id="projectOriginal" target="_blank" rel="noopener">original *</a><button id="projectNextImage" type="button">next →</button></nav></section>
<footer class="project-footer site-updates-footer"><a href="/">salvi.world</a><nav data-shared-footer><a href="/work.html">work</a><a href="/art.html">art</a><a href="/slash.html">slash</a><a href="/journal.html">writing</a><a href="/contact.html">contact</a><a href="/changelog/">changelog</a><a href="/journal.xml" target="_blank" rel="noopener">journal RSS</a><a href="/feed.xml" target="_blank" rel="noopener">all updates RSS</a><a href="/links/">links</a><a href="/sitemap/">sitemap</a></nav></footer>
<script src="/scripts/windows.js?v=20261224-34"></script><script src="/scripts/shared.js?v=20261224-31"></script><script src="/scripts/site-nav.js?v=20261224-19"></script><script src="/scripts/site-bridge.js?v=20261224-3"></script><script src="/scripts/slash-reader.js?v=20261220-4"></script><script src="/scripts/writing-archive.js?v=20261224-29"></script><script src="/scripts/widget-library.js?v=20261226-2"></script><script src="/scripts/art-library.js?v=20261224-25"></script><script src="/scripts/video-library.js?v=20261224-25"></script><script src="/scripts/project.js?v=20261223-5"></script>'''
  if slug=='slash':body+='<script src="/scripts/slash-project.js?v=20261223-5"></script>'
  destination=ROOT/route.lstrip('/');destination.parent.mkdir(parents=True,exist_ok=True);destination.write_text(head+body+'<script src="/scripts/gallery-focus.js?v=20261224-26"></script></body></html>')
 print('Built',len(selected),'visual-first project pages.')
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--project');build(parser.parse_args().project)
