(function () {
  'use strict';
  function cover(item) {
    var frame = document.createElement('span'); frame.className = 'audio-cover';
    var fallback = document.createElement('span'); fallback.className = 'audio-cover-fallback'; fallback.textContent = item.provider === 'spotify' ? 'liquiid\nradio' : 'original\nsound'; frame.appendChild(fallback);
    if (item.artwork) { var image = document.createElement('img'); image.src = item.artwork; image.alt = ''; image.loading = 'lazy'; image.onerror = function() { image.remove(); }; frame.appendChild(image); }
    return frame;
  }
  window.AudioCatalog = {cover:cover, ready:fetch('/data/audio-library.json').then(function(r) { if (!r.ok) throw new Error('Library unavailable'); return r.json(); }).then(function(data) { return data.items; })};
})();
