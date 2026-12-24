(function(){
  'use strict';
  var figure=document.querySelector('model-viewer.mainmodel');
  if(figure){
    var inView=true,lastTime=-1,stalledSince=0,lastTick=performance.now();
    figure.setAttribute('animation-name','Armature|mixamo.com|Layer0');figure.setAttribute('autoplay','');
    function visible(){return inView&&document.visibilityState==='visible';}
    function resume(){
      if(!figure.loaded)return;
      var names=figure.availableAnimations||[];
      if(names.length&&!names.includes(figure.animationName))figure.animationName=names[0];
      figure.timeScale=1;
      if(visible()&&figure.paused)figure.play({repetitions:Infinity});
      figure.dataset.animationState=visible()?'playing':'background';
    }
    figure.addEventListener('load',function(){lastTime=-1;stalledSince=0;resume();});
    customElements.whenDefined('model-viewer').then(resume);
    document.addEventListener('visibilitychange',function(){if(visible())resume();else if(figure.loaded)figure.pause();});
    window.addEventListener('pageshow',resume);
    var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){inView=entry.isIntersecting;if(inView)resume();else if(figure.loaded)figure.pause();});});observer.observe(figure);
    // Resume a suspended animation after tab/iframe visibility transitions. If the
    // renderer is stalled, advance its existing clip rather than restarting it.
    var heartbeat=setInterval(function(){
      var now=performance.now(),delta=Math.min(1,(now-lastTick)/1000);lastTick=now;
      if(!figure.loaded||!visible()){stalledSince=0;figure.dataset.animationState=figure.loaded?'background':'loading';return;}
      resume();var current=figure.currentTime;
      if(Math.abs(current-lastTime)<.001){if(!stalledSince)stalledSince=now;if(now-stalledSince>1200&&figure.duration>0){figure.currentTime=(current+delta)%figure.duration;current=figure.currentTime;figure.dataset.animationState='recovering';}}
      else stalledSince=0;
      lastTime=current;figure.dataset.animationTime=current.toFixed(3);
    },500);
  }
  var objects=Array.from(document.querySelectorAll('.container > .img-widget,.container > .text-widget,.container > .clock-widget,.container > .gallery-widget'));
  var grid=document.querySelector('.mosaic');
  document.querySelectorAll('.container > .color-widget').forEach(function(el){SiteWindows.close(el);});
  function update(){
    var start=48,end=Math.max(180,innerHeight*.32);
    var amount=Math.max(0,Math.min(1,(scrollY-start)/(end-start)));
    objects.forEach(function(el){
      if(el.classList.contains('hero-detached')||el.classList.contains('window-maximized'))return;
      el.style.setProperty('--hero-opacity',String(1-amount));el.style.setProperty('--hero-blur',amount*6+'px');
      el.style.pointerEvents=amount>.95?'none':'auto';
      if(amount>.95)el.setAttribute('inert','');else el.removeAttribute('inert');
    });
  }
  objects.forEach(function(el){
    el.classList.add('home-hero-window');if(el.classList.contains('gallery-widget'))el.classList.add('open');
    if(innerWidth<=600)SiteWindows.close(el);else SiteWindows.open(el);
    function keep(){el.classList.add('hero-detached');el.removeAttribute('inert');el.style.pointerEvents='auto';}
    el.addEventListener('windowopened',keep);
    el.querySelector('.win-titlebar').addEventListener('pointerdown',function(e){if(!e.target.closest('.win-dot'))keep();});
  });
  window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update();
  var notepad=document.getElementById('homeNotepad');
  if(notepad){
    try{notepad.value=localStorage.getItem('salvi-home-notepad')||'';}catch(_){}
    notepad.addEventListener('input',function(){try{localStorage.setItem('salvi-home-notepad',notepad.value);}catch(_){}});
  }
  var colorButton=document.getElementById('homeColorShortcut');
  if(colorButton)colorButton.onclick=function(){SiteWidgets.open('color');var el=document.querySelector('.color-widget');if(el){el.style.left='16px';el.style.top='160px';el.style.right=el.style.bottom='auto';}};
})();
