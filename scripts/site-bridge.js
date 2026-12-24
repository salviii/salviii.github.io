(function () {
  'use strict';
  if (!document.documentElement.classList.contains('site-in-shell')) return;
  var shell = window.parent.SiteShell;
  // Keep the opening content clear; show the navigation veil only after scrolling.
  function syncScrollVeil() {
    window.parent.document.body.classList.toggle('site-scrolled', window.scrollY > 16);
  }
  window.addEventListener('scroll', syncScrollVeil, {passive:true});
  window.addEventListener('pageshow', syncScrollVeil);
  syncScrollVeil();
  // Refresh shared styles in the persistent shell without reloading its player.
  ['/style/main.css', '/style/site-nav.css', '/style/windows.css', '/style/frames.css'].forEach(function(path) {
    var source = document.querySelector('link[href*="' + path + '"]');
    var target = window.parent.document.querySelector('link[href*="' + path + '"]');
    if (source && !target) { target = window.parent.document.createElement('link'); target.rel = 'stylesheet'; window.parent.document.head.appendChild(target); }
    if (source && target && source.href !== target.href) target.href = source.href;
  });
  window.addEventListener('pageshow', function () { shell.theme(); });
  document.addEventListener('input', function (e) { if (e.target.matches('input[type=color]')) setTimeout(shell.theme, 0); });
  document.addEventListener('click', function () { setTimeout(shell.theme, 0); });
  document.querySelectorAll('.music-widget').forEach(function (el) { el.remove(); });
  // Root chrome stays fixed even while the embedded page scrolls.
  var chrome = window.parent.document;
  chrome.querySelectorAll('.site-last-updated[data-page-chrome]').forEach(function(n){n.remove();});
  var observers=[];
  document.querySelectorAll('.accent-strip,.site-last-updated').forEach(function(source){
    var copy=source.classList.contains('accent-strip')&&chrome.querySelector('.accent-strip[data-page-chrome]');
    if(!copy){copy=source.cloneNode(true);copy.dataset.pageChrome='true';chrome.body.appendChild(copy);}
    source.hidden=true;source.style.setProperty('display','none','important');
    if(source.classList.contains('site-last-updated')){
      var observer=new MutationObserver(function(){copy.textContent=source.textContent;});
      observer.observe(source,{childList:true,subtree:true,characterData:true});observers.push(observer);
    }
  });
  if(!chrome.querySelector('.accent-strip[data-page-chrome]'))fetch('/index.html').then(function(r){return r.text();}).then(function(html){if(chrome.querySelector('.accent-strip[data-page-chrome]'))return;var strip=new DOMParser().parseFromString(html,'text/html').querySelector('.accent-strip');if(strip){strip.dataset.pageChrome='true';chrome.body.appendChild(strip);}}).catch(function(){});
  window.addEventListener('pagehide',function(){observers.forEach(function(o){o.disconnect();});});
  // JS-driven navigations still stay inside the frame; sync the visible URL.
  if (window.parent.SiteNav) window.parent.SiteNav.update();
})();
