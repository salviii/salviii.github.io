/* Keep the audio document alive while the static pages navigate inside it. */
(function () {
  'use strict';
  window.SiteNavigate = function(url) { location.href = url; };
  if (!/^https?:$/.test(location.protocol)) return;
  try {
    if (window.parent !== window && window.parent.SiteShell) {
      document.documentElement.classList.add('site-in-shell');
      window.SiteNavigate = function(url) { window.parent.SiteShell.navigate(new URL(url, location.href).href); };
      // Suppress legacy player requests before their iframes are parsed.
      new MutationObserver(function (records) {
        records.forEach(function (r) { r.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;
          var frames = node.matches('iframe') ? [node] : node.querySelectorAll('iframe');
          Array.from(frames).forEach(function (frame) { if (frame.closest('.music-widget')) { frame.removeAttribute('src'); } });
        }); });
      }).observe(document.documentElement, {subtree:true,childList:true});
      return;
    }
  } catch (_) { /* An outer cross-origin frame does not prevent a local shell. */ }
  window.SiteNavigate = function(url) { location.href = url; };
  var route = location.pathname + location.search + location.hash;
  location.replace('/shell.html?path=' + encodeURIComponent(route));
})();
