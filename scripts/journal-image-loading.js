/* Tiny pixel previews first; full photos load only near the viewport. */
(function(){
  'use strict';
  var selector='#journalPhotoGrid img,#journalFeed .feed-images img,#journalFeed .feed-slide img';
  var blank='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  function key(src){try{return decodeURI(new URL(src,location.href).pathname);}catch(_){return src;}}
  var previews=fetch('/data/journal-image-previews.json?v=20261224-18').then(function(r){if(!r.ok)throw new Error();return r.json();}).then(function(data){var map={};Object.keys(data).forEach(function(src){map[key(src)]=data[src];});return map;}).catch(function(){return {};});
  var observer=window.IntersectionObserver?new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting){observer.unobserve(entry.target);load(entry.target);}});},{rootMargin:'450px 0px',threshold:.01}):null;
  function load(image){
    if(image.dataset.imageState==='ready'||image.dataset.imageState==='fetching')return;
    image.dataset.imageState='fetching';var source=image.dataset.fullSrc,loader=new Image();loader.decoding='async';
    loader.onload=function(){
      var decoded=loader.decode?loader.decode().catch(function(){}):Promise.resolve();
      decoded.then(function(){if(!image.isConnected)return;image.src=source;image.dataset.imageState='ready';image.classList.remove('journal-image-pixelated');image.classList.add('journal-image-ready');});
    };
    loader.onerror=function(){image.dataset.imageState='error';image.title='Full image could not load. Open the photo to try again.';};
    loader.src=source;
  }
  function prepare(image){
    if(image.dataset.progressiveReady)return;
    var source=image.dataset.fullSrc||image.getAttribute('src');if(!source||source.startsWith('data:'))return;
    image.dataset.progressiveReady='true';image.dataset.fullSrc=source;image.loading='lazy';image.decoding='async';
    if(image.complete&&image.naturalWidth>1&&!image.getAttribute('src').startsWith('data:')){image.dataset.imageState='ready';return;}
    image.src=blank;image.classList.add('journal-image-pixelated');image.dataset.imageState='preview';
    previews.then(function(map){
      if(!image.isConnected)return;
      var preview=map[key(source)];if(preview){image.src=preview.preview;image.width=preview.width;image.height=preview.height;image.style.aspectRatio=preview.width+' / '+preview.height;}
      if(observer)observer.observe(image);else load(image);
    });
  }
  function scan(root){if(root.nodeType!==1)return;if(root.matches(selector))prepare(root);root.querySelectorAll(selector).forEach(prepare);}
  scan(document.body);new MutationObserver(function(records){records.forEach(function(record){record.addedNodes.forEach(scan);});}).observe(document.body,{childList:true,subtree:true});
})();
