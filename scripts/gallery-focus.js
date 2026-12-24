/* Keep a hovered gallery image in color while its surroundings softly desaturate. */
(function(){
  'use strict';
  var selectors='#journalPhotoGrid img,.feed-slide img,.feed-images img,.art-masonry img,.art-choices img,.art-choice-image,.gallery-grid img,.mosaic-img img,.project-cover img,.project-image-link img,.audio-gallery img,.library-items .audio-cover img,.library-now-cover img,.audio-now-cover img,.lightbox-body img,.project-viewer-stage img';
  var active=null,targets=new Set(),states=new WeakMap(),reduce=matchMedia('(prefers-reduced-motion:reduce)');
  function manager(){try{if(window.parent!==window&&window.parent.SiteGalleryFocus)return window.parent.SiteGalleryFocus;}catch(_){}return api;}
  function visible(el){if(!el||el.hidden||!el.getBoundingClientRect)return false;var r=el.getBoundingClientRect(),win=el.ownerDocument.defaultView;return !!win&&r.width>0&&r.height>0&&r.bottom>0&&r.right>0&&r.top<win.innerHeight&&r.left<win.innerWidth;}
  function collect(image){
    var next=new Set(),doc=image.ownerDocument;
    function siblings(node,stop){for(var current=node;current&&current!==stop;current=current.parentElement){if(!current.parentElement)break;Array.from(current.parentElement.children).forEach(function(sibling){if(sibling!==current&&visible(sibling)&&!sibling.matches('script,style,link,svg'))next.add(sibling);});}}
    siblings(image,doc.body);
    if(doc!==document){Array.from(document.querySelectorAll('iframe')).some(function(frame){try{if(frame.contentDocument===doc){siblings(frame,document.body);return true;}}catch(_){}return false;});}
    return next;
  }
  function dim(el){
    var state=states.get(el);
    if(!state){var computed=el.ownerDocument.defaultView.getComputedStyle(el);state={filter:el.style.getPropertyValue('filter'),filterPriority:el.style.getPropertyPriority('filter'),transition:el.style.getPropertyValue('transition'),transitionPriority:el.style.getPropertyPriority('transition'),baseFilter:computed.filter==='none'?'':computed.filter,baseTransition:computed.transition,timer:null};states.set(el,state);}
    clearTimeout(state.timer);el.classList.add('gallery-focus-muted');el.style.setProperty('transition',state.baseTransition+', filter '+(reduce.matches?0:14)+'s ease','important');el.style.setProperty('filter',state.baseFilter+' saturate(.13)','important');
  }
  function restore(el){var state=states.get(el);if(!state)return;clearTimeout(state.timer);el.classList.remove('gallery-focus-muted');el.style.setProperty('transition',state.baseTransition+', filter '+(reduce.matches?0:.5)+'s ease','important');el.style.setProperty('filter',state.baseFilter||'none','important');state.timer=setTimeout(function(){if(targets.has(el))return;if(state.filter)el.style.setProperty('filter',state.filter,state.filterPriority);else el.style.removeProperty('filter');if(state.transition)el.style.setProperty('transition',state.transition,state.transitionPriority);else el.style.removeProperty('transition');states.delete(el);},reduce.matches?0:550);}
  function focus(image){if(active===image)return;var next=collect(image),previous=targets;active=image;targets=next;previous.forEach(function(el){if(!next.has(el))restore(el);});next.forEach(function(el){if(!previous.has(el))dim(el);});}
  function clear(image){if(image&&active!==image)return;active=null;var previous=targets;targets=new Set();previous.forEach(restore);}
  var api={focus:focus,clear:clear,releaseDocument:function(doc){if(active&&active.ownerDocument===doc)clear();}};window.SiteGalleryFocus=api;
  document.addEventListener('pointerover',function(e){if(e.pointerType==='touch'||!matchMedia('(hover:hover)').matches)return;var image=e.target.closest&&e.target.closest(selectors);if(image)manager().focus(image);});
  document.addEventListener('pointerout',function(e){var image=e.target.closest&&e.target.closest(selectors);if(image&&(!e.relatedTarget||!image.contains(e.relatedTarget)))manager().clear(image);});
  window.addEventListener('pagehide',function(){manager().releaseDocument(document);});
  window.addEventListener('blur',function(){manager().releaseDocument(document);});
})();
