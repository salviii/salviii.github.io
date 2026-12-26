/* Journal-style pixel previews without changing an image's original source. */
(function () {
  'use strict';
  var states = new WeakMap(), catalogues = {};
  var skipped = '.nav-logo,.floating-art-left,[data-scroll-frame],[data-image-loading="off"],#journalPhotoGrid img,#journalFeed .feed-images img,#journalFeed .feed-slide img';
  function key(source) { try { return decodeURI(new URL(source, location.href).pathname); } catch (_) { return source; } }
  function catalogue(name) {
    try { if (parent !== window && parent.SiteImageLoading) return parent.SiteImageLoading.catalogue(name); } catch (_) {}
    if (!catalogues[name]) catalogues[name] = fetch('/data/' + (name === 'journal' ? 'journal-image-previews' : 'image-previews') + '.json?v=20261224-35')
      .then(function (response) { if (!response.ok) throw new Error('No image previews'); return response.json(); })
      .then(function (data) { var map = {}; Object.keys(data).forEach(function (source) { map[key(source)] = data[source]; }); return map; })
      .catch(function () { return {}; });
    return catalogues[name];
  }
  window.SiteImageLoading = { catalogue: catalogue };
  function eligible(image) {
    var source = image.getAttribute('src');
    return source && !image.matches(skipped) && !image.dataset.fullSrc && !/^(data:|blob:)/.test(source) && !/\.(gif|svg)(?:[?#]|$)/i.test(source) && !source.includes('/spawn-scroll/');
  }
  function clear(image) {
    image.classList.remove('site-image-pixelated');
    image.style.removeProperty('--site-image-preview');
  }
  function ready(image, state) {
    if (states.get(image) !== state || !image.complete || !image.naturalWidth || state.decoding) return;
    state.decoding = true;
    (image.decode ? image.decode().catch(function () {}) : Promise.resolve()).then(function () {
      if (states.get(image) !== state) return;
      clear(image); image.dataset.siteImageState = 'ready';
      image.classList.add('site-image-ready');
    });
  }
  function prepare(image, changed) {
    if (!eligible(image)) { clear(image); states.delete(image); return; }
    if (!changed && states.has(image)) return;
    clear(image); image.classList.remove('site-image-ready');
    var source = image.getAttribute('src'), state = { source: source, decoding: false };
    states.set(image, state);
    if (!image.hasAttribute('loading')) image.loading = 'lazy';
    image.decoding = 'async';
    if (image.complete && image.naturalWidth) { image.dataset.siteImageState = 'ready'; return; }
    image.dataset.siteImageState = 'preview'; image.classList.add('site-image-pixelated');
    var url = new URL(source, location.href);
    if (url.origin === location.origin) {
      var name = url.pathname.startsWith('/images/') ? 'journal' : 'site';
      catalogue(name).then(function (map) {
        if (name === 'journal' && !map[key(source)]) return catalogue('site').then(function (extra) { return extra[key(source)]; });
        return map[key(source)];
      }).then(function (preview) {
        if (states.get(image) !== state || image.dataset.siteImageState !== 'preview') return;
        if (!preview) return;
        // Preserve full-size intrinsic proportions while CSS renders the tiny preview.
        if (!image.hasAttribute('width') && !image.hasAttribute('height')) {
          image.width = preview.width; image.height = preview.height;
        }
        image.style.setProperty('--site-image-preview', 'url("' + preview.preview + '")');
      });
    }
    ready(image, state);
  }
  function scan(root) {
    if (root.nodeType !== 1) return;
    if (root.matches('img')) prepare(root);
    root.querySelectorAll('img').forEach(function (image) { prepare(image); });
  }
  document.addEventListener('load', function (event) {
    if (event.target.tagName === 'IMG') { var state = states.get(event.target); if (state) ready(event.target, state); }
  }, true);
  document.addEventListener('error', function (event) {
    if (event.target.tagName === 'IMG' && states.has(event.target)) {
      clear(event.target); event.target.dataset.siteImageState = 'error';
    }
  }, true);
  scan(document.documentElement);
  new MutationObserver(function (records) {
    records.forEach(function (record) {
      if (record.type === 'attributes') prepare(record.target, true);
      else record.addedNodes.forEach(scan);
    });
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'srcset'] });
})();
