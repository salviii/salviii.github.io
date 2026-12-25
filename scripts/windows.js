/* Shared window lifecycle. Tuck preserves media; close unloads it. */
(function () {
  'use strict';
  var z = 100000, serial = 0;
  var dock = document.createElement('nav');
  dock.id = 'windowDock'; dock.setAttribute('aria-label', 'Tucked windows');
  document.body.appendChild(dock);
  var dockTarget=dock,ownedDockItems=new Set();
  try{if(window.parent!==window&&window.parent.SiteWindows)dockTarget=window.parent.document.getElementById('windowDock')||dock;}catch(_){}
  window.addEventListener('pagehide',function(){ownedDockItems.forEach(function(item){item.remove();});ownedDockItems.clear();});
  function front(el) { el.style.zIndex = ++z; }
  function title(el) {
    var t = el.querySelector('.win-title');
    return t ? t.textContent : el.classList.contains('clock-widget') ? 'clock' : 'color';
  }
  function button(kind, text, label) {
    var b = document.createElement('button'); b.type = 'button';
    b.className = 'win-dot win-' + kind; b.textContent = text;
    b.setAttribute('aria-label', label); b.title = label; return b;
  }
  function clamp(el) {
    if (el && window.SiteLab && SiteLab.contains(el)) return;
    if (!el || el.classList.contains('window-maximized') || !el.getClientRects().length) return;
    // Centered image viewers stay in CSS viewport coordinates. Writing their
    // transformed bounding rect back to left/top applies the offset twice.
    if (el.classList.contains('lightbox') && !el.classList.contains('window-positioned')) return;
    var position=getComputedStyle(el).position;if(position!=='fixed'&&position!=='absolute')return;
    el.classList.add('floating-window');
    var safeTop=(innerWidth<=600?12:16)+innerHeight*.03+72, r=el.getBoundingClientRect();
    if(innerWidth<=600&&!el.classList.contains('window-positioned'))return;
    el.style.left=Math.max(12,Math.min(innerWidth-r.width-12,r.left))+'px';
    el.style.top=Math.max(safeTop,Math.min(innerHeight-r.height-76,r.top))+'px';
    el.style.right=el.style.bottom='auto';
    el.style.setProperty('--window-left',el.style.left); el.style.setProperty('--window-top',el.style.top);
  }
  function register(el) {
    if (!el || el.dataset.windowReady) return;
    el.dataset.windowReady = String(++serial); el.classList.add('site-window');
    if (/^(fixed|absolute)$/.test(getComputedStyle(el).position)) el.classList.add('floating-window');
    requestAnimationFrame(function(){clamp(el);});
    var bar = el.querySelector(':scope > .win-titlebar');
    if (!bar && el.matches('.clock-widget,.color-widget')) {
      bar = document.createElement('div'); bar.className = 'win-titlebar';
      var label = document.createElement('span'); label.className = 'win-title'; label.textContent = title(el);
      bar.appendChild(label); var dots = document.createElement('div'); dots.className = 'win-dots';
      dots.append(button('min', '−', 'Tuck window'), button('max', '□', 'Maximize window'), button('close', '×', 'Close window'));
      bar.appendChild(dots); el.prepend(bar);
    }
    if (bar) bar.querySelectorAll('.win-dot').forEach(function (old) {
      var kind = old.classList.contains('win-close') ? 'close' : old.classList.contains('win-min') ? 'min' : 'max';
      old.replaceWith(button(kind, kind === 'close' ? '×' : kind === 'min' ? '−' : '□',
        kind === 'close' ? 'Close window' : kind === 'min' ? 'Tuck window' : 'Maximize window'));
    });
    Array.from(el.children).forEach(function(child) { if (!child.classList.contains('win-titlebar') && child.tagName !== 'IFRAME' && child.querySelector('iframe')) child.classList.add('window-frame-body'); });
    el.addEventListener('pointerdown', function (e) {
      front(el);
      if(innerWidth<=600&&!(window.SiteLab&&SiteLab.contains(el)))return;
      if (e.button !== 0 || !e.target.closest('.win-titlebar') || e.target.closest('button,a,input')) return;
      if(el._settleMotion)el._settleMotion.cancel();
      var rect = el.getBoundingClientRect(), x = e.clientX, y = e.clientY, moved = false;
      var wasMaximized=el.classList.contains('window-maximized'), pointer=e.pointerId;
      if(bar.setPointerCapture)bar.setPointerCapture(pointer);
      function move(ev) {
        if (!moved && Math.hypot(ev.clientX - x, ev.clientY - y) < 4) return;
        if (!moved) {
          if(wasMaximized) {
            var fraction=(x-rect.left)/rect.width;
            maximize(el,bar.querySelector('.win-max'));
            var restored=el.getBoundingClientRect();
            rect={width:restored.width,height:restored.height,left:x-restored.width*fraction,top:y-Math.min(y-rect.top,bar.offsetHeight)};
          }
          reserve(el); el.classList.add('floating-window','window-positioned'); moved = true;
        }
        if(window.SiteLab&&SiteLab.contains(el)) {
          SiteLab.move(el,rect.left+ev.clientX-x,rect.top+ev.clientY-y);
          return;
        }
        el.style.position = 'fixed'; el.style.width = rect.width + 'px'; el.style.transform='none';
        el.style.right = el.style.bottom = 'auto'; el.style.margin = '0';
        el.style.left = Math.max(0, Math.min(innerWidth - rect.width, rect.left + ev.clientX - x)) + 'px';
        el.style.top = Math.max((innerWidth<=600?12:16)+innerHeight*.03+72, Math.min(innerHeight - bar.offsetHeight - 76, rect.top + ev.clientY - y)) + 'px';
        el.style.setProperty('--window-left',el.style.left); el.style.setProperty('--window-top',el.style.top);
      }
      function end() { if(bar.hasPointerCapture&&bar.hasPointerCapture(pointer))bar.releasePointerCapture(pointer); document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', end); document.removeEventListener('pointercancel', end); document.body.classList.remove('window-dragging'); }
      document.body.classList.add('window-dragging');
      document.addEventListener('pointermove', move); document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
      e.preventDefault();
    });
  }
  function reserve(el) {
    if (el._dragPlaceholder || !/^(static|relative)$/.test(getComputedStyle(el).position)) return;
    var rect = el.getBoundingClientRect(), p = document.createElement('div');
    p.style.cssText = 'visibility:hidden;width:' + rect.width + 'px;height:' + rect.height + 'px;';
    el.before(p); el._dragPlaceholder = p;
  }
  function settle(el) {
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    if(el._settleMotion)el._settleMotion.cancel();
    el._settleMotion=el.animate([{opacity:.15,translate:'0 9px',scale:'.985'},{opacity:1,translate:'0 0',scale:'1'}],{duration:460,easing:'cubic-bezier(.22,1,.36,1)'});
  }
  function mobileFocus(el) {
    if(innerWidth>600||(window.SiteLab&&SiteLab.contains(el)))return;
    var documents=[document];
    try {
      if(window.parent!==window&&window.parent.SiteShell)documents.push(window.parent.document);
      else {var page=document.getElementById('siteContent');if(page&&page.contentDocument)documents.push(page.contentDocument);}
    }catch(_){}
    documents.forEach(function(doc){
      doc.querySelectorAll('.site-window.floating-window.window-opened:not(.window-closed):not(.window-tucked):not(.mobile-window-suspended)').forEach(function(other){
        if(other===el||!other.getClientRects().length||other.closest('#labWorkspace'))return;
        var api=doc.defaultView.SiteWindows;if(!api)return;
        if(other.classList.contains('audio-window')){api.tuck(other);return;}
        if(el.classList.contains('lightbox')&&other.matches('.gallery-widget,.art-library-window')){el._mobileParent=other;other.classList.add('mobile-window-suspended');return;}
        if(other._mobileParent){var previous=other._mobileParent;other._mobileParent=null;previous.classList.remove('mobile-window-suspended');api.close(previous);}
        api.close(other);
      });
    });
  }
  function restoreMobileParent(el){
    var previous=el._mobileParent;el._mobileParent=null;
    if(previous&&previous.isConnected){previous.classList.remove('mobile-window-suspended');front(previous);}
  }
  function open(el) {
    register(el);mobileFocus(el);el.classList.remove('mobile-window-suspended'); el.classList.remove('window-closed', 'window-tucked', 'minimized');
    el.style.removeProperty('display'); el.style.opacity = '1'; el.style.pointerEvents = 'auto';
    if (el.classList.contains('lightbox')) el.classList.add('active');
    el.querySelectorAll('iframe[data-window-src]').forEach(function (f) { f.src = f.dataset.windowSrc; delete f.dataset.windowSrc; });
    if (el._clockStart) el._clockStart();
    if (el._dockItem) { el._dockItem.remove(); el._dockItem = null; el._dockButton = null; } else if (el._dockButton) { el._dockButton.remove(); el._dockButton = null; }
    el.classList.add('window-opened'); front(el); requestAnimationFrame(function(){clamp(el);}); el.dispatchEvent(new Event('windowopened'));settle(el);
  }
  function tuck(el) {
    el.classList.add('window-tucked');
    if (!el._dockButton) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = title(el);
      b.title = 'Restore ' + title(el); b.addEventListener('click', function () { open(el); });
      var item = document.createElement('div'); item.className = 'window-dock-item'; item.appendChild(b); dockTarget.appendChild(item);ownedDockItems.add(item); el._dockItem = item; el._dockButton = b;
    }
    el.dispatchEvent(new Event('windowtucked'));restoreMobileParent(el);
  }
  function close(el) {
    if (el.classList.contains('lightbox')) { el.classList.remove('active'); el.style.removeProperty('display'); }
    el.classList.add('window-closed');
    el.classList.remove('window-tucked');
    el.dispatchEvent(new Event('windowclosed'));restoreMobileParent(el);
    if (el._dockItem) { el._dockItem.remove(); el._dockItem = null; el._dockButton = null; } else if (el._dockButton) { el._dockButton.remove(); el._dockButton = null; }
    el.querySelectorAll('iframe').forEach(function (f) { if (!f.dataset.windowSrc && f.getAttribute('src')) { f.dataset.windowSrc = f.getAttribute('src'); f.src = 'about:blank'; } });
    el.querySelectorAll('audio,video').forEach(function (m) { m.pause(); });
    if (el._clockTimer) { clearInterval(el._clockTimer); el._clockTimer = null; }
  }
  function maximize(el, control) {
    if(el._settleMotion)el._settleMotion.cancel();
    var restoring = el.classList.contains('window-maximized');
    if (restoring) { el.style.cssText = el._windowStyle; el.classList.remove('window-maximized'); if (el._dragPlaceholder && /^(static|relative)$/.test(getComputedStyle(el).position)) { el._dragPlaceholder.remove(); el._dragPlaceholder=null; } requestAnimationFrame(function(){clamp(el);}); }
    else { reserve(el); el._windowStyle = el.style.cssText; el.classList.add('window-maximized', 'window-opened'); if (window.parent !== window && window.parent.SiteShell) window.parent.SiteShell.focusWindow(); }
    control.setAttribute('aria-label', restoring ? 'Maximize window' : 'Restore window size'); control.title = restoring ? 'Maximize window' : 'Restore window size'; front(el);settle(el);
  }
  document.addEventListener('click', function (e) {
    var control = e.target.closest('.win-dot'); if (!control) return;
    var bar = control.closest('.win-titlebar'); if (!bar) return;
    e.preventDefault(); e.stopImmediatePropagation(); var el = bar.parentElement;
    register(el);
    if (control.classList.contains('win-close')) close(el);
    else if (control.classList.contains('win-min')) tuck(el);
    else maximize(el, control);
  }, true);
  function scan(root) {
    if (root.nodeType !== 1) return;
    if (root.matches('.win-titlebar') && root.querySelector('.win-dot')) register(root.parentElement);
    root.querySelectorAll('.win-titlebar').forEach(function (bar) { if (bar.querySelector('.win-dot')) register(bar.parentElement); });
    if (root.matches('.clock-widget,.color-widget')) register(root);
    root.querySelectorAll('.clock-widget,.color-widget').forEach(register);
  }
  window.makeDraggable = register;
  window.SiteWindows = {open:open, close:close, tuck:tuck, register:register};
  scan(document.body);
  new MutationObserver(function (records) { records.forEach(function (r) { r.addedNodes.forEach(scan); }); }).observe(document.body, {childList:true, subtree:true});
  window.addEventListener('resize', function(){ document.querySelectorAll('.site-window').forEach(clamp); });
})();
