(function () {
  'use strict';
  var count = 0, notes = [], workspace = document.getElementById('labWorkspace');
  var pan={x:0,y:0}, zoom=1, space=false, panning=false, drawing=null, strokes=[];
  function paintStroke(ctx,s) {
    ctx.beginPath();ctx.moveTo(s.x1*zoom+pan.x,s.y1*zoom+pan.y);ctx.lineTo(s.x2*zoom+pan.x,s.y2*zoom+pan.y);
    ctx.lineWidth=s.width*zoom;ctx.lineCap=ctx.lineJoin='round';
    ctx.globalCompositeOperation=s.erase?'destination-out':'source-over';ctx.strokeStyle=s.color;ctx.stroke();
  }
  function renderDrawing() {
    if(!drawing)return;
    var c=drawing, ctx=c.getContext('2d');
    if(c.width!==innerWidth)c.width=innerWidth;
    if(c.height!==innerHeight)c.height=innerHeight;
    ctx.clearRect(0,0,c.width,c.height);
    strokes.forEach(function(s){paintStroke(ctx,s);});
    ctx.globalCompositeOperation='source-over';
  }
  function updateView() {
    workspace.style.setProperty('--lab-zoom',zoom);
    document.getElementById('labZoomReset').textContent=Math.round(zoom*100)+'%';
    document.getElementById('labZoomOut').disabled=zoom<=.25;document.getElementById('labZoomIn').disabled=zoom>=2;
    var grid=document.querySelector('.lab-grid');grid.style.backgroundSize=[32*zoom,32*zoom,160*zoom,160*zoom].map(function(size){return size+'px '+size+'px';}).join(',');
    workspace.style.setProperty('--lab-pan-x',pan.x+'px');
    workspace.style.setProperty('--lab-pan-y',pan.y+'px');
    document.querySelector('.lab-grid').style.backgroundPosition=pan.x+'px '+pan.y+'px';
    renderDrawing();
  }
  function setPosition(el,x,y) {
    el.style.setProperty('--lab-x',x+'px');el.style.setProperty('--lab-y',y+'px');
    el.style.left=x+'px';el.style.top=y+'px';
  }
  function attach(el) {
    if(el.dataset.labCanvas)return;
    var r=el.getBoundingClientRect();el.dataset.labCanvas='true';
    el.style.setProperty('--lab-width',(r.width||300)+'px');
    setPosition(el,(r.left-pan.x)/zoom,(r.top-pan.y)/zoom);
  }
  window.SiteLab={
    contains:function(el){return el.parentElement===workspace;},
    attach:attach,
    move:function(el,x,y){setPosition(el,(x-pan.x)/zoom,(y-pan.y)/zoom);},
    isPanning:function(){return space||panning;},
    attachDrawing:function(canvas){drawing=canvas;renderDrawing();},
    stroke:function(s){s.x1=(s.x1-pan.x)/zoom;s.x2=(s.x2-pan.x)/zoom;s.y1=(s.y1-pan.y)/zoom;s.y2=(s.y2-pan.y)/zoom;s.width/=zoom;strokes.push(s);if(drawing){var ctx=drawing.getContext('2d');paintStroke(ctx,s);ctx.globalCompositeOperation='source-over';}},
    clearDrawing:function(){strokes=[];renderDrawing();}
  };
  function setZoom(value,x,y){
    var next=Math.max(.25,Math.min(2,value));
    x=x==null?innerWidth/2:x;y=y==null?innerHeight/2:y;
    pan.x=x-(x-pan.x)*next/zoom;pan.y=y-(y-pan.y)*next/zoom;
    zoom=next;updateView();
  }
  document.getElementById('labZoomIn').onclick=function(){setZoom(zoom*1.2);};
  document.getElementById('labZoomOut').onclick=function(){setZoom(zoom/1.2);};
  document.getElementById('labZoomReset').onclick=function(){setZoom(1);};
  function editable(e){return e.target.closest('input,textarea,select,[contenteditable=true]');}
  document.addEventListener('keydown',function(e){
    if(editable(e))return;
    if(e.code==='Space'){space=true;document.body.classList.add('lab-hand');e.preventDefault();}
    if(!e.target.closest('button,a,.site-window')&&/^Arrow/.test(e.key)){
      pan.x+=e.key==='ArrowLeft'?120:e.key==='ArrowRight'?-120:0;
      pan.y+=e.key==='ArrowUp'?120:e.key==='ArrowDown'?-120:0;
      updateView();e.preventDefault();
    }
  });
  function releaseSpace(){space=false;document.body.classList.remove('lab-hand');}
  document.addEventListener('keyup',function(e){if(e.code==='Space')releaseSpace();});
  window.addEventListener('blur',releaseSpace);
  document.addEventListener('pointerdown',function(e){
    if(e.button!==0||editable(e)||e.target.closest('.lab-tools,.lab-heading,.site-updates-footer,.paint-widget,button,a'))return;
    if(!space&&e.target.closest('.site-window'))return;
    var paint=document.getElementById('paintToggle');
    if(!space&&paint&&paint.classList.contains('active'))return;
    var x=e.clientX,y=e.clientY,startX=pan.x,startY=pan.y, target=e.target;
    panning=true;document.body.classList.add('lab-panning');
    if(target.setPointerCapture)target.setPointerCapture(e.pointerId);
    function move(ev){pan.x=startX+ev.clientX-x;pan.y=startY+ev.clientY-y;updateView();}
    function end(){
      panning=false;document.body.classList.remove('lab-panning');
      document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',end);document.removeEventListener('pointercancel',end);
      if(target.hasPointerCapture&&target.hasPointerCapture(e.pointerId))target.releasePointerCapture(e.pointerId);
    }
    document.addEventListener('pointermove',move);document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
    e.preventDefault();e.stopImmediatePropagation();
  },true);
  document.addEventListener('wheel',function(e){
    if(e.target.closest('.site-window,.lab-tools,.site-updates-footer,.paint-widget')||editable(e))return;
    if(e.ctrlKey||e.metaKey){setZoom(zoom*Math.exp(-e.deltaY*.005),e.clientX,e.clientY);e.preventDefault();return;}
    var unit=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;
    pan.x-=(e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX)*unit;
    if(!e.shiftKey)pan.y-=e.deltaY*unit;
    updateView();e.preventDefault();
  },{passive:false});
  document.getElementById('labHome').onclick=function(){pan.x=pan.y=0;zoom=1;updateView();};
  document.getElementById('panLab').onclick=function(){
    var paint=document.getElementById('paintToggle');if(paint&&paint.classList.contains('active'))paint.click();
    document.getElementById('labStatus').textContent='drag the empty canvas to move';
  };
  window.addEventListener('resize',renderDrawing);
  updateView();
  try { notes = JSON.parse(localStorage.getItem('salvi-lab-notes') || '[]'); if (!Array.isArray(notes)) notes = []; } catch (_) {}
  function persist() {
    var saved = Array.from(workspace.querySelectorAll('.lab-note')).map(function (n) {
      var w = n.closest('.lab-window'); return {text:n.value, left:w.style.left, top:w.style.top};
    });
    try { localStorage.setItem('salvi-lab-notes', JSON.stringify(saved)); } catch (_) {}
  }
  function create(name) {
    var el = document.createElement('section'); el.className = 'lab-window';
    el.style.left = Math.min(160 + (count % 6) * 32, Math.max(12, innerWidth - 320)) + 'px';
    el.style.top = Math.min(140 + (count++ % 6) * 28, Math.max(12, innerHeight - 350)) + 'px';
    var bar = document.createElement('div'); bar.className = 'win-titlebar';
    var title = document.createElement('span'); title.className = 'win-title'; title.textContent = name;
    var dots = document.createElement('div'); dots.className = 'win-dots';
    dots.innerHTML = '<button class="win-dot win-min">−</button><button class="win-dot win-max">□</button><button class="win-dot win-close">×</button>';
    bar.append(title,dots); el.appendChild(bar); workspace.appendChild(el); attach(el); SiteWindows.open(el); return el;
  }
  function note(data) {
    var el = create('lab / note'), input = document.createElement('textarea');
    input.className = 'lab-note'; input.setAttribute('aria-label','Note'); input.placeholder = 'start anywhere…'; input.value = data && data.text || '';
    if (data && data.left) el.style.left = data.left;
    if (data && data.top) el.style.top = data.top;
    if(data)setPosition(el,parseFloat(data.left)||0,parseFloat(data.top)||0);
    input.addEventListener('input', persist); el.appendChild(input); el.addEventListener('windowclosed', function () { el.remove(); persist(); }); return input;
  }
  notes.forEach(note);
  document.getElementById('addNote').onclick = function () { note().focus(); persist(); };
  document.addEventListener('pointerup', persist);
  var picker = document.getElementById('labImageInput');
  document.getElementById('addImage').onclick = function () { picker.click(); };
  picker.onchange = function () {
    Array.from(picker.files).forEach(function (file) {
      if (!file.type.startsWith('image/')) return;
      var el = create('lab / ' + file.name), img = document.createElement('img');
      img.className = 'lab-image'; img.alt = file.name;
      var url = URL.createObjectURL(file); img.onload = function () { URL.revokeObjectURL(url); }; img.src = url; el.appendChild(img);
    }); picker.value = '';
  };
  document.getElementById('drawLab').onclick = function () { SiteWidgets.open('drawing'); };
  document.getElementById('saveDrawing').onclick = function () {
    var canvas = document.getElementById('paintCanvas'); if (!canvas) { SiteWidgets.open('drawing'); return; }
    var a = document.createElement('a'); a.download = 'salvi-lab-drawing.png'; a.href = canvas.toDataURL('image/png'); a.click();
  };
  document.getElementById('toggleGrid').onclick = function () {
    var enabled = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', enabled);
    document.querySelector('.lab-paper').hidden = !enabled;
  };
  var templates;
  document.getElementById('extraWindow').onchange = async function () {
    var kind = this.value; this.value = ''; if (!kind) return;
    var status = document.getElementById('labStatus');
    var existing = workspace.querySelector('[data-lab-kind="' + kind + '"]');
    if (existing) { SiteWindows.open(existing); return; }
    try {
      status.textContent = 'opening…';
      if (!templates) { var response = await fetch('/index.html'); if (!response.ok) throw new Error(); templates = new DOMParser().parseFromString(await response.text(), 'text/html'); }
      var selectors = {tv:'#tvWidget',text:'.text-widget',art:'.img-widget',archive:'#homeArchiveWidget',contact:'#contactWidget'};
      var el = templates.querySelector(selectors[kind]).cloneNode(true);
      el.dataset.labKind = kind;
      el.style.cssText = 'position:fixed;left:12%;top:22%;width:360px;min-width:0;right:auto;bottom:auto;margin:0;background:var(--light);overflow:auto;';
      el.removeAttribute('id');
      el.querySelectorAll('[id]').forEach(function(n) { n.removeAttribute('id'); });
      el.querySelectorAll('[onclick]').forEach(function(n) { n.removeAttribute('onclick'); });
      el.querySelectorAll('a[href]').forEach(function(a) { a.href = new URL(a.getAttribute('href'), location.origin + '/').href; });
      workspace.appendChild(el); attach(el); SiteWindows.open(el);
      if(kind==='tv'&&window.SiteTV)SiteTV.upgrade(el);
      if (kind === 'art') el.querySelector('img').onclick = function() { openSharedLightbox([this.src], 0); };
      if (kind === 'archive') SiteWritingArchive.mount(el);
      status.textContent = '';
    } catch (_) { status.textContent = 'Could not open window. Try again.'; }
  };
})();
