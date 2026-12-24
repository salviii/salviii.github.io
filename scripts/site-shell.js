(function () {
  'use strict';
  var mount = document.getElementById('siteContentMount');
  var content = document.createElement('iframe');
  content.id = 'siteContent'; content.title = 'Website page'; content.allow = 'autoplay; fullscreen';
  var initial = new URLSearchParams(location.search).get('path') || '/';
  var current = '';
  function localURL(path) {
    var u = new URL(path, location.origin);
    if (u.origin !== location.origin || !/^\/(?:[a-z0-9_-]+(?:\.html)?\/?|projects\/[a-z0-9_-]+\.html|)$/.test(u.pathname) || u.pathname === '/shell.html') return null;
    return u;
  }
  function theme() {
    var color = localStorage.getItem('accent') || '#262626';
    if (!/^#[0-9a-f]{6}$/i.test(color)) color = '#262626';
    SiteTheme.accent(document.documentElement,color);
    document.body.classList.toggle('night', localStorage.getItem('night') === 'true');
  }
  function navigate(path, replace) {
    var url = localURL(path); if (!url) return false;
    var route = url.pathname + url.search + url.hash;
    if (route === current) return true;
    current = route;
    if (replace) history.replaceState({route:route}, '', route);
    else history.pushState({route:route}, '', route);
    if (!content.isConnected) { content.src = route; mount.replaceWith(content); } else content.contentWindow.location.replace(route);
    document.getElementById('navigationStatus').textContent = 'Loading page…';
    if (window.SiteNav) SiteNav.update();
    return true;
  }
  window.SiteShell = {navigate:navigate, theme:theme, focusWindow:function() { var audio = document.getElementById('siteAudio'); if (audio && !audio.classList.contains('window-closed') && !audio.classList.contains('window-tucked')) SiteWindows.tuck(audio); }, audio:function(id) { window.SiteAudio.open(id); }};
  content.addEventListener('load', function () {
    try {
      var doc = content.contentDocument;
      if (!doc || doc.location.href === 'about:blank') return;
      document.title = doc.title || 'salvi.world';
      document.head.querySelectorAll('[data-page-meta]').forEach(function(meta){meta.remove();});
      doc.head.querySelectorAll('meta[name="description"],meta[property^="og:"],meta[name^="twitter:"]').forEach(function(meta){var copy=meta.cloneNode(true);copy.dataset.pageMeta='true';document.head.appendChild(copy);});
      var canonical=document.createElement('link');canonical.rel='canonical';canonical.href='https://salvi.world'+doc.location.pathname;canonical.dataset.pageMeta='true';document.head.appendChild(canonical);
      var route = doc.location.pathname + doc.location.search + doc.location.hash;
      if (route !== current) { current = route; history.pushState({route:route}, '', route); if (window.SiteNav) SiteNav.update(); }
      doc.defaultView.addEventListener('hashchange', function () { var route = doc.location.pathname + doc.location.search + doc.location.hash; current = route; history.pushState({route:route}, '', route); });
      document.body.classList.toggle('shell-lab', doc.body.classList.contains('lab-page'));
      document.getElementById('navigationStatus').textContent = '';
      doc.addEventListener('click', function (e) {
        var a = e.target.closest('a[href]');
        if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
        var u = new URL(a.href); if (u.origin !== location.origin) return;
        if (u.pathname === doc.location.pathname && u.search === doc.location.search && u.hash) return;
        if (localURL(u.href)) { e.preventDefault(); navigate(u.href); }
      });
      theme();
    } catch (_) { document.getElementById('navigationStatus').textContent = 'Could not open page.'; }
  });
  window.addEventListener('popstate', function () {
    var route = location.pathname + location.search + location.hash;
    if (route !== current) { current = route; content.contentWindow.location.replace(route); }
    if (window.SiteNav) SiteNav.update();
  });
  window.addEventListener('storage', theme);
  theme(); navigate(initial, true);
})();
