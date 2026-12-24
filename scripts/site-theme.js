/* One contrast calculation for the persistent shell and all content pages. */
(function () {
  'use strict';
  function foreground(color) {
    var hex=/^#[0-9a-f]{6}$/i.test(color||'')?color:'#262626';
    var rgb=hex.slice(1).match(/../g).map(function(part){
      var value=parseInt(part,16)/255;
      return value<=0.04045?value/12.92:Math.pow((value+0.055)/1.055,2.4);
    });
    var luminance=rgb[0]*0.2126+rgb[1]*0.7152+rgb[2]*0.0722;
    var black=(luminance+0.05)/0.05,white=1.05/(luminance+0.05);
    return white>=black?'#ffffff':'#000000';
  }
  function accent(root,color) {
    var ink=foreground(color);
    root.style.setProperty('--accent',color);
    root.style.setProperty('--accent-text',ink);
    root.style.setProperty('--accent-logo-filter',ink==='#ffffff'?'brightness(0) invert(1)':'brightness(0)');
    return ink;
  }
  window.SiteTheme={foreground:foreground,accent:accent};
})();
