// Night mode
if (localStorage.getItem('night') === 'true') document.body.classList.add('night');

// Marquee click → journal
var marqueeStrip = document.querySelector('.accent-strip');
if (marqueeStrip) marqueeStrip.addEventListener('click', function() { SiteNavigate('/journal.html'); });

// Dropdown direction — pop up if dropdown would overflow viewport bottom
(function() {
  var nav = document.querySelector('.navBar-new');
  var dropdown = nav ? nav.querySelector('.nav-dropdown') : null;
  if (!nav || !dropdown) return;

  // Measure dropdown height once by briefly making it visible offscreen
  var dropHeight = 200;
  dropdown.style.visibility = 'hidden';
  dropdown.style.opacity = '0';
  dropdown.style.display = 'flex';
  dropdown.style.position = 'absolute';
  dropdown.style.left = '-9999px';
  dropHeight = dropdown.offsetHeight || 200;
  dropdown.style.left = '';
  dropdown.style.display = '';
  dropdown.style.visibility = '';
  dropdown.style.opacity = '';

  function checkDropDir() {
    var navRect = nav.getBoundingClientRect();
    var spaceBelow = window.innerHeight - navRect.bottom;
    var spaceAbove = navRect.top;
    nav.classList.toggle('drop-up', spaceBelow < dropHeight + 30 && spaceAbove > dropHeight + 30);
  }
  window.addEventListener('scroll', checkDropDir);
  window.addEventListener('resize', checkDropDir);
  checkDropDir();
})();

// Clock
function updateClock() {
  var now = new Date(), zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  var city = zone.split('/').pop().replace(/_/g, ' ');
  document.querySelectorAll('.clock-display').forEach(function(el) {
    el.replaceChildren();
    var time = document.createElement('time'); time.dateTime = now.toISOString();
    time.textContent = now.toLocaleTimeString([], {hour:'numeric',minute:'2-digit',second:'2-digit'});
    var date = document.createElement('small'); date.className = 'clock-date';
    date.textContent = now.toLocaleDateString([], {weekday:'short',month:'short',day:'numeric',year:'numeric'});
    var place = document.createElement('small'); place.className = 'clock-place';
    place.textContent = city + ' · timezone'; place.title = 'Approximate area from your device timezone: '+zone+'. This is not your precise location.';
    el.append(time,date,place);
  });
}
updateClock();
setInterval(updateClock, 1000);

// Analogous color
function complementOf(hex) {
  var r = parseInt(hex.slice(1,3),16)/255, g = parseInt(hex.slice(3,5),16)/255, b = parseInt(hex.slice(5,7),16)/255;
  var max = Math.max(r,g,b), min = Math.min(r,g,b);
  var h, s, l = (max+min)/2;
  if (max === min) { h = s = 0; } else {
    var d = max-min; s = l>0.5 ? d/(2-max-min) : d/(max+min);
    if (max===r) h=((g-b)/d+(g<b?6:0))/6; else if (max===g) h=((b-r)/d+2)/6; else h=((r-g)/d+4)/6;
  }
  h = (h+0.083)%1;
  function hue2rgb(p,q,t){if(t<0)t+=1;if(t>1)t-=1;if(t<1/6)return p+(q-p)*6*t;if(t<1/2)return q;if(t<2/3)return p+(q-p)*(2/3-t)*6;return p;}
  var rr,gg,bb;
  if(s===0){rr=gg=bb=l;}else{var q2=l<0.5?l*(1+s):l+s-l*s;var p2=2*l-q2;rr=hue2rgb(p2,q2,h+1/3);gg=hue2rgb(p2,q2,h);bb=hue2rgb(p2,q2,h-1/3);}
  return '#'+[rr,gg,bb].map(function(x){return Math.round(x*255).toString(16).padStart(2,'0');}).join('');
}

