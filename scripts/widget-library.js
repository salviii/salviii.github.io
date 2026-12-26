/* All supplemental windows have one home in the + menu. */
(function () {
  'use strict';
  var menu = document.getElementById('summonerMenu'), templates, pending = {};
  if (!menu || !window.SiteWidgets) return;
  if(!document.body.classList.contains('home-page'))document.querySelectorAll('.clock-widget,.color-widget').forEach(function(el){SiteWindows.close(el);});
  if(document.body.classList.contains('journal-page'))document.querySelectorAll('.archive-widget').forEach(function(el){el.dataset.utility='archive';if(window.SiteWritingArchive)SiteWritingArchive.mount(el);if(innerWidth<=680)SiteWindows.close(el);else SiteWindows.open(el);});
  var paint=document.getElementById('paintWidget'),paintToggle=document.getElementById('paintToggle');if(paint&&paintToggle&&!paintToggle.classList.contains('active'))paint.style.display='none';
  function titlebar(title) {
    var bar = document.createElement('div'); bar.className = 'win-titlebar';
    var label = document.createElement('span'); label.className = 'win-title'; label.textContent = title;
    var controls = document.createElement('div'); controls.className = 'win-dots'; controls.innerHTML = '<button class="win-dot win-min">−</button><button class="win-dot win-max">□</button><button class="win-dot win-close">×</button>';
    bar.append(label,controls); return bar;
  }
  function blank(title, key) {
    var el = document.createElement('section'); el.className = 'utility-window'; if(key) el.dataset.utility = key;
    el.style.left = Math.min(100+Math.random()*160,Math.max(12,innerWidth-380))+'px'; el.style.top = '140px';
    el.appendChild(titlebar('salvi.world/'+title)); document.body.appendChild(el); SiteWindows.open(el); return el;
  }
  async function homeWindow(kind) {
    var existing = document.querySelector('[data-utility="'+kind+'"]'); if(existing) { SiteWindows.open(existing); return; }
    if(pending[kind]) return;
    pending[kind] = true;
    try {
      if(!templates) { var r = await fetch('/index.html'); if(!r.ok) throw new Error(); templates = new DOMParser().parseFromString(await r.text(),'text/html'); }
      var selectors = {tv:'#tvWidget',text:'.text-widget',art:'.img-widget',archive:'#homeArchiveWidget',contact:'#contactWidget'};
      var el = templates.querySelector(selectors[kind]).cloneNode(true); el.dataset.utility = kind; el.removeAttribute('id');
      el.style.cssText = 'position:fixed;left:12%;top:22%;width:360px;min-width:0;right:auto;bottom:auto;margin:0;background:var(--light);overflow:auto;';
      el.querySelectorAll('[id]').forEach(function(n) { n.removeAttribute('id'); }); el.querySelectorAll('[onclick]').forEach(function(n) { n.removeAttribute('onclick'); });
      el.querySelectorAll('a[href]').forEach(function(a) { a.href = new URL(a.getAttribute('href'),location.origin+'/').href; });
      document.body.appendChild(el); SiteWindows.open(el);
      if(kind==='tv'&&window.SiteTV)SiteTV.upgrade(el);
      if(kind==='art') el.querySelector('img').onclick = function() { openSharedLightbox([this.src],0); };
      if(kind==='archive') SiteWritingArchive.mount(el);
    } catch(_) { var error=blank('window'); var p=document.createElement('p'); p.className='utility-message';p.textContent='Could not open this window. Please try again.';error.appendChild(p); }
    finally { pending[kind]=false; }
  }
  function note() {
    var lab = document.getElementById('addNote'); if(lab) { lab.click(); return; }
    var el=blank('note'), input=document.createElement('textarea'); input.className='utility-note';input.placeholder='start anywhere…';input.setAttribute('aria-label','Note');el.appendChild(input);input.focus();
  }
  function image() {
    var lab=document.getElementById('addImage');if(lab) { lab.click();return; }
    var input=document.createElement('input'); input.type='file';input.accept='image/*';input.multiple=true;
    input.onchange=function() { Array.from(input.files).forEach(function(file) { if(!file.type.startsWith('image/'))return;var el=blank('image'),img=document.createElement('img'),url=URL.createObjectURL(file);img.className='utility-image';img.alt=file.name;img.onload=function(){URL.revokeObjectURL(url);};img.src=url;el.appendChild(img); }); };input.click();
  }
  function openSearch() {
    var existing=document.querySelector('[data-utility="search"]');if(existing){SiteWindows.open(existing);existing.querySelector('input').focus();return;}
    var el=blank('search','search'), input=document.createElement('input'), results=document.createElement('div');
    input.type='search';input.className='utility-search';input.placeholder='search pages and journal…';input.setAttribute('aria-label','Search pages and journal');results.className='utility-search-results';el.append(input,results);
    var pages=[['/','home'],['/work.html','work'],['/info.html','info'],['/art.html','art'],['/slash.html','slash'],['/journal.html','journal'],['/audio/','audio library'],['/lab/','lab'],['/links/','links'],['/contact.html','contact']];
    var entries=[];
    function render(){results.replaceChildren();var q=input.value.trim().toLowerCase();var found=pages.map(function(p){return {url:p[0],title:p[1],text:p[1]};});if(q)found=found.concat(entries);found.filter(function(item){return !q||item.text.toLowerCase().includes(q);}).slice(0,30).forEach(function(item){var a=document.createElement('a');a.href=item.url;a.textContent=item.title;results.appendChild(a);});if(!results.children.length)results.textContent='No matches.';}
    input.oninput=render;render();input.focus();
    fetch('/journal.json?v=20261224-29',{cache:'no-cache'}).then(function(r){return r.json();}).then(function(data){entries=data.entries.map(function(e,i){return {url:'/journal.html?scrollTo='+encodeURIComponent(e.id||'post-'+i),title:e.date+' · '+e.body.split('\n')[0],text:e.date+' '+e.body};});render();}).catch(function(){});
  }
  menu.addEventListener('click',function(e){var b=e.target.closest('button');if(b&&b.getAttribute('aria-label')==='search'&&!document.getElementById('siteSearch')){e.preventDefault();e.stopImmediatePropagation();openSearch();SiteWidgets.menu(false);}},true);
  // Touch and pen drawing use the same page canvas as the desktop tools.
  var drawingPointer=null;
  document.addEventListener('pointerdown',function(e){
    if(e.pointerType==='mouse'||e.target.closest('button,input,textarea,a,.site-window,.paint-widget,.lab-tools,#widgetSummoner,.search-widget'))return;
    var toggle=document.getElementById('paintToggle');if(!toggle||!toggle.classList.contains('active'))return;
    drawingPointer=e.pointerId;e.preventDefault();document.body.dispatchEvent(new MouseEvent('mousedown',{clientX:e.clientX,clientY:e.clientY,bubbles:true}));
  },{passive:false});
  document.addEventListener('pointermove',function(e){if(e.pointerId===drawingPointer){e.preventDefault();document.body.dispatchEvent(new MouseEvent('mousemove',{clientX:e.clientX,clientY:e.clientY,bubbles:true}));}},{passive:false});
  function endDrawing(e){if(e.pointerId===drawingPointer){drawingPointer=null;document.body.dispatchEvent(new MouseEvent('mouseup',{bubbles:true}));}}
  document.addEventListener('pointerup',endDrawing);document.addEventListener('pointercancel',endDrawing);
  function openCloset(){
    var host=window.parent!==window?window.parent:window;
    if(host.SiteCloset){host.SiteCloset.open();return;}
    var doc=host.document;
    if(!doc.querySelector('link[href*="/style/closet.css"]')){var link=doc.createElement('link');link.rel='stylesheet';link.href='/style/closet.css?v=20261226-2';doc.head.appendChild(link);}
    var script=doc.getElementById('closetLoader');
    if(!script){script=doc.createElement('script');script.id='closetLoader';script.src='/scripts/closet.js?v=20261226-2';script.onload=function(){if(host.SiteCloset)host.SiteCloset.open();};doc.body.appendChild(script);}
  }
  document.addEventListener('click',function(e){if(e.target.closest('[data-open-closet]')){e.preventDefault();openCloset();}});
  var extras=[['closet','♧',openCloset],['visual effects','▦',function(){var host=window.parent!==window?window.parent:window;if(host.SiteEffects)host.SiteEffects.open();}],['TV','▣',function(){homeWindow('tv');}],['text','≡',function(){homeWindow('text');}],['art','▧',function(){homeWindow('art');}],['writing archive','▤',function(){homeWindow('archive');}],['contact','✉',function(){homeWindow('contact');}],['note','✎',note],['image','▧',image],['translate Slash','/',function(){if(window.SlashReader) SlashReader.open();}]];
  extras.forEach(function(item) {var button=document.createElement('button');button.type='button';button.setAttribute('aria-label',item[0]);button.title=item[0];button.textContent=item[1];button.onclick=function(e){e.stopPropagation();item[2]();SiteWidgets.menu(false);};menu.appendChild(button);});
  menu.querySelectorAll('button').forEach(function(b) {var icon=document.createElement('span');icon.className='summoner-icon';var names={'closet':'lab','visual effects':'effects','music player':'audio','photo gallery':'art','drawing':'drawing','clock':'clock','color':'color','search':'search','night mode':'night','back to top':'top','slash mode':'slash','TV':'tv','text':'text','art':'art','writing archive':'journal','contact':'contact','note':'note','image':'art','translate Slash':'slash'}; var icons=window.SiteIcons || (window.parent !== window && window.parent.SiteIcons); if(icons) icon.innerHTML=icons.html(names[b.getAttribute('aria-label')||b.title]||'lab'); else icon.textContent=b.textContent;var label=document.createElement('span');label.className='summoner-label';label.textContent=b.getAttribute('aria-label')||b.title;b.replaceChildren(icon,label);});
  var launcher=document.getElementById('widgetSummoner'), plus=document.getElementById('summonerBtn'), timer;
  launcher.addEventListener('mouseenter',function(){ if(matchMedia('(hover:hover)').matches && plus.getAttribute('aria-expanded')!=='true') { SiteWidgets.menu(true); plus.dataset.hoverOpened='true'; } clearTimeout(timer); });
  launcher.addEventListener('mouseleave',function(){timer=setTimeout(function(){if(plus.getAttribute('aria-expanded')==='true') SiteWidgets.menu(false);},450);});
  plus.addEventListener('focus',function(){clearTimeout(timer);});
  // The player lives in the parent shell. Put its launcher there too so no
  // iframe stacking context can bury the hover menu beneath a popup.
  if(window.parent!==window && window.parent.SiteShell) {
    var host=window.parent.document, previous=host.getElementById('widgetSummoner');
    if(previous)previous.remove();
    host.body.appendChild(launcher);
    function outsideMenu(e){if(!launcher.contains(e.target))SiteWidgets.menu(false);}
    function escapeMenu(e){if(e.key==='Escape')SiteWidgets.menu(false);}
    function syncTheme(){setTimeout(function(){window.parent.SiteShell.theme();},0);}
    host.addEventListener('click',outsideMenu);
    host.addEventListener('keydown',escapeMenu);
    launcher.addEventListener('click',syncTheme,true);
    window.addEventListener('pagehide',function(){
      clearTimeout(timer); launcher.remove();
      host.removeEventListener('click',outsideMenu); host.removeEventListener('keydown',escapeMenu);
    },{once:true});
  }
  window.SiteWidgetLibrary={blank:blank,home:homeWindow};
})();
