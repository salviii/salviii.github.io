/* Three lightweight, session-only effects; grain stays above every surface. */
(function(){
 'use strict';
 if(window.parent!==window||!window.SiteWindows)return;
 var state={enabled:false,mode:'pixel',amount:35},modes=['pixel','blur','halftone'];
 var pending=0,frame=0,lastFilter='',lastPixelStep=0,lastDotSize=0,pixelCells={},dotCells={};
 try{localStorage.removeItem('salvi-visual-effects');}catch(_){}
 var ns='http://www.w3.org/2000/svg',defs=document.createElementNS(ns,'svg');defs.id='siteFxDefs';defs.setAttribute('aria-hidden','true');
 defs.innerHTML='<defs><filter id="sitePixelFilter" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage id="sitePixelCell" x="0" y="0" width="3" height="3" result="cell"/><feTile in="cell" result="grid"/><feComposite in="SourceGraphic" in2="grid" operator="in"/><feMorphology id="sitePixelSpread" operator="dilate" radius="1"/></filter><filter id="siteHalftoneFilter" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="saturate" values="0" result="tone"/><feImage id="siteHalftoneCell" x="0" y="0" width="8" height="8" result="dot"/><feTile in="dot" result="screen"/><feComposite in="tone" in2="screen" operator="arithmetic" k1="0" k2="1" k3="-1" k4=".5"/><feComponentTransfer><feFuncR type="discrete" tableValues="0 1"/><feFuncG type="discrete" tableValues="0 1"/><feFuncB type="discrete" tableValues="0 1"/></feComponentTransfer><feColorMatrix type="matrix" values=".851 0 0 0 .149 0 .843 0 0 .149 0 0 .816 0 .149 0 0 0 1 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>';
 document.body.appendChild(defs);
 var pixelImage=defs.querySelector('#sitePixelCell'),pixelSpread=defs.querySelector('#sitePixelSpread'),dotImage=defs.querySelector('#siteHalftoneCell');
 var panel=document.createElement('section');panel.id='siteEffects';panel.className='effects-window window-closed';panel.setAttribute('aria-label','Visual effects');
 panel.innerHTML='<div class="win-titlebar"><span class="win-title">salvi.world / effects</span><div class="win-dots"><button class="win-dot win-min">−</button><button class="win-dot win-max">□</button><button class="win-dot win-close">×</button></div></div><div class="effects-body"><label class="effects-toggle"><span>visual effects</span><input id="siteFxEnabled" type="checkbox" role="switch" aria-label="Enable visual effects"></label><div class="effects-modes" role="group" aria-label="Effect mode">'+modes.map(function(m){return '<button type="button" data-mode="'+m+'" aria-pressed="false">'+m+'</button>';}).join('')+'</div><label class="effects-strength" for="siteFxAmount"><span>intensity <output id="siteFxValue">35%</output></span><input id="siteFxAmount" type="range" min="0" max="100" step="1" value="35"></label><button type="button" class="effects-reset">reset</button></div>';
 document.body.appendChild(panel);SiteWindows.register(panel);
 var toggle=panel.querySelector('input[type=checkbox]'),slider=panel.querySelector('input[type=range]'),output=panel.querySelector('output'),buttons=panel.querySelectorAll('[data-mode]');
 function controls(){
  toggle.checked=state.enabled;slider.value=state.amount;output.value=state.amount+'%';
  buttons.forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode));});
 }
 function render(){
  frame=0;var n=state.amount/100,filter='none';
  if(state.enabled&&n>0){
   if(state.mode==='pixel'){
    // Fewer sampling sizes and a smaller radius avoid costly morphology passes.
    var step=Math.max(1,Math.round(n*(innerWidth<=600?4:7)));
    if(step!==lastPixelStep){
     var size=1+2*step;
     if(!pixelCells[step])pixelCells[step]='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'"><rect x="'+step+'" y="'+step+'" width="1" height="1" fill="white"/></svg>');
     pixelImage.setAttribute('width',size);pixelImage.setAttribute('height',size);pixelImage.setAttribute('href',pixelCells[step]);pixelSpread.setAttribute('radius',step);lastPixelStep=step;
    }
    filter='url("#sitePixelFilter")';
   }else if(state.mode==='blur')filter='blur('+(n*4.5).toFixed(2)+'px)';
   else {
    var dotSize=4+2*Math.round(n*4);
    if(dotSize!==lastDotSize){
     if(!dotCells[dotSize])dotCells[dotSize]='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+dotSize+'" height="'+dotSize+'"><defs><radialGradient id="dot"><stop stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#dot)"/></svg>');
     dotImage.setAttribute('width',dotSize);dotImage.setAttribute('height',dotSize);dotImage.setAttribute('href',dotCells[dotSize]);lastDotSize=dotSize;
    }
    filter='url("#siteHalftoneFilter")';
   }
  }
  if(filter!==lastFilter){
   if(lastFilter==='none'&&filter!=='none'&&window.SiteGalleryFocus)SiteGalleryFocus.clear();
   document.documentElement.style.setProperty('--site-visual-filter',filter);document.body.classList.toggle('site-effects-enabled',filter!=='none');lastFilter=filter;
  }
 }
 function schedule(immediate){
  clearTimeout(pending);cancelAnimationFrame(frame);
  if(immediate){render();return;}
  // Keep the range control responsive; sampling updates settle after drag.
  if(state.mode!=='blur')pending=setTimeout(function(){frame=requestAnimationFrame(render);},100);
  else frame=requestAnimationFrame(render);
 }
 toggle.onchange=function(){state.enabled=toggle.checked;controls();schedule(true);};
 slider.oninput=function(){state.amount=Number(slider.value);state.enabled=state.amount>0;output.value=state.amount+'%';toggle.checked=state.enabled;schedule(false);};
 slider.onchange=function(){schedule(true);};
 buttons.forEach(function(b){b.onclick=function(){state.mode=b.dataset.mode;controls();schedule(true);};});
 panel.querySelector('.effects-reset').onclick=function(){state={enabled:false,amount:35,mode:'pixel'};controls();schedule(true);};
 panel.addEventListener('windowclosed',function(){state.enabled=false;controls();schedule(true);});
 window.addEventListener('resize',function(){schedule(false);});
 window.addEventListener('pagehide',function(){clearTimeout(pending);cancelAnimationFrame(frame);});
 window.SiteEffects={open:function(){SiteWindows.open(panel);},disable:function(){state.enabled=false;controls();schedule(true);}};controls();render();
})();
