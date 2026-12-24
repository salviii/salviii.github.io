/* Artwork choices stay separate from the photographic journal. */
(function(){
  'use strict';
  var panel,items=[],index=0,promise;
  function ready(){return promise||(promise=fetch('/data/art-exhibition.json').then(function(r){if(!r.ok)throw new Error();return r.json();}).then(function(data){items=data.items;return items;}));}
  function show(n){
    index=(n+items.length)%items.length;var item=items[index];
    var image=panel.querySelector('.art-choice-image');image.src=item.image;image.alt=item.title;
    panel.querySelector('.art-choice-caption').textContent=item.caption||item.title;
    panel.querySelector('.art-choice-original').href=item.original;
    panel.querySelectorAll('[data-art-index]').forEach(function(b){b.setAttribute('aria-pressed',String(Number(b.dataset.artIndex)===index));});
  }
  function open(){
    if(!panel){
      panel=document.createElement('section');panel.className='art-library-window utility-window';panel.setAttribute('aria-label','Artwork library');
      panel.innerHTML='<div class="win-titlebar"><span class="win-title">salvi.world/artworks</span><div class="win-dots"><button class="win-dot win-min">−</button><button class="win-dot win-max">□</button><button class="win-dot win-close">×</button></div></div><div class="art-choice-body"><img class="art-choice-image" alt=""><div class="art-choice-controls"><button type="button" data-direction="-1" aria-label="Previous artwork">←</button><span class="art-choice-caption"></span><button type="button" data-direction="1" aria-label="Next artwork">→</button><a class="art-choice-original" target="_blank" rel="noopener">original *</a></div><div class="art-choices"></div></div>';
      document.body.appendChild(panel);SiteWindows.register(panel);
      panel.querySelectorAll('[data-direction]').forEach(function(b){b.onclick=function(){if(items.length)show(index+Number(b.dataset.direction));};});
    }
    SiteWindows.open(panel);
    ready().then(function(){
      var grid=panel.querySelector('.art-choices');if(!grid.children.length)items.forEach(function(item,n){var b=document.createElement('button');b.type='button';b.dataset.artIndex=n;b.setAttribute('aria-label',item.title);var image=document.createElement('img');image.src=item.image;image.alt='';image.loading='lazy';b.appendChild(image);b.onclick=function(){show(n);};grid.appendChild(b);});show(index);
    }).catch(function(){panel.querySelector('.art-choice-caption').textContent='Could not load artworks. Please try again.';});
  }
  document.addEventListener('click',function(e){if(e.target.closest('.img-widget .img-widget-body')){e.preventDefault();e.stopImmediatePropagation();open();}},true);
  window.SiteArtLibrary={open:open};
})();
