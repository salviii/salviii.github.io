/* Persistent, visitor-controlled filters. The shell's grain remains above them. */
(function(){
 'use strict';
 if(window.parent!==window||!window.SiteWindows)return;
 var state={enabled:false,mode:'pixel',amount:35}, modes=['pixel','dither','blur','haze','melting','ascii'];
 // Effects live only in this open shell; a refresh always starts clear.
 try{localStorage.removeItem('salvi-visual-effects');}catch(_){}
 var ns='http://www.w3.org/2000/svg',defs=document.createElementNS(ns,'svg');defs.id='siteFxDefs';defs.setAttribute('aria-hidden','true');
 defs.innerHTML='<defs><filter id="sitePixelFilter" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage id="sitePixelCell" x="0" y="0" width="9" height="9" result="cell"/><feTile in="cell" result="grid"/><feComposite in="SourceGraphic" in2="grid" operator="in"/><feMorphology id="sitePixelSpread" operator="dilate" radius="4"/></filter><filter id="siteDitherFilter" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="1" seed="8" result="noise"/><feComposite id="siteDitherMix" in="SourceGraphic" in2="noise" operator="arithmetic" k1="0" k2="1" k3=".15" k4="-.075"/><feComponentTransfer><feFuncR id="siteDitherR" type="discrete"/><feFuncG id="siteDitherG" type="discrete"/><feFuncB id="siteDitherB" type="discrete"/></feComponentTransfer><feComposite in2="SourceGraphic" operator="in"/></filter></defs>';
 var extra=document.createElementNS(ns,'defs');
 extra.innerHTML='<filter id="siteMeltFilter" x="-10%" y="-15%" width="120%" height="130%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".012 .004" numOctaves="2" seed="12" result="warp"/><feColorMatrix in="warp" type="matrix" values="0 0 0 0 .5 0 1 0 0 0 0 0 1 0 0 0 0 0 0 1" result="verticalWarp"/><feDisplacementMap id="siteMeltAmount" in="SourceGraphic" in2="verticalWarp" scale="35" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="siteAsciiFilter" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"></filter>';
 defs.appendChild(extra);document.body.appendChild(defs);
 var panel=document.createElement('section');panel.id='siteEffects';panel.className='effects-window window-closed';panel.setAttribute('aria-label','Visual effects');
 panel.innerHTML='<div class="win-titlebar"><span class="win-title">salvi.world / effects</span><div class="win-dots"><button class="win-dot win-min">−</button><button class="win-dot win-max">□</button><button class="win-dot win-close">×</button></div></div><div class="effects-body"><label class="effects-toggle"><span>visual effects</span><input id="siteFxEnabled" type="checkbox" role="switch" aria-label="Enable visual effects"></label><div class="effects-modes" role="group" aria-label="Effect mode">'+modes.map(function(m){return '<button type="button" data-mode="'+m+'" aria-pressed="false">'+m+'</button>';}).join('')+'</div><label class="effects-strength" for="siteFxAmount"><span>intensity <output id="siteFxValue">35%</output></span><input id="siteFxAmount" type="range" min="0" max="100" step="1" value="35"></label><p>Across the whole page. Tuck to keep it on; close to turn it off.</p><button type="button" class="effects-reset">reset</button></div>';
 document.body.appendChild(panel);SiteWindows.register(panel);
 var toggle=panel.querySelector('input[type=checkbox]'),slider=panel.querySelector('input[type=range]');
 function apply(){
  if(window.SiteGalleryFocus)SiteGalleryFocus.clear();
  var n=state.amount/100,filter='none';
  if(state.enabled&&n>0){
   if(state.mode==='pixel'){
    var size=1+2*Math.max(1,Math.round(n*14));
    var cell='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'"><rect x="'+((size-1)/2)+'" y="'+((size-1)/2)+'" width="1" height="1" fill="white"/></svg>';
    var image=defs.querySelector('#sitePixelCell');image.setAttribute('width',size);image.setAttribute('height',size);image.setAttribute('href','data:image/svg+xml,'+encodeURIComponent(cell));defs.querySelector('#sitePixelSpread').setAttribute('radius',(size-1)/2);filter='url("#sitePixelFilter")';
   }else if(state.mode==='dither'){
    var levels=Math.max(2,Math.round(16-n*14)),values=Array.from({length:levels},function(_,i){return i/(levels-1);}).join(' ');
    ['R','G','B'].forEach(function(c){defs.querySelector('#siteDither'+c).setAttribute('tableValues',values);});var mix=defs.querySelector('#siteDitherMix');mix.setAttribute('k3',n*.45);mix.setAttribute('k4',-n*.225);filter='url("#siteDitherFilter")';
    }else if(state.mode==='melting'){
    defs.querySelector('#siteMeltAmount').setAttribute('scale',Math.round(n*180));filter='url("#siteMeltFilter")';
   }else if(state.mode==='ascii'){
    var cellSize=6+2*Math.round(n*7),chars=['@','#','*','+','=','-',':','.'];
    var ascii='<feImage x="0" y="0" width="'+cellSize+'" height="'+cellSize+'" href="'+('data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+cellSize+'" height="'+cellSize+'"><rect x="'+(cellSize/2)+'" y="'+(cellSize/2)+'" width="1" height="1" fill="white"/></svg>'))+'" result="cell"/><feTile in="cell" result="grid"/><feComposite in="SourceGraphic" in2="grid" operator="in"/><feMorphology operator="dilate" radius="'+(cellSize/2)+'" result="sampled"/><feColorMatrix in="sampled" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 .2126 .7152 .0722 0 0" result="luminance"/>';
    chars.forEach(function(char,i){
     var glyph='<svg xmlns="http://www.w3.org/2000/svg" width="'+cellSize+'" height="'+cellSize+'"><text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" font-family="monospace" font-size="'+cellSize+'" fill="white">'+char+'</text></svg>';
     var table=chars.map(function(_,j){return i===j?1:0;}).join(' ');
     ascii+='<feComponentTransfer in="luminance" result="shade'+i+'"><feFuncA type="discrete" tableValues="'+table+'"/></feComponentTransfer><feImage x="0" y="0" width="'+cellSize+'" height="'+cellSize+'" href="'+('data:image/svg+xml,'+encodeURIComponent(glyph))+'" result="glyph'+i+'"/><feTile in="glyph'+i+'"/><feComposite in2="shade'+i+'" operator="in" result="letters'+i+'"/>';
    });
    ascii+='<feMerge>'+chars.map(function(_,i){return '<feMergeNode in="letters'+i+'"/>';}).join('')+'</feMerge><feComposite in="sampled" operator="in" result="asciiColor"/><feFlood flood-color="'+(document.body.classList.contains('night')?'#262626':'#fffdf6')+'"/><feMerge><feMergeNode/><feMergeNode in="asciiColor"/></feMerge>';
    defs.querySelector('#siteAsciiFilter').innerHTML=ascii;filter='url("#siteAsciiFilter")';
   }else if(state.mode==='blur')filter='blur('+(n*9).toFixed(2)+'px)';
   else filter='blur('+(n*2.5).toFixed(2)+'px) contrast('+(1-n*.45).toFixed(3)+') brightness('+(1+n*.3).toFixed(3)+') saturate('+(1-n*.4).toFixed(3)+')';
  }
  document.documentElement.style.setProperty('--site-visual-filter',filter);document.body.classList.toggle('site-effects-enabled',filter!=='none');
  toggle.checked=state.enabled;slider.value=state.amount;panel.querySelector('output').value=state.amount+'%';
  panel.querySelectorAll('[data-mode]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode));});

 }
 toggle.onchange=function(){state.enabled=toggle.checked;apply();};slider.oninput=function(){state.amount=Number(slider.value);state.enabled=state.amount>0;apply();};
 panel.querySelectorAll('[data-mode]').forEach(function(b){b.onclick=function(){state.mode=b.dataset.mode;apply();};});
 panel.querySelector('.effects-reset').onclick=function(){state.enabled=false;state.amount=35;state.mode='pixel';apply();};
 panel.addEventListener('windowclosed',function(){state.enabled=false;apply();});
 window.SiteEffects={open:function(){SiteWindows.open(panel);},disable:function(){state.enabled=false;apply();}};apply();
})();