// Accent color system
function applyAccent(color) {
  var swatch = document.getElementById('colorSwatch');
  if (swatch) swatch.style.backgroundColor = color;
  SiteTheme.accent(document.documentElement,color);

  var comp = complementOf(color);
  document.documentElement.style.setProperty('--complement', comp);

  var r = parseInt(color.slice(1,3),16), g = parseInt(color.slice(3,5),16), b = parseInt(color.slice(5,7),16);
  var lum = (r*299 + g*587 + b*114) / 1000;
  var textColor = SiteTheme.foreground(color);

  var compText = SiteTheme.foreground(comp);
  document.documentElement.style.setProperty('--complement-text', compText);

  document.querySelectorAll('.music-controls, .gallery-header, .lightbox-header, .highlight').forEach(function(el) { el.style.backgroundColor = color; el.style.color = textColor; });
  document.querySelectorAll('.mc-btn, .gallery-label, .gallery-viewall, .gallery-icon, .gallery-count').forEach(function(el) { el.style.color = textColor; });
  document.querySelectorAll('.navBar-new .active').forEach(function(el) { el.style.backgroundColor = color + '40'; });
  document.querySelectorAll('.nav-contact').forEach(function(el) { el.style.backgroundColor = comp; el.style.color = compText; });

  var strip = document.querySelector('.accent-strip');
  if (strip) { strip.style.backgroundColor = color; var marquee = strip.querySelector('.accent-marquee'); if (marquee) marquee.style.color = textColor; }

  var footer = document.querySelector('.site-footer');
  if (footer) { footer.style.backgroundColor = color; footer.querySelectorAll('.footer-brand, .footer-copy, .footer-links a').forEach(function(el) { el.style.color = textColor; }); }

  document.documentElement.style.setProperty('--accent-text', textColor);
  if (window.parent !== window && window.parent.SiteShell) setTimeout(window.parent.SiteShell.theme, 0);
  document.documentElement.style.setProperty('--accent-ink', document.body.classList.contains('night') && lum < 128 ? '#dedbd3' : color);
}

// Init accent picker
(function() {
  var picker = document.getElementById('accentPicker');
  var saved = localStorage.getItem('accent');
  var initial = /^#[0-9a-f]{6}$/i.test(saved || '') ? saved : '#262626';
  applyAccent(initial);
  if (picker) picker.value = initial;
  if (picker) {
    picker.addEventListener('input', function(e) { applyAccent(e.target.value); localStorage.setItem('accent', e.target.value); });
    picker.addEventListener('change', function(e) { applyAccent(e.target.value); localStorage.setItem('accent', e.target.value); });
  }
})();

// Sun counter + last updated
var sunCount = 0;
var sunCounter = document.createElement('div');
sunCounter.className = 'site-sun-counter';
sunCounter.textContent = 'suns: 0';
sunCounter.style.cssText = 'position:absolute;top:32px;left:12px;z-index:10000;font-size:12px;font-family:monospace;color:var(--accent, #262626);pointer-events:none;';
document.body.appendChild(sunCounter);

var lastUpdated = document.createElement('div');
lastUpdated.className = 'site-last-updated';
lastUpdated.textContent = 'last updated: 12.20.2026';
Promise.all([fetch('/data/changelog.json').then(function(r){return r.json();}),fetch('/data/change-history.json').then(function(r){return r.json();})]).then(function(data){
  var latest=[data[0][0].date,data[1][0].date.slice(0,10)].sort().pop().split('-');
  lastUpdated.textContent='last updated: '+latest[1]+'.'+latest[2]+'.'+latest[0];
}).catch(function(){});
lastUpdated.style.cssText = 'position:absolute;top:32px;right:12px;z-index:10000;font-size:12px;font-family:monospace;color:var(--accent, #262626);pointer-events:none;';
document.body.appendChild(lastUpdated);

document.addEventListener('dblclick', function(e) {
  var pc = document.getElementById('paintCanvas');
  if (pc && pc.classList.contains('active')) return;
  if (e.target.closest('.music-widget, .gallery-widget, .clock-widget, .img-widget, .text-widget, .color-widget, .paint-widget, .lightbox, .navBar-new, .mosaic, .accent-strip, .site-footer, .archive-widget, .work-filters, .search-widget, .back-to-top, .mobile-sun-logo, #widgetSummoner, #summonerBtn, #summonerMenu, model-viewer, a, button, input, select, textarea, label, img, .win-dot, .feed-post, .feed-readmore, .filter-bubble, .about-photo-widget, #paintCanvas')) return;
  var accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#262626';
  var sun = document.createElement('div');
  sun.style.cssText = 'position:fixed;width:88px;height:88px;pointer-events:none;z-index:9999;left:' + (e.clientX - 29) + 'px;top:' + (e.clientY - 29) + 'px;background-color:' + accent + ';-webkit-mask:url(/assets/sun.png) center/contain no-repeat;mask:url(/assets/sun.png) center/contain no-repeat;filter:drop-shadow(0 0 2px #000) drop-shadow(0 0 1px #fff);';
  document.body.appendChild(sun);
  sunCount++;
  sunCounter.textContent = 'suns: ' + sunCount;
});

