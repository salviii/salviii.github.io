/* Shared mini TV player, used by both the homepage and summoned windows. */
(function(){
 'use strict';
 if(window.SiteTV)return;
 var data=fetch('/data/video-library.json').then(function(r){if(!r.ok)throw new Error('Video library unavailable');return r.json();}),api,serial=0;
 function youtube(){
  if(window.YT&&YT.Player)return Promise.resolve(YT);
  if(!api)api=new Promise(function(resolve,reject){var previous=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=function(){if(previous)previous();resolve(YT);};var script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.onerror=reject;document.head.appendChild(script);});
  return api;
 }
 function upgrade(el){
  if(!el||el.dataset.tvReady&&el.querySelector('.tv-body'))return;
  el.dataset.tvReady='true';el.classList.add('tv-window');
  var bar=el.querySelector(':scope > .win-titlebar');Array.from(el.children).forEach(function(c){if(c!==bar)c.remove();});
  var body=document.createElement('div');body.className='tv-body';
  body.innerHTML='<div class="tv-stage"></div><div class="tv-controls"><button type="button" class="tv-previous" aria-label="Previous video">←</button><button type="button" class="tv-play" aria-label="Play video" disabled>play</button><button type="button" class="tv-next" aria-label="Next video">→</button><button type="button" class="tv-mute" aria-label="Mute video" aria-pressed="false" disabled>sound</button><span class="tv-current" aria-live="polite"></span><a class="tv-source" target="_blank" rel="noopener">YouTube *</a></div><div class="tv-library"><div class="tv-library-heading"><span>video library</span><span class="tv-count" role="status"></span></div><div class="tv-filters"><button type="button" data-tv-filter="all" aria-pressed="true">all videos</button><button type="button" data-tv-filter="channel" aria-pressed="false">my channel</button><button type="button" data-tv-filter="work" aria-pressed="false">selected work</button></div><input type="search" class="tv-search" aria-label="Search videos" placeholder="find a video…"><div class="tv-list"></div></div>';
  el.appendChild(body);
  var items=[],filter='all',current='ts0YmAyfRQ8',player=null,token=0,closed=false,playing=false,ready=false,muted=false;
  var stage=body.querySelector('.tv-stage'),search=body.querySelector('.tv-search'),playButton=body.querySelector('.tv-play'),muteButton=body.querySelector('.tv-mute');
  function controls(){playButton.disabled=muteButton.disabled=!ready;playButton.textContent=playing?'pause':'play';playButton.setAttribute('aria-label',playing?'Pause video':'Play video');muteButton.textContent=muted?'muted':'sound';muteButton.setAttribute('aria-label',muted?'Unmute video':'Mute video');muteButton.setAttribute('aria-pressed',String(muted));}
  function visible(){return items.filter(function(item){return(filter==='all'||item.group===filter)&&item.title.toLowerCase().includes(search.value.trim().toLowerCase());});}
  function render(){
   var list=body.querySelector('.tv-list'),shown=visible();list.replaceChildren();body.querySelector('.tv-count').textContent=shown.length+' / '+items.length;
   shown.forEach(function(item){var button=document.createElement('button');button.type='button';button.className='tv-choice';button.setAttribute('aria-pressed',String(item.id===current));var img=document.createElement('img');img.src=item.thumbnail;img.alt='';img.loading='lazy';var text=document.createElement('span');text.textContent=item.title;var small=document.createElement('small');small.textContent=item.group==='channel'?'my channel':item.role||'selected work';text.appendChild(small);button.append(img,text);button.onclick=function(){load(item.id,true);};list.appendChild(button);});
   if(!shown.length)list.textContent='No videos match your search.';
  }
  function load(id,autoplay){
   var item=items.find(function(item){return item.id===id;});if(!item)return;
   closed=false;current=id;ready=playing=false;controls();var ownToken=++token;
   if(player){try{player.destroy();}catch(_){}player=null;}
   var frame=document.createElement('iframe');frame.id='siteTV-'+(++serial);frame.title=item.title;frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';
   frame.src='https://www.youtube-nocookie.com/embed/'+id+'?enablejsapi=1&origin='+encodeURIComponent(location.origin)+'&playsinline=1&rel=0&autoplay='+(autoplay?'1':'0');stage.replaceChildren(frame);body.querySelector('.tv-current').textContent=item.title;body.querySelector('.tv-source').href=item.url;render();
   youtube().then(function(yt){
    if(ownToken!==token||closed)return;
    player=new yt.Player(frame,{events:{onReady:function(e){if(ownToken!==token)return;ready=true;muted=e.target.isMuted();controls();},onStateChange:function(e){if(ownToken!==token)return;playing=e.data===yt.PlayerState.PLAYING;controls();if(e.data===yt.PlayerState.ENDED)step(1);},onError:function(){if(ownToken!==token)return;ready=false;controls();body.querySelector('.tv-current').textContent=item.title+' · open on YouTube if unavailable';}}});
   }).catch(function(){if(ownToken===token)body.querySelector('.tv-current').textContent=item.title+' · use the video controls or YouTube link';});
  }
  function step(direction){var queue=visible();if(!queue.length)return;var position=queue.findIndex(function(item){return item.id===current;});load(queue[(Math.max(0,position)+direction+queue.length)%queue.length].id,true);}
  playButton.onclick=function(){if(!ready||!player)return;if(playing)player.pauseVideo();else player.playVideo();};
  muteButton.onclick=function(){if(!ready||!player)return;if(player.isMuted())player.unMute();else player.mute();muted=player.isMuted();controls();};
  body.querySelector('.tv-previous').onclick=function(){step(-1);};body.querySelector('.tv-next').onclick=function(){step(1);};
  body.querySelectorAll('[data-tv-filter]').forEach(function(button){button.onclick=function(){filter=button.dataset.tvFilter;body.querySelectorAll('[data-tv-filter]').forEach(function(other){other.setAttribute('aria-pressed',String(other===button));});render();};});search.oninput=render;
  el.addEventListener('windowclosed',function(){closed=true;++token;ready=playing=false;controls();if(player){try{player.destroy();}catch(_){}player=null;}stage.replaceChildren();});
  el.addEventListener('windowopened',function(){if(closed&&items.length)load(current,false);});
  data.then(function(library){items=library.items;load(current,false);}).catch(function(){stage.textContent='Could not load the video library.';});
 }
 function scan(root){if(root.nodeType!==1)return;if(root.matches('#tvWidget,[data-utility="tv"],[data-lab-kind="tv"]'))upgrade(root);root.querySelectorAll('#tvWidget,[data-utility="tv"],[data-lab-kind="tv"]').forEach(upgrade);}
 window.SiteTV={upgrade:upgrade};scan(document.body);
 new MutationObserver(function(records){records.forEach(function(r){r.addedNodes.forEach(scan);});}).observe(document.body,{childList:true,subtree:true});
})();
