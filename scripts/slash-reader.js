/* Transliteration of Salva's Slash writing alphabet, including handwritten variants. */
(function () {
  'use strict';
  var symbols = {
    'Oo':'a','((':'b','[[':'c','))':'d','(-':'e','(=':'f','O)':'g','][':'h',
    'ii':'i','-i':'j','<<':'k','--':'l','—':'l','^^':'m','^':'n','⊙':'o','o':'o',
    'o_':'p',')O':'q','//':'r','(⋅)':'s','(·)':'s','(.)':'s','(•)':'s','+':'t','u':'u',
    ' ∖./ ':'v','\\./':'v','∖./':'v','OO':'w','x_':'y','x':'x',')(':'z'
  };
  var keys = Object.keys(symbols).sort(function(a,b){return b.length-a.length;});
  function decode(raw) {
    var s=raw.replace(/\u00a0+/g,' '), result='', matched=0, distinct=0, total=s.replace(/\s/g,'').length;
    for(var pos=0;pos<s.length;) {
      var key=keys.find(function(k){return s.startsWith(k,pos);});
      if(key) { result+=symbols[key];matched+=key.length;if(key.length>1||/[^a-z]/i.test(key))distinct++;pos+=key.length; }
      else { result+=s[pos];pos++; }
    }
    return {text:result, isSlash:distinct>0&&matched/Math.max(1,total)>=.6};
  }
  var tip=document.createElement('button');tip.type='button';tip.id='slashTranslateTip';tip.textContent='translate';tip.hidden=true;document.body.appendChild(tip);
  var selected='', panel;
  function hide(){tip.hidden=true;}
  function selection() {
    var range=window.getSelection();
    if(!range||!range.rangeCount||range.isCollapsed){hide();return;}
    var parent=range.anchorNode&&range.anchorNode.parentElement;
    if(parent&&parent.closest('#slashReader,#slashTranslateTip,input,textarea,[contenteditable]')){hide();return;}
    var text=range.toString(); if(text.length>4000||!decode(text).isSlash){hide();return;}
    selected=text;var rect=range.getRangeAt(0).getBoundingClientRect();
    if(!rect.width&&!rect.height){hide();return;}
    tip.hidden=false;tip.style.left=Math.max(8,Math.min(innerWidth-100,rect.left))+'px';tip.style.top=Math.max(76,Math.min(innerHeight-60,rect.bottom+8))+'px';
  }
  function open(text) {
    hide();
    if(!panel) {
      if(window.SiteWidgetLibrary) panel=SiteWidgetLibrary.blank('slash → english','translation');
      else {
        panel=document.createElement('section');panel.className='slash-reader-window';
        panel.innerHTML='<div class="win-titlebar"><span class="win-title">Slash → English</span><div class="win-dots"><button type="button" class="win-dot win-min">−</button><button type="button" class="win-dot win-max">□</button><button type="button" class="win-dot win-close">×</button></div></div>';
        document.body.appendChild(panel);
        if(window.SiteWindows)SiteWindows.open(panel);else panel.querySelector('.win-close').onclick=function(){panel.hidden=true;};
      }
      panel.id='slashReader';
      var body=document.createElement('div');body.className='slash-reader-body';
      var label=document.createElement('label');label.textContent='Slash';
      var input=document.createElement('textarea');input.id='slashReaderInput';input.placeholder='paste Slash here…';input.setAttribute('aria-label','Slash text');label.appendChild(input);
      var heading=document.createElement('p');heading.textContent='plain English';
      var output=document.createElement('p');output.id='slashReaderOutput';output.setAttribute('aria-live','polite');
      input.oninput=function(){output.textContent=decode(input.value).text;};
      body.append(label,heading,output);panel.appendChild(body);
    }
    panel.hidden=false;if(window.SiteWindows)SiteWindows.open(panel);
    if(typeof text==='string')panel.querySelector('textarea').value=text;
    panel.querySelector('#slashReaderOutput').textContent=decode(panel.querySelector('textarea').value).text;
  }
  tip.addEventListener('pointerdown',function(e){e.preventDefault();});tip.onclick=function(){open(selected);};
  document.addEventListener('selectionchange',function(){clearTimeout(selection.timer);selection.timer=setTimeout(selection,60);});
  document.addEventListener('pointerup',function(e){if(!e.target.closest('#slashTranslateTip,#slashReader'))setTimeout(selection,0);});
  window.addEventListener('scroll',hide,{passive:true});document.addEventListener('keydown',function(e){if(e.key==='Escape')hide();});
  window.SlashReader={open:open,decode:decode};
})();
