(function () {
  'use strict';
  var items = [], filter = 'all', search = document.getElementById('librarySearch'), list = document.getElementById('libraryItems');
  var audio=window.parent.SiteAudio;
  var now=document.createElement('section');now.className='library-now';now.setAttribute('aria-label','Currently playing');
  now.innerHTML='<div class="library-now-cover" aria-hidden="true"></div><div class="library-now-info"><small>currently playing</small><h2>Choose something to listen to</h2><div class="library-wave" aria-hidden="true">'+Array.from({length:64},function(_,i){return '<i style="--beat:'+((i%7)*.11)+'s"></i>';}).join('')+'</div><div class="library-transport"><button type="button" data-action="previous">‹</button><button type="button" data-action="toggle">play</button><button type="button" data-action="next">›</button><button type="button" data-action="open">open player *</button></div></div>';
  document.querySelector('.audio-library-heading').appendChild(now);
  if(audio){var unsubscribe=audio.subscribe(function(state){
    now.dataset.playing=String(state.playing&&!state.muted);var item=state.item;
    now.querySelector('h2').textContent=item?item.title:'Choose something to listen to';
    var disc=now.querySelector('.library-now-cover');if(disc.dataset.id!==(item?item.id:'')){disc.replaceChildren();disc.dataset.id=item?item.id:'';if(item)disc.appendChild(AudioCatalog.cover(item));}
    var play=now.querySelector('[data-action="toggle"]');play.setAttribute('aria-label',state.playing?'Pause audio':'Play audio');play.innerHTML=state.playing?'<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><rect x="4" y="3" width="3" height="10"/><rect x="9" y="3" width="3" height="10"/></svg>':'<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M4 2.5v11L13 8Z"/></svg>';
    now.querySelectorAll('[data-action]').forEach(function(b){b.disabled=b.dataset.action==='toggle'?!state.ready:!item;});
    now.querySelector('[data-action="previous"]').setAttribute('aria-label',item&&item.kind==='playlist'?'Previous playlist':'Previous sound');
    now.querySelector('[data-action="next"]').setAttribute('aria-label',item&&item.kind==='playlist'?'Next playlist':'Next sound');
  });window.addEventListener('pagehide',unsubscribe);if(audio.meter){var offMeter=audio.meter(function(levels){var bars=now.querySelectorAll('.library-wave i');bars.forEach(function(bar,index){bar.style.height=(2+levels[Math.round(index/Math.max(1,bars.length-1)*(levels.length-1))]*48)+'px';});});window.addEventListener('pagehide',offMeter);}now.addEventListener('click',function(e){var b=e.target.closest('[data-action]');if(b&&!b.disabled)audio[b.dataset.action]();});}
  function render() {
    list.replaceChildren();
    var matching = items.filter(function(item) { return (filter==='all'||item.kind===filter) && item.title.toLowerCase().includes(search.value.trim().toLowerCase()); });
    document.getElementById('libraryCount').textContent = matching.length+' / '+items.length;
    if (!matching.length) { var p = document.createElement('p'); p.textContent = filter === 'show' ? 'Radio shows will live here. First transmission coming when it’s ready.' : 'No sounds match your search.'; list.appendChild(p); return; }
    matching.forEach(function(item) {
      var card = document.createElement('article'); card.className = 'library-item';
      var play = document.createElement('button'); play.type = 'button'; play.className = 'library-play'; play.setAttribute('aria-label','Listen to '+item.title); play.appendChild(AudioCatalog.cover(item));
      var title = document.createElement('strong'); title.textContent = item.title; play.appendChild(title);
      var sub = document.createElement('small'); sub.textContent = item.kind==='playlist' ? 'playlist · Spotify' : 'original sound · SoundCloud'; play.appendChild(sub);
      play.onclick = function() { if (window.parent.SiteShell) window.parent.SiteShell.audio(item.id); };
      var a = document.createElement('a'); a.className = 'library-external'; a.textContent = '*'; a.href = item.url; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label','Open '+item.title+' on '+item.provider);
      card.append(play,a); list.appendChild(card);
    });
  }
  document.querySelectorAll('[data-filter]').forEach(function(b) { b.onclick = function() { filter=b.dataset.filter; document.querySelectorAll('[data-filter]').forEach(function(other) { other.setAttribute('aria-pressed',String(other===b)); }); render(); }; });
  search.oninput = render;
  AudioCatalog.ready.then(function(data) { items=data; render(); var requested=new URLSearchParams(location.search).get('listen'); if(requested&&items.some(function(i){return i.id===requested;})&&window.parent.SiteShell) window.parent.SiteShell.audio(requested); }).catch(function() { list.textContent='Could not load the library. Please try again.'; });
})();
