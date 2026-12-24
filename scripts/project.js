(function(){
  'use strict';
  var links=Array.from(document.querySelectorAll('[data-project-image]')),viewer=document.getElementById('projectViewer'),index=0,lastLink;
  function show(i){
    if(!links.length)return;index=(i+links.length)%links.length;var source=links[index].querySelector('img'),image=viewer.querySelector('img');
    image.src=source.src;image.alt=source.alt;
    document.getElementById('projectOriginal').href=links[index].href;
    document.getElementById('projectImageCount').textContent=(index+1)+' / '+links.length;
  }
  links.forEach(function(link,i){link.onclick=function(e){
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();lastLink=link;show(i);SiteWindows.open(viewer);
    if(!viewer.classList.contains('window-maximized'))viewer.querySelector('.win-max').click();viewer.focus({preventScroll:true});
  };});
  document.getElementById('projectPreviousImage').onclick=function(){show(index-1);};
  document.getElementById('projectNextImage').onclick=function(){show(index+1);};
  document.addEventListener('keydown',function(e){
    if(!viewer.classList.contains('active')||viewer.classList.contains('window-tucked'))return;
    if(e.key==='ArrowLeft'){e.preventDefault();show(index-1);}if(e.key==='ArrowRight'){e.preventDefault();show(index+1);}if(e.key==='Escape')SiteWindows.close(viewer);
  });
  viewer.addEventListener('windowclosed',function(){if(lastLink)lastLink.focus({preventScroll:true});});
  var tester=document.getElementById('scTester'),display=document.getElementById('scDisplay'),grid=document.getElementById('scCharGrid');
  if(tester&&display){tester.addEventListener('input',function(){display.textContent=tester.value||'ABCDEFGHIJKLMNOPQRSTUVWXYZ';});}
  if(grid)'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(function(ch){var cell=document.createElement('div');cell.className='sc-char-cell';var glyph=document.createElement('span');glyph.className='sc-char-glyph';glyph.textContent=ch;cell.appendChild(glyph);grid.appendChild(cell);});
})();
