
  var toSlash = {
    a:'Oo', b:'((', c:'[[', d:'))', e:'(-', f:'(=', g:'O)', h:'][',
    i:'ii', j:'-i', k:'<<', l:'--', m:'^^', n:'^', o:'\u2299',
    p:'o_', q:')O', r:'//', s:'(\u22C5)', t:'+', u:'u', v:' \u2216./ ',
    w:'OO', x:'x', y:'x_', z:')(', ' ':'\u00A0\u00A0\u00A0\u00A0'
  };
  // Build reverse map — longest slash symbols first for greedy matching
  var fromSlash = {};
  for (var k in toSlash) fromSlash[toSlash[k]] = k;
  var slashSymbols = Object.keys(fromSlash).sort(function(a,b) { return b.length - a.length; });

  function isSlashInput(str) {
    // Only detect as slash if it contains distinctive multi-char symbols
    var distinctSlash = ['Oo','((','[[','))','(-','(=','O)','][','ii','-i','<<','--','^^','\u2299','o_',')O','(\u22C5)','\u2216./','OO','x_',')('];
    var count = 0;
    for (var i = 0; i < distinctSlash.length; i++) {
      if (str.indexOf(distinctSlash[i]) !== -1) count++;
    }
    return count >= 2;
  }

  function slashTranslate() {
    var raw = document.getElementById('slashInput').value;
    var out = '';
    if (isSlashInput(raw)) {
      // Reverse: slash → english
      var s = raw;
      while (s.length > 0) {
        var matched = false;
        for (var i = 0; i < slashSymbols.length; i++) {
          if (s.indexOf(slashSymbols[i]) === 0) {
            out += fromSlash[slashSymbols[i]];
            s = s.substring(slashSymbols[i].length);
            matched = true;
            break;
          }
        }
        if (!matched) { out += s[0]; s = s.substring(1); }
      }
    } else {
      // Forward: english → slash
      var x = raw.toLowerCase();
      for (var i = 0; i < x.length; i++) {
        out += toSlash[x[i]] || x[i];
      }
    }
    document.getElementById('slashOutput').textContent = out;
  }
  document.getElementById('slashInput').addEventListener('input', slashTranslate);

  // Slash mode — translate whole page
  var slashMode = false;
  var originalTexts = [];
  var slashToggle = document.getElementById('slashPageToggle');

  slashToggle.addEventListener('click', function() {
    slashMode = !slashMode;
    this.style.backgroundColor = slashMode ? 'var(--accent, #262626)' : '';
    this.style.color = slashMode ? 'var(--accent-text, #1a1a1a)' : '';
    this.textContent = slashMode ? 'english mode' : 'slash mode';
    document.body.classList.toggle('slash-mode-active', slashMode);

    if (slashMode) {
      originalTexts = [];
      var walker = document.createTreeWalker(document.querySelector('.project-wrapper'), NodeFilter.SHOW_TEXT, {
        acceptNode: function(node) {
          var p = node.parentElement;
          if (!p) return NodeFilter.FILTER_REJECT;
          if (p.closest('script,style,input,.slash-output,.win-titlebar,#slashPageToggle')) return NodeFilter.FILTER_REJECT;
          if (node.textContent.trim().length === 0) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      var nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function(n) {
        originalTexts.push({ node: n, text: n.textContent });
        var translated = '';
        var lower = n.textContent.toLowerCase();
        for (var i = 0; i < lower.length; i++) {
          translated += toSlash[lower[i]] || lower[i];
        }
        n.textContent = translated;
      });
    } else {
      originalTexts.forEach(function(o) { o.node.textContent = o.text; });
      originalTexts = [];
    }
  });