// Highlight text on page
function highlightText(query) {
  clearHighlights();
  if (!query || query.length < 2) return 0;
  var body = document.body;
  var walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, {
    acceptNode: function(node) {
      var parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      var tag = parent.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IFRAME' || tag === 'NOSCRIPT') return NodeFilter.FILTER_REJECT;
      if (parent.closest('.accent-strip, .accent-marquee, .search-widget, .search-results')) return NodeFilter.FILTER_REJECT;
      if (node.textContent.toLowerCase().indexOf(query) === -1) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  var nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  var count = 0;
  nodes.forEach(function(textNode) {
    var text = textNode.textContent;
    var lower = text.toLowerCase();
    var idx = lower.indexOf(query);
    if (idx === -1) return;
    var frag = document.createDocumentFragment();
    var lastIdx = 0;
    while (idx !== -1) {
      frag.appendChild(document.createTextNode(text.slice(lastIdx, idx)));
      var mark = document.createElement('mark');
      mark.className = 'search-highlight';
      mark.textContent = text.slice(idx, idx + query.length);
      frag.appendChild(mark);
      lastIdx = idx + query.length;
      count++;
      idx = lower.indexOf(query, lastIdx);
    }
    frag.appendChild(document.createTextNode(text.slice(lastIdx)));
    textNode.parentNode.replaceChild(frag, textNode);
  });
  return count;
}

function clearHighlights() {
  document.querySelectorAll('mark.search-highlight').forEach(function(mark) {
    var parent = mark.parentNode;
    parent.replaceChild(document.createTextNode(mark.textContent), mark);
    parent.normalize();
  });
}

function scrollToFirstHighlight() {
  var first = document.querySelector('mark.search-highlight');
  if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// On page load: check for ?q= param and highlight
(function() {
  var params = new URLSearchParams(window.location.search);
  var q = params.get('q');
  if (q) {
    q = q.toLowerCase().trim();
    // Wait for dynamic content to load
    setTimeout(function() {
      var count = highlightText(q);
      if (count > 0) scrollToFirstHighlight();
      var input = document.getElementById('siteSearch');
      if (input) input.value = q;
    }, 500);
  }
})();

// Site search
(function() {
  var pages = [
    {url:'index.html', name:'home'},
    {url:'work.html', name:'work'},
    {url:'art.html', name:'art'},
    {url:'info.html', name:'info'},
    {url:'contact.html', name:'contact'},
    {url:'journal.html', name:'journal'},
    {url:'/lab/', name:'lab'},
    {url:'slash.html', name:'slash'}
  ];
  var indexed = false;
  var input = document.getElementById('siteSearch');
  var results = document.getElementById('searchResults');
  if (!input || !results) return;

  function indexPages() {
    if (indexed) return Promise.resolve();
    indexed = true;
    var tasks = pages.map(function(p) {
      return fetch(p.url).then(function(r) { return r.text(); }).then(function(html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        doc.querySelectorAll('script,style,nav,footer,svg,.accent-strip,.accent-marquee').forEach(function(el) { el.remove(); });
        p.text = doc.body.textContent.replace(/\s+/g, ' ').toLowerCase();
      }).catch(function() { p.text = ''; });
    });
    tasks.push(fetch('/journal.json?v=20261224-29',{cache:'no-cache'}).then(function(r) { return r.json(); }).then(function(data) {
      var journal = pages.find(function(p) { return p.url === 'journal.html'; });
      if (journal && data.entries) {
        var blogText = data.entries.map(function(e) {
          var parts = [e.date || '', e.body || ''];
          if (e.songs) e.songs.forEach(function(s) { parts.push(s.title || '', s.artist || ''); });
          return parts.join(' ');
        }).join(' ');
        journal.text = (journal.text || '') + ' ' + blogText.replace(/\s+/g, ' ').toLowerCase();
      }
    }).catch(function() {}));
    return Promise.all(tasks);
  }

  // Check if query matches current page
  function currentPageUrl() {
    var path = window.location.pathname;
    var file = path.split('/').pop() || 'index.html';
    return file;
  }

  function doSearch(q) {
    results.innerHTML = '';
    clearHighlights();
    if (!q) { results.classList.remove('open'); return; }

    // Highlight on current page first
    var localCount = highlightText(q);
    if (localCount > 0) {
      var thisPage = document.createElement('a');
      thisPage.href = '#';
      thisPage.innerHTML = '<strong>this page</strong> <small style="opacity:0.6">(' + localCount + ' match' + (localCount > 1 ? 'es' : '') + ')</small>';
      thisPage.addEventListener('click', function(e) {
        e.preventDefault();
        scrollToFirstHighlight();
        results.classList.remove('open');
      });
      results.appendChild(thisPage);
    }

    // Search other pages
    var found = localCount > 0;
    var curUrl = currentPageUrl();
    pages.forEach(function(p) {
      if (p.url === curUrl) return;
      var nameMatch = p.name.includes(q);
      var idx = p.text ? p.text.indexOf(q) : -1;
      if (!nameMatch && idx === -1) return;
      found = true;
      var a = document.createElement('a');
      a.href = p.url + '?q=' + encodeURIComponent(q);
      if (idx !== -1) {
        var start = Math.max(0, idx - 20);
        var end = Math.min(p.text.length, idx + q.length + 30);
        var snippet = (start > 0 ? '...' : '') + p.text.slice(start, end).trim() + (end < p.text.length ? '...' : '');
        a.innerHTML = '<strong>' + p.name + '</strong><br><small style="opacity:0.6">' + snippet + '</small>';
      } else {
        a.textContent = p.name;
      }
      results.appendChild(a);
    });
    results.classList.toggle('open', found);
  }

  var debounce;
  input.addEventListener('focus', function() { indexPages(); });
  input.addEventListener('input', function() {
    var q = this.value.toLowerCase().trim();
    clearTimeout(debounce);
    debounce = setTimeout(function() {
      indexPages().then(function() { doSearch(q); });
    }, 150);
  });
  input.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
      var first = results.querySelector('a');
      if (first) {
        if (first.href.indexOf('#') !== -1 || first.href.indexOf(currentPageUrl()) !== -1) {
          scrollToFirstHighlight();
          results.classList.remove('open');
        } else {
          SiteNavigate(first.href);
        }
        e.preventDefault();
      }
    }
    if (e.key === 'Escape') {
      clearHighlights();
      input.value = '';
      results.classList.remove('open');
    }
  });
  document.addEventListener('click', function(e) {
    if (!e.target.closest('.search-widget')) results.classList.remove('open');
  });
})();

