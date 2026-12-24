(function () {
  'use strict';
  if (document.documentElement.classList.contains('site-in-shell')) return;
  var nav = document.querySelector('.navBar-new');
  if (!nav) { nav = document.createElement('nav'); document.body.appendChild(nav); }
  nav.classList.add('navBar-new', 'site-navigation'); nav.setAttribute('aria-label', 'Website navigation');
  var icons = {
    effects:'<path d="M2 4h12M2 8h12M2 12h12M5 2v4M11 6v4M7 10v4"/>',
    menu:'<path d="M2 4h12M2 8h12M2 12h12"/>',
    home:'<path d="m2 7 6-5 6 5v7H9v-4H7v4H2Z"/>',
    work:'<rect x="2" y="5" width="12" height="9" rx="1"/><path d="M6 5V2h4v3M2 9h12M7 8v3h2V8"/>',
    info:'<circle cx="8" cy="8" r="6"/><path d="M8 7v5M8 4v1"/>',
    art:'<rect x="2" y="2" width="12" height="12" rx="1"/><path d="m3 12 4-5 3 4 2-2 2 3"/><circle cx="11" cy="5" r="1"/>',
    slash:'<path d="m4 13 8-10"/>',
    journal:'<path d="M8 4C5 2 3 3 2 3v10c2-1 4-1 6 1 2-2 4-2 6-1V3c-2-1-4-1-6 1Zm0 0v10"/>',
    lab:'<path d="M6 2h4M7 2v5l-4 6v1h10v-1L9 7V2M5 10h6"/>',
    contact:'<rect x="2" y="3" width="12" height="10" rx="1"/><path d="m2 4 6 5 6-5"/>',
    clock:'<circle cx="8" cy="8" r="6"/><path d="M8 4v4l3 2"/>',
    search:'<circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 4 4"/>',
    night:'<path d="M13 10A6 6 0 0 1 6 2a6 6 0 1 0 7 8Z"/>',
    color:'<circle cx="8" cy="8" r="6"/><path d="M8 2v12M2 8h12"/>',
    drawing:'<path d="m3 10 7-7 3 3-7 7-4 1Z"/>',
    top:'<path d="M8 14V3m-5 5 5-5 5 5"/>',
    tv:'<rect x="2" y="4" width="12" height="9" rx="1"/><path d="m5 1 3 3 3-3M6 15h4"/>',
    note:'<path d="M3 2h7l3 3v9H3Zm7 0v4h3M5 9h6M5 11h4"/>',
    text:'<path d="M2 3h12M2 6h12M2 9h12M2 12h8"/>',
    audio:'<path d="M6 11V3l7-1v8M6 5l7-1"/><ellipse cx="4" cy="12" rx="2" ry="2"/><ellipse cx="11" cy="11" rx="2" ry="2"/>'
  };
  var iconAliases={'changelog':'note','book garden':'journal','animation':'tv','video':'tv','flighthouse':'home','fulton arts':'art','overpower':'slash','sodacan':'text','syd':'art'};
  function icon(name) { name=iconAliases[name]||name; return '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">'+(icons[name] || icons.work)+'</svg>'; }
  window.SiteIcons = {html:icon};
  nav.innerHTML = '<a class="site-nav-home" href="/" aria-label="Home" title="salva&#39;s website"><img src="/assets/sun.png" alt="">salva&#39;s website</a><button type="button" class="site-nav-toggle" aria-expanded="false" aria-controls="siteNavPages">menu'+icon('menu')+'</button><a href="/work.html">work</a><a href="/art.html">art</a><div id="siteNavPages" class="site-nav-pages" hidden></div>';
  var pages = [['/','home'],['/work.html','work'],['/info.html','info'],['/art.html','art'],['/slash.html','slash'],['/journal.html','journal'],['/audio/','audio'],['/lab/','lab'],['/contact.html','contact'],['/links/','links'],['/changelog/','changelog']];
  var menu = nav.querySelector('#siteNavPages'), toggle = nav.querySelector('button');
  pages.forEach(function (page) { var a = document.createElement('a'); a.href = page[0]; a.textContent = page[1]; menu.appendChild(a); });
  var listen = document.createElement('button'); listen.type = 'button'; listen.className = 'site-nav-listen'; listen.innerHTML = icon('audio'); listen.setAttribute('aria-label','Open audio player'); listen.title = 'Open audio player'; listen.onclick = function() { if (window.SiteAudio) SiteAudio.open(); }; nav.insertBefore(listen,menu);
  var contact=document.createElement('a');contact.className='site-nav-contact';contact.href='/contact.html';contact.innerHTML=icon('contact');contact.setAttribute('aria-label','Contact');contact.title='Contact';nav.insertBefore(contact,menu);
  function show(open) { menu.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); }
  function update() {
    var current = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
    nav.querySelectorAll('a').forEach(function (a) { var path = new URL(a.href).pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/'; if (path === current || (current === '/index' && path === '/') || ((/^\/(?:projects\/|cgi$|bookgarden$|flighthouse$|fultonarts$|garment$|slashoverpower$|sodacan$|syd$|animation$)/.test(current)) && path==='/work')) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
  }
  var hoverTimer, hoverOpened=false;
  toggle.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){clearTimeout(hoverTimer);hoverOpened=menu.hidden;show(true);}});
  menu.addEventListener('pointerenter',function(){clearTimeout(hoverTimer);});
  nav.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')hoverTimer=setTimeout(function(){if(!nav.contains(document.activeElement))show(false);},180);});
  toggle.addEventListener('focus',function(){clearTimeout(hoverTimer);});
  nav.addEventListener('focusout',function(){setTimeout(function(){if(!nav.contains(document.activeElement)&&!nav.matches(':hover'))show(false);},0);});
  toggle.onclick = function () { if(hoverOpened&&!menu.hidden){hoverOpened=false;show(true);}else show(menu.hidden); };
  nav.addEventListener('click', function(e) {
    var a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (window.SiteShell) { e.preventDefault(); SiteShell.navigate(a.href); show(false); }
  });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target)) show(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') show(false); });
  if (document.body.classList.contains('site-shell')) (document.getElementById('siteContent') || document.getElementById('siteContentMount')).before(nav);
  window.SiteNav = {update:update}; update();
})();
