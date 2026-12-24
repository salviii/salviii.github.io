(function(){
  'use strict';
  var links=Array.from(document.querySelectorAll('[data-art-index]'));
  var viewer=document.getElementById('artViewer'),current=0,lastLink;
  var items=links.map(function(link){var figure=link.closest('figure');return {image:link.href,title:figure.querySelector('h2').textContent,caption:figure.querySelector('figcaption p').textContent,original:figure.querySelector('.art-original').href};});
  function display(index){
    current=(index+items.length)%items.length;var item=items[current],image=viewer.querySelector('.art-viewer-stage img');
    image.src=item.image;image.alt=item.title+' — artwork by Salva';
    document.getElementById('artViewerTitle').textContent=item.title;
    document.getElementById('artViewerCaption').textContent=item.caption;
    document.getElementById('artViewerOriginal').href=item.original;
    document.getElementById('artViewerCount').textContent=String(current+1).padStart(2,'0')+' / '+items.length;
  }
  links.forEach(function(link,index){link.addEventListener('click',function(e){
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();lastLink=link;display(index);SiteWindows.open(viewer);
    if(!viewer.classList.contains('window-maximized'))viewer.querySelector('.win-max').click();
    viewer.focus({preventScroll:true});
  });});
  document.getElementById('artPrevious').onclick=function(){display(current-1);};
  document.getElementById('artNext').onclick=function(){display(current+1);};
  document.addEventListener('keydown',function(e){
    if(!viewer.classList.contains('active')||viewer.classList.contains('window-tucked'))return;
    if(e.key==='ArrowLeft'){e.preventDefault();display(current-1);}
    if(e.key==='ArrowRight'){e.preventDefault();display(current+1);}
    if(e.key==='Escape')SiteWindows.close(viewer);
  });
  viewer.addEventListener('windowclosed',function(){if(lastLink)lastLink.focus({preventScroll:true});});
})();