// Flipbook wiggle for paint canvas
function initFlipbook(canvas) {
  if (!canvas || canvas._flipbookInit) return;
  canvas._flipbookInit = true;
  var ghost = document.getElementById('paintGhost');
  if (!ghost) {
    ghost = document.createElement('canvas');
    ghost.id = 'paintGhost';
    canvas.parentNode.insertBefore(ghost, canvas.nextSibling);
  }
  var gctx = ghost.getContext('2d');
  setInterval(function() {
    if (!canvas.width || !canvas.height) return;
    if (ghost.width !== canvas.width || ghost.height !== canvas.height) {
      ghost.width = canvas.width; ghost.height = canvas.height;
    }
    gctx.clearRect(0, 0, ghost.width, ghost.height);
    var strips = 80;
    var stripH = Math.ceil(ghost.height / strips);
    var seed = Math.random() * 1000;
    for (var i = 0; i < strips; i++) {
      var y = i * stripH;
      var sx = 1 + Math.sin(i * 7.3 + seed) * 0.002;
      gctx.save();
      gctx.setTransform(sx, 0, 0, 1, 0, 0);
      gctx.drawImage(canvas, 0, y, canvas.width, stripH, 0, y, canvas.width, stripH);
      gctx.restore();
    }
    canvas.style.opacity = '0';
    ghost.style.opacity = '1';
  }, 100);
}

