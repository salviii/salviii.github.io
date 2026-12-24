/* One player instance survives all internal navigation. Browse without stopping it. */
(function () {
  'use strict';
  var library = [], selected = null, loadedID = null, filter = 'all';
  var playing = false, muted = false, apiReady = false, controller = null, generation = 0, previousVolume = 100, scPromise, spotifyPromise, dockResize, embedResize;
  var subscribers = new Set(),meterSubscribers=new Set(),meterTimer=null,meterLevels=Array(64).fill(0),meterEnergy=.65,meterPhase=0;
  var reduceMeter=matchMedia('(prefers-reduced-motion:reduce)');
  function paintMeter(levels){
    meterLevels=levels;
    document.querySelectorAll('.audio-meter,.audio-ipod-wave').forEach(function(container){var bars=container.querySelectorAll('i'),height=container.classList.contains('audio-ipod-wave')?34:13;bars.forEach(function(bar,index){var value=levels[Math.round(index/Math.max(1,bars.length-1)*(levels.length-1))];bar.style.height=(2+value*height)+'px';});});
    meterSubscribers.forEach(function(fn){fn(levels);});
  }
  function randomMeter(){
    meterEnergy+=(Math.random()*.8+.2-meterEnergy)*.35;meterPhase+=.06+Math.random()*.12;
    var next=Array.from({length:64},function(_,i){
      var envelope=.25+.75*Math.sin(Math.PI*(i+.5)/64);
      var wave=Math.abs(Math.sin(i*.19+meterPhase)*.55+Math.sin(i*.43-meterPhase*1.3)*.28);
      var target=Math.min(1,(wave+Math.random()*.22)*meterEnergy*envelope);
      return meterLevels[i]*.25+target*.75;
    });paintMeter(next);
  }
  function updateMeter(){
    var active=playing&&!muted;
    if(active&&!reduceMeter.matches){if(!meterTimer){randomMeter();meterTimer=setInterval(randomMeter,140);}}
    else{if(meterTimer){clearInterval(meterTimer);meterTimer=null;}paintMeter(active?Array.from({length:64},function(_,i){return [.2,.55,.8,.4][i%4];}):Array(64).fill(0));}
  }
  reduceMeter.addEventListener('change',updateMeter);
  function state(){return {item:selected,playing:playing,muted:muted,ready:apiReady&&!!loadedID};}
  function publish(){updatePhone();updateMeter();subscribers.forEach(function(fn){fn(state());});}
  function togglePlayback(){if(!apiReady||!controller)return;if(playing)controller.pause();else if(selected.provider==='spotify')controller.resume();else controller.play();}
  function step(direction){if(!selected)return;var choices=library.filter(function(i){return i.provider===selected.provider&&i.kind===selected.kind;});var index=choices.findIndex(function(i){return i.id===selected.id;});if(choices.length)load(choices[(index+direction+choices.length)%choices.length].id);}
  var el = document.createElement('section'); el.id = 'siteAudio'; el.className = 'audio-window window-closed'; el.setAttribute('aria-label','Audio player');
  el.innerHTML = '<div class="win-titlebar"><span class="win-title">salvi.world/audio</span><div class="win-dots"><button class="win-dot win-min">−</button><button class="win-dot win-max">□</button><button class="win-dot win-close">×</button></div></div><div class="audio-browse"><div class="audio-browser-heading"><strong>liquiid listening room</strong><a href="/audio/" id="openAudioLibrary">full library *</a></div><div class="audio-filters"><button data-kind="all" aria-pressed="true">all</button><button data-kind="playlist" aria-pressed="false">playlists</button><button data-kind="original" aria-pressed="false">original sounds</button><button data-kind="show" aria-pressed="false">radio / shows</button></div><input id="audioSearch" type="search" aria-label="Search audio" placeholder="find something to listen to…"><div id="audioGallery" class="audio-gallery"></div></div><div class="audio-detail" hidden><div class="audio-detail-toolbar"><button id="audioBack">‹ covers</button><a id="audioProviderLink" target="_blank" rel="noopener">open source *</a></div><h2 id="audioNowTitle"></h2><div class="audio-embed" id="audioEmbed"></div><div id="audioQueue" class="audio-queue" aria-label="Original sounds queue"></div></div><p class="audio-status" id="audioStatus" role="status">Loading library…</p>';
  document.body.appendChild(el); SiteWindows.register(el);
  var phone=document.createElement('section');phone.className='audio-ipod';phone.hidden=true;phone.setAttribute('aria-label','Now playing');
  phone.innerHTML='<div class="audio-now-cover" aria-hidden="true"></div><div class="audio-ipod-title"></div><div class="audio-ipod-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="audio-ipod-wheel"><button type="button" class="ipod-menu" aria-label="Browse audio covers">menu</button><button type="button" class="ipod-prev" aria-label="Previous source"><svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M3 3h2v10H3zm10 0L5 8l8 5Z"/></svg></button><button type="button" class="ipod-play" aria-label="Play audio"></button><button type="button" class="ipod-next" aria-label="Next source"><svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M11 3h2v10h-2zM3 3v10l8-5Z"/></svg></button><a class="ipod-source" target="_blank" rel="noopener" aria-label="Open original audio source">source *</a></div>';
  phone.querySelector('.audio-ipod-wave').innerHTML=Array.from({length:48},function(){return '<i></i>';}).join('');
  el.querySelector('.win-titlebar').after(phone);
  phone.querySelector('.ipod-menu').onclick=function(){showDetail(false);};
  phone.querySelector('.ipod-prev').onclick=function(){step(-1);};phone.querySelector('.ipod-next').onclick=function(){step(1);};
  phone.querySelector('.ipod-play').onclick=togglePlayback;
  function playIcon(){return playing?'<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><rect x="4" y="3" width="3" height="10" rx=".5"/><rect x="9" y="3" width="3" height="10" rx=".5"/></svg>':'<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M4 2.5v11L13 8Z"/></svg>';}
  function updatePhone(){
    if(!phone)return;phone.hidden=!selected||!loadedID||detail.hidden;
    phone.dataset.playing=String(playing&&!muted);
    if(selected){var disc=phone.querySelector('.audio-now-cover');if(disc.dataset.id!==selected.id){disc.dataset.id=selected.id;disc.replaceChildren(AudioCatalog.cover(selected));}phone.querySelector('.audio-ipod-title').textContent=selected.title;phone.querySelector('.ipod-source').href=selected.url;var kind=selected.kind==='playlist'?'playlist':'sound';phone.querySelector('.ipod-prev').setAttribute('aria-label','Previous '+kind);phone.querySelector('.ipod-next').setAttribute('aria-label','Next '+kind);}
    var play=phone.querySelector('.ipod-play');play.innerHTML=playIcon();play.disabled=!apiReady;play.setAttribute('aria-label',playing?'Pause audio':'Play audio');
  }
  var browse = el.querySelector('.audio-browse'), detail = el.querySelector('.audio-detail'), status = el.querySelector('#audioStatus'), search = el.querySelector('#audioSearch');
  function showDetail(show) { browse.hidden = show; detail.hidden = !show; updatePhone(); }
  function render() {
    var gallery = el.querySelector('#audioGallery'); gallery.replaceChildren();
    var matching = library.filter(function(item) { return (filter === 'all' || item.kind === filter) && item.title.toLowerCase().includes(search.value.trim().toLowerCase()); });
    matching.forEach(function(item) {
      var card = document.createElement('button'); card.type = 'button'; card.className = 'audio-card'; card.setAttribute('aria-label','Listen to '+item.title);
      card.appendChild(AudioCatalog.cover(item)); var title = document.createElement('span'); title.className = 'audio-card-title'; title.textContent = item.title; card.appendChild(title);
      var sub = document.createElement('small'); sub.textContent = item.kind === 'playlist' ? 'playlist · Spotify' : 'original · SoundCloud'; card.appendChild(sub);
      card.onclick = function() { load(item.id); }; gallery.appendChild(card);
    });
    if (!matching.length) { var p = document.createElement('p'); p.textContent = filter === 'show' ? 'First radio transmission coming when it’s ready.' : 'No sounds match your search.'; gallery.appendChild(p); }
  }
  function queue() {
    var q = el.querySelector('#audioQueue'); q.replaceChildren(); q.hidden = selected.kind !== 'original';
    if (q.hidden) return;
    library.filter(function(item) { return item.kind === 'original'; }).forEach(function(item, index) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'audio-queue-item'; b.textContent = String(index+1).padStart(2,'0')+'  '+item.title; b.setAttribute('aria-current',String(item.id===selected.id)); b.onclick = function() { load(item.id); }; q.appendChild(b);
    });
  }
  function loadScript(src) {
    return new Promise(function(resolve,reject) { var script=document.createElement('script');script.src=src;script.onload=resolve;script.onerror=reject;document.head.appendChild(script); });
  }
  function scAPI() {
    if(window.SC&&SC.Widget) return Promise.resolve(SC);
    if(!scPromise) scPromise=loadScript('https://w.soundcloud.com/player/api.js').then(function(){return SC;});
    return scPromise;
  }
  function spotifyAPI() {
    if(!spotifyPromise) spotifyPromise=new Promise(function(resolve,reject){window.onSpotifyIframeApiReady=resolve;loadScript('https://open.spotify.com/embed/iframe-api/v1').catch(reject);});
    return spotifyPromise;
  }
  function stopDockObserver(){if(dockResize){dockResize.disconnect();dockResize=null;}}
  function sizeDockTitle(label){
    if(!label.isConnected)return;
    var copy=label.querySelector('.audio-dock-copy');if(!copy)return;
    var distance=copy.getBoundingClientRect().width+24;
    label.dataset.marquee=String(copy.getBoundingClientRect().width>label.clientWidth+1);
    label.style.setProperty('--marquee-distance',distance+'px');
    label.style.setProperty('--marquee-duration',Math.max(8,distance/24)+'s');
  }
  function updateDock() {
    publish();
    var button=el._dockButton, holder=el._dockItem;if(!button||!holder)return;
    if(!button.querySelector('.audio-meter')) {
      stopDockObserver();
      button.replaceChildren();var meter=document.createElement('span');meter.className='audio-meter';meter.setAttribute('aria-hidden','true');meter.innerHTML=Array.from({length:16},function(){return '<i></i>';}).join('');var label=document.createElement('span');label.className='audio-dock-title';var disc=document.createElement('span');disc.className='audio-dock-cover';disc.setAttribute('aria-hidden','true');button.append(disc,meter,label);
    }
    var titleLabel=button.querySelector('.audio-dock-title'),title=selected?selected.title:'audio library';
    if(titleLabel.dataset.title!==title){
      titleLabel.dataset.title=title;titleLabel.replaceChildren();
      var track=document.createElement('span');track.className='audio-dock-track';
      var first=document.createElement('span');first.className='audio-dock-copy';first.textContent=title;
      var second=first.cloneNode(true);second.setAttribute('aria-hidden','true');track.append(first,second);titleLabel.appendChild(track);
      button.title='Restore '+title;
      requestAnimationFrame(function(){sizeDockTitle(titleLabel);});
      if(!dockResize&&window.ResizeObserver){dockResize=new ResizeObserver(function(){sizeDockTitle(titleLabel);});dockResize.observe(titleLabel);}
    }
    var disc=button.querySelector('.audio-dock-cover');if(disc&&disc.dataset.id!==(selected?selected.id:'')){disc.replaceChildren();disc.dataset.id=selected?selected.id:'';if(selected)disc.appendChild(AudioCatalog.cover(selected));}
    button.dataset.playing=String(playing&&!muted);button.setAttribute('aria-label','Restore audio player: '+title+(playing?' · playing':''));
    var control=holder.querySelector('.audio-quick-control:not(.audio-mute-control)');
    if(!control) {control=document.createElement('button');control.type='button';control.className='audio-quick-control';holder.appendChild(control);control.onclick=quickControl;}
    control.disabled=!apiReady||!loadedID;
    control.title=control.disabled?'Choose a sound in the player':(playing?'Pause audio':'Play audio');control.setAttribute('aria-label',playing?'Pause audio':'Play audio');
    control.onclick=togglePlayback;
    control.innerHTML=playIcon();
    var mute=holder.querySelector('.audio-mute-control');
    if(!mute){mute=document.createElement('button');mute.type='button';mute.className='audio-quick-control audio-mute-control';mute.onclick=quickControl;holder.appendChild(mute);}
    mute.hidden=!selected||selected.provider!=='soundcloud';mute.disabled=!apiReady;
    mute.setAttribute('aria-label',muted?'Unmute audio':'Mute audio');mute.title=muted?'Unmute audio':'Mute audio';mute.setAttribute('aria-pressed',String(muted));
    mute.innerHTML='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2Z"/>'+(muted?'<path d="m11 6 4 4m0-4-4 4"/>':'<path d="M11 5c3 2 3 4 0 6"/>')+'</svg>';
  }

  function quickControl() {
    if(!apiReady||!controller)return;
    if(selected.provider==='soundcloud') {
      if(muted) {controller.setVolume(previousVolume||100);muted=false;updateDock();}
      else {var currentController=controller, token=generation;currentController.getVolume(function(volume){if(token!==generation||currentController!==controller)return;previousVolume=volume;currentController.setVolume(0);muted=true;updateDock();});}
    } else {if(playing)controller.pause();else controller.resume();}
  }
  function stopController() {
    if(embedResize){embedResize.disconnect();embedResize=null;}
    if(controller&&selected&&selected.provider==='spotify') {try{controller.destroy();}catch(_) {}}
    controller=null;apiReady=false;playing=false;muted=false;updateDock();
  }
  function load(id) {
    var item=library.find(function(item){return item.id===id;});if(!item)return;
    showDetail(true);el.querySelector('#audioNowTitle').textContent=item.title;el.querySelector('#audioProviderLink').href=item.url;
    if(loadedID===item.id&&el.querySelector('iframe')) {selected=item;queue();return;}
    stopController();selected=item;loadedID=item.id;queue();var token=++generation;
    try{localStorage.setItem('salvi-audio-selection',item.id);}catch(_){}
    var embed=el.querySelector('#audioEmbed'), instance=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    function mark(frame) {frame.id='audioProvider';frame.title=item.title+' — '+item.provider;frame.dataset.instance=instance;frame.className=item.provider;frame.width=String(Math.round(embed.clientWidth));frame.height=String(Math.round(embed.clientHeight));frame.allow='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';}
    status.textContent='Press play · tuck to keep listening across pages';
    if(item.provider==='spotify') {
      var mount=document.createElement('div');embed.replaceChildren(mount);
      spotifyAPI().then(function(api){
        if(token!==generation)return;
        api.createController(mount,{url:item.url+'?theme=0',width:Math.round(embed.clientWidth),height:Math.round(embed.clientHeight)},function(c){
          if(token!==generation){c.destroy();return;}controller=c;var frame=embed.querySelector('iframe');if(frame){mark(frame);if(window.ResizeObserver){embedResize=new ResizeObserver(function(){if(token!==generation||!embed.clientWidth||!embed.clientHeight)return;frame.width=String(Math.round(embed.clientWidth));frame.height=String(Math.round(embed.clientHeight));});embedResize.observe(embed);}}
          c.addListener('ready',function(){if(token!==generation)return;apiReady=true;updateDock();});
          c.addListener('playback_update',function(e){if(token!==generation)return;playing=!e.data.isPaused&&!e.data.isBuffering;updateDock();});
        });
      }).catch(function(){if(token!==generation)return;var frame=document.createElement('iframe');mark(frame);frame.src='https://open.spotify.com/embed/playlist/'+item.url.split('/').pop()+'?theme=0';embed.replaceChildren(frame);status.textContent='Use the Spotify player controls; quick controls are unavailable.';});
    } else {
      var frame=document.createElement('iframe');mark(frame);frame.src='https://w.soundcloud.com/player/?url='+encodeURIComponent(item.url)+'&color=%23262626&auto_play=false&visual=false';embed.replaceChildren(frame);
      scAPI().then(function(sc){if(token!==generation)return;controller=sc.Widget(frame);
        controller.bind(sc.Widget.Events.READY,function(){if(token!==generation)return;apiReady=true;updateDock();});
        controller.bind(sc.Widget.Events.PLAY,function(){if(token!==generation)return;playing=true;updateDock();});
        [sc.Widget.Events.PAUSE,sc.Widget.Events.FINISH].forEach(function(event){controller.bind(event,function(){if(token!==generation)return;playing=false;updateDock();});});
        controller.bind(sc.Widget.Events.ERROR,function(){if(token!==generation)return;playing=false;apiReady=false;status.textContent='This sound is unavailable in the embed. Try the source link.';updateDock();});
      }).catch(function(){status.textContent='Use the SoundCloud player controls; quick mute is unavailable.';});
    }
    updateDock();
  }
  var ready = AudioCatalog.ready.then(function(items) { library = items; render(); status.textContent = library.filter(function(i){return i.kind==='playlist';}).length+' playlists · '+library.filter(function(i){return i.kind==='original';}).length+' original sounds'; return library; }).catch(function() { status.textContent = 'Library unavailable. Try reloading this page.'; return []; });
  el.querySelectorAll('[data-kind]').forEach(function(b) { b.type = 'button'; b.onclick = function() { filter = b.dataset.kind; el.querySelectorAll('[data-kind]').forEach(function(other) { other.setAttribute('aria-pressed',String(other===b)); }); render(); }; });
  search.oninput = render;
  el.querySelector('#audioBack').onclick = function() { showDetail(false); status.textContent = playing ? 'Your audio keeps playing while you browse.' : 'Choose a cover to listen.'; };
  el.querySelector('#openAudioLibrary').onclick = function(e) { if (window.SiteShell) { e.preventDefault(); SiteShell.navigate('/audio/'); SiteWindows.tuck(el); } };
  el.addEventListener('windowtucked',updateDock);
  el.addEventListener('windowopened',stopDockObserver);
  el.addEventListener('windowclosed',stopDockObserver);
  el.addEventListener('windowclosed',function() { ++generation;stopController();loadedID=null;status.textContent='Stopped'; });
  window.SiteAudio = {ready:ready, open:function(id) { SiteWindows.open(el); ready.then(function() { if (id) load(id); else if (selected && !loadedID) showDetail(false); }); }, current:function() { return selected && selected.id; }, state:state, subscribe:function(fn){subscribers.add(fn);fn(state());return function(){subscribers.delete(fn);};}, meter:function(fn){meterSubscribers.add(fn);fn(meterLevels);return function(){meterSubscribers.delete(fn);};}, toggle:togglePlayback, previous:function(){step(-1);}, next:function(){step(1);}, mute:quickControl};
})();