// Auto-init flipbook if paint canvas exists on page load
(function() {
  var c = document.getElementById('paintCanvas');
  if (c) setTimeout(function() { initFlipbook(c); }, 500);
})();

// Universal lightbox for spawned widgets
(function() {
  if (document.getElementById('sharedLightbox')) return;
  var lb = document.createElement('div');
  lb.id = 'sharedLightbox';
  lb.className = 'lightbox';
  lb.innerHTML = '<div class="win-titlebar"><span class="win-title">salvi.world/photos</span><div class="win-dots"><span class="win-dot win-close" onclick="document.getElementById(\'sharedLightbox\').classList.remove(\'active\')">✕</span><span class="win-dot win-min">−</span><span class="win-dot win-max">□</span></div></div><div class="lightbox-body"><span class="lb-arrow lb-prev" onclick="sharedLbNav(-1)">‹</span><img src="" alt=""><span class="lb-arrow lb-next" onclick="sharedLbNav(1)">›</span></div>';
  document.body.appendChild(lb);

  var sharedLbImgs = [], sharedLbIdx = 0;
  window.sharedLbNav = function(dir) {
    sharedLbIdx = (sharedLbIdx + dir + sharedLbImgs.length) % sharedLbImgs.length;
    lb.querySelector('.lightbox-body img').src = sharedLbImgs[sharedLbIdx];
  };
  window.openSharedLightbox = function(imgs, idx) {
    sharedLbImgs = imgs;
    sharedLbIdx = idx || 0;
    lb.querySelector('.lightbox-body img').src = sharedLbImgs[sharedLbIdx];
    lb.classList.add('active');
  };
  document.addEventListener('keydown', function(e) {
    if (!lb.classList.contains('active')) return;
    if (e.key === 'ArrowLeft') sharedLbNav(-1);
    if (e.key === 'ArrowRight') sharedLbNav(1);
    if (e.key === 'Escape') lb.classList.remove('active');
  });
  // Click on any gallery-grid img that's inside a spawned widget
  document.addEventListener('click', function(e) {
    var img = e.target;
    if (img.tagName !== 'IMG') return;
    var grid = img.closest('.gallery-grid');
    if (!grid) return;
    var imgs = Array.from(grid.querySelectorAll('img'));
    var srcs = imgs.map(function(i) { return i.src; });
    var idx = imgs.indexOf(img);
    openSharedLightbox(srcs, idx);
  });
})();

// Widget summoner — + button at bottom center
(function() {
  var widgets = [
    { name: 'music player', icon: '🎵', html: '<div class="music-widget" style="position:fixed;left:15%;top:25%;z-index:99999;display:block;width:260px;"><div class="win-titlebar"><span class="win-title">salvi.world/audio</span><div class="win-dots"><span class="win-dot win-close" onclick="this.closest(\'.music-widget\').remove()">✕</span><span class="win-dot win-min" onclick="this.closest(\'.music-widget\').classList.toggle(\'minimized\')">−</span><span class="win-dot win-max">□</span></div></div><div class="music-header" onclick="this.closest(\'.music-widget\').classList.toggle(\'open\')"><div class="music-info"><span class="music-dot"></span><span class="music-title"><span class="music-marquee">now playing -- liquiid radio --</span></span></div><div class="music-controls"><span class="mc-btn">⏮</span><span class="mc-btn">▶</span><span class="mc-btn">⏭</span></div></div><div class="music-body"><iframe style="border-radius:12px" src="https://open.spotify.com/embed/playlist/0zM4GAv9I4pJJqM5NfUw3C?utm_source=generator&theme=0" width="100%" height="352" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe></div></div>' },
    { name: 'photo gallery', icon: '📸', html: '<div class="gallery-widget" style="position:fixed;right:10%;top:20%;z-index:99999;display:block;width:270px;"><div class="win-titlebar"><span class="win-title">salvi.world/photos</span><div class="win-dots"><span class="win-dot win-close" onclick="this.closest(\'.gallery-widget\').remove()">✕</span><span class="win-dot win-min" onclick="this.closest(\'.gallery-widget\').classList.toggle(\'minimized\')">−</span><span class="win-dot win-max">□</span></div></div><div class="gallery-header" onclick="this.closest(\'.gallery-widget\').classList.toggle(\'open\')"><div class="gallery-preview"><img src="/foto work/IMG_0209.JPG" alt=""><img src="/foto work/IMG_0255.JPG" alt=""><img src="/foto work/IMG_2196.PNG" alt=""></div><span class="gallery-label">photos</span><span class="gallery-viewall">view all +</span></div><div class="gallery-body"><div class="gallery-grid" style="max-height:250px;overflow-y:auto;"><img loading="lazy" src="/foto work/IMG_01.jpg" alt=""><img loading="lazy" src="/foto work/IMG_0202.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0207.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0208.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0209.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0210.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0211.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0212.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0213.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0214.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0215.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0216.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0217.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0218.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0219.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0220.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0221.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0222.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0223.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0224.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0225.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0226.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0227.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0228.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0229.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0230.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0231.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0232.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0233.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0234.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0235.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0236.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0237.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0239.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0240.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0241.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0242.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0243.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0244.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0245.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0246.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0247.jpg" alt=""><img loading="lazy" src="/foto work/IMG_0248.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0249.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0250.jpg" alt=""><img loading="lazy" src="/foto work/IMG_0253.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0254.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0255.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0256.JPG" alt=""><img loading="lazy" src="/foto work/IMG_0495.JPG" alt=""><img loading="lazy" src="/foto work/IMG_2196.PNG" alt=""><img loading="lazy" src="/foto work/IMG_294.jpg" alt=""><img loading="lazy" src="/foto work/IMG_4198.jpg" alt=""><img loading="lazy" src="/foto work/IMG_5565_SnapseedCopy.jpg" alt=""><img loading="lazy" src="/foto work/IMG_5565_SnapseedCopy_SnapseedCopy.jpg" alt=""><img loading="lazy" src="/foto work/IMG_9633_SnapseedCopy.jpg" alt=""></div></div></div>' },
    { name: 'drawing', icon: '🖍️', action: function() {
      var pw = document.getElementById('paintWidget');
      if (pw) { pw.style.display = ''; var tog = document.getElementById('paintToggle'); if (tog && !tog.classList.contains('active')) tog.click(); return; }
      // Spawn paint widget + canvas on pages that don't have it
      var widget = document.createElement('div');
      widget.className = 'paint-widget';
      widget.id = 'paintWidget';
      widget.innerHTML = '<button id="paintToggle" class="active">🖍️</button><button id="paintEraser">🧽</button><input type="color" id="paintColor" value="#262626" class="paint-color-input"><button id="paintExit" class="paint-exit">✕</button><button id="paintClear">🗑️</button>';
      document.body.appendChild(widget);
      var canvas = document.createElement('canvas');
      canvas.id = 'paintCanvas';
      canvas.className = 'active';
      document.body.appendChild(canvas);
      // Init paint
      var c = canvas, ctx = c.getContext('2d');
      c.width = window.innerWidth; c.height = window.innerHeight;
      if(window.SiteLab)SiteLab.attachDrawing(c);
      var on = true, dr = false, er = false, lx, ly, bSize = 8, eSize = 46;
      var accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#262626';
      var color = accent;
      document.getElementById('paintToggle').addEventListener('click', function() { on = !on; this.classList.toggle('active', on); this.textContent = on ? '✋' : '🖍️'; });
      document.getElementById('paintColor').addEventListener('input', function() { color = this.value; er = false; document.getElementById('paintEraser').classList.remove('active'); });
      document.getElementById('paintEraser').addEventListener('click', function() { er = !er; this.classList.toggle('active', er); });
      document.getElementById('paintClear').addEventListener('click', function() { if(window.SiteLab)SiteLab.clearDrawing();else ctx.clearRect(0, 0, c.width, c.height); });
      document.getElementById('paintExit').addEventListener('click', function() { on = false; document.getElementById('paintToggle').classList.remove('active'); document.getElementById('paintToggle').textContent = '🖍️'; });
      function draw(x, y) { if(window.SiteLab){SiteLab.stroke({x1:lx,y1:ly,x2:x,y2:y,width:er?eSize:bSize,erase:er,color:color});lx=x;ly=y;return;} ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(x, y); ctx.lineWidth = er ? eSize : bSize; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalCompositeOperation = er ? 'destination-out' : 'source-over'; ctx.strokeStyle = er ? 'rgba(0,0,0,1)' : color; ctx.stroke(); lx = x; ly = y; }
      document.addEventListener('mousedown', function(e) { if (!on || (window.SiteLab&&SiteLab.isPanning()) || e.target.closest('.site-window,.paint-widget,.navBar-new,.nav-dropdown,.search-widget,.color-widget,.clock-widget,.accent-strip,.site-footer,#widgetSummoner,button,input,select,textarea,iframe')) return; dr = true; lx = e.clientX; ly = e.clientY; });
      document.addEventListener('mousemove', function(e) { if (dr) draw(e.clientX, e.clientY); });
      document.addEventListener('mouseup', function() { dr = false; });
      document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && on) { on = false; document.getElementById('paintToggle').classList.remove('active'); document.getElementById('paintToggle').textContent = '🖍️'; } });
      initFlipbook(canvas);
    } },
    { name: 'clock', icon: '🕐', html: '<div class="clock-widget" style="position:fixed;right:10%;top:30%;z-index:99999;"><span class="clock-display"></span></div>', after: function() { updateClock(); } },
    { name: 'color', icon: '🎨', html: '<div class="color-widget" style="position:fixed;left:10%;top:30%;z-index:99999;display:flex !important;"><div class="color-swatch"><input type="color" class="color-input" value="#262626"></div><label class="color-label">color</label></div>', after: function(el) { var inp=el.querySelector('input[type=color]'); var saved=localStorage.getItem('accent'); if(saved)inp.value=saved; inp.addEventListener('input',function(){applyAccent(this.value);localStorage.setItem('accent',this.value);}); } },
    { name: 'search', icon: '🔍', action: function() { var s = document.getElementById('siteSearch'); if (s) { s.focus(); } } },
    { name: 'night mode', icon: '🌙', action: function(item) { document.body.classList.toggle('night'); localStorage.setItem('night', document.body.classList.contains('night')); applyAccent(localStorage.getItem('accent') || '#262626'); var icon = item.querySelector('.summoner-icon'); if (icon) { icon.innerHTML = window.parent.SiteIcons ? window.parent.SiteIcons.html('night') : '☽'; } } },
    { name: 'back to top', icon: '⬆', action: function() { window.scrollTo({top:0,behavior:'smooth'}); } },
    { name: 'slash mode', icon: '/', action: function(item) {
      var key = '_slashOriginals';
      if (document.body[key]) {
        document.body[key].forEach(function(o) { o.node.textContent = o.text; });
        document.body[key] = null;
        document.body.style.fontFamily = '';
        document.body.style.letterSpacing = '';
        var icon = item.querySelector('.summoner-icon'); if(icon) icon.textContent = '/';
        return;
      }
      var map = {a:'Oo',b:'((',c:'[[',d:'))',e:'(-',f:'(=',g:'O)',h:'][',i:'ii',j:'-i',k:'<<',l:'--',m:'^^',n:'^',o:'\u2299',p:'o_',q:')O',r:'//',s:'(\u22C5)',t:'+',u:'u',v:' \u2216./ ',w:'OO',x:'x',y:'x_',z:')(',' ':'\u00A0\u00A0'};
      var originals = [];
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode: function(n) {
          var p = n.parentElement;
          if (!p) return NodeFilter.FILTER_REJECT;
          if (p.closest('script,style,input,textarea,iframe,#widgetSummoner,#summonerMenu,.search-widget,.accent-marquee')) return NodeFilter.FILTER_REJECT;
          if (n.textContent.trim().length === 0) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      var nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function(n) {
        originals.push({ node: n, text: n.textContent });
        var out = '', lower = n.textContent.toLowerCase();
        for (var i = 0; i < lower.length; i++) out += map[lower[i]] || lower[i];
        n.textContent = out;
      });
      document.body[key] = originals;
      document.body.style.fontFamily = 'monospace';
      document.body.style.letterSpacing = '0.08em';
      var icon = item.querySelector('.summoner-icon'); if(icon) icon.textContent = 'abc';
    } }
  ];

  var container = document.createElement('div');
  container.id = 'widgetSummoner';
  container.style.cssText = 'position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:999999;';
  document.body.appendChild(container);

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Open widgets');
  btn.setAttribute('aria-controls', 'summonerMenu');
  btn.id = 'summonerBtn';
  btn.innerHTML = '+';
  btn.style.cssText = 'width:36px;height:36px;background:white;border:3px solid rgb(210,206,206);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,0.15);transition:transform 0.2s,background 0.2s;user-select:none;color:#333;margin:0 auto;';
  container.appendChild(btn);

  var menu = document.createElement('div');
  menu.id = 'summonerMenu';
  menu.style.cssText = 'position:absolute;bottom:44px;left:50%;transform:translateX(-50%);background:white;border:3px solid rgb(210,206,206);border-radius:12px;padding:8px;grid-template-columns:repeat(3,1fr);gap:4px;box-shadow:0 4px 20px rgba(0,0,0,0.1);opacity:0;visibility:hidden;transition:opacity 0.25s,visibility 0.25s;display:grid;';
  container.appendChild(menu);

  widgets.forEach(function(w) {
    var item = document.createElement('button');
    item.type = 'button';
    item.setAttribute('aria-label', w.name);
    item.textContent = w.icon;
    item.title = w.name;
    item.style.cssText = 'padding:6px;font-size:18px;cursor:pointer;border-radius:6px;text-align:center;line-height:1;';
    item.addEventListener('mouseenter', function() { this.style.backgroundColor = '#f0f0f0'; });
    item.addEventListener('mouseleave', function() { this.style.backgroundColor = ''; });
    item.addEventListener('click', function(e) {
      e.stopPropagation();
      openWidget(w, item);
      toggleMenu(false);
    });
    if (w.name === 'night mode' && document.body.classList.contains('night')) item.textContent = '☀️';
    menu.appendChild(item);
  });

  function openWidget(w, item) {
    if (w.name === 'music player' && window.parent !== window && window.parent.SiteShell) { window.parent.SiteShell.audio(); return; }
    if (w.action) { w.action(item || btn); return; }
    var selectors = {'music player':'.music-widget','photo gallery':'.gallery-widget','clock':'.clock-widget','color':'.color-widget'};
    var el = selectors[w.name] && document.querySelector(selectors[w.name]);
    if (!el && w.html) {
      var div = document.createElement('div'); div.innerHTML = w.html;
      el = div.firstElementChild; document.body.appendChild(el);
      if (w.after) w.after(el);
    }
    if (el) { makeDraggable(el); SiteWindows.open(el); el.classList.add('open'); }
  }
  window.SiteWidgets = {menu:toggleMenu, open: function(name) {
    var w = widgets.find(function(w) { return w.name === name; });
    if (w) openWidget(w);
  }};
  var menuOpen = false;
  function toggleMenu(state) {
    menuOpen = typeof state === 'boolean' ? state : !menuOpen;
    if (!menuOpen) btn.dataset.hoverOpened = 'false';
    menu.style.opacity = menuOpen ? '1' : '0';
    menu.style.visibility = menuOpen ? 'visible' : 'hidden';
    btn.setAttribute('aria-expanded', String(menuOpen));
    btn.style.color = menuOpen ? 'var(--accent-text)' : '#262626';
    btn.style.transform = 'none';
    btn.style.backgroundColor = menuOpen ? 'var(--accent, #262626)' : 'white';
  }

  btn.addEventListener('click', function(e) {
    e.stopPropagation();
    if (menuOpen && btn.dataset.hoverOpened === 'true') { btn.dataset.hoverOpened = 'false'; toggleMenu(true); } else toggleMenu();
  });
  document.addEventListener('keydown', function(e) { if (e.key === 'Escape') toggleMenu(false); });
  document.addEventListener('click', function(e) {
    if (!e.target.closest('#widgetSummoner')) toggleMenu(false);
  });
})();
