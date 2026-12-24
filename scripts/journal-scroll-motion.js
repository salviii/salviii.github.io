/* Subtle, one-time post reveals; reading positions and scroll stay native. */
(function(){
 'use strict';
 var feed=document.getElementById('journalFeed');if(!feed||!('IntersectionObserver' in window))return;
 var reduced=matchMedia('(prefers-reduced-motion:reduce)'),seen=new WeakSet(),animations=new Set();
 var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){
  if(!entry.isIntersecting)return;observer.unobserve(entry.target);
  if(reduced.matches)return;
  var motion=entry.target.animate([{opacity:.4,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:850,easing:'cubic-bezier(.22,1,.36,1)'});
  animations.add(motion);motion.onfinish=function(){animations.delete(motion);};
 });},{rootMargin:'0px 0px -4% 0px',threshold:.02});
 function scan(){feed.querySelectorAll('.feed-post').forEach(function(post){if(seen.has(post))return;seen.add(post);observer.observe(post);});}
 var updates=new MutationObserver(scan);updates.observe(feed,{childList:true});scan();
 reduced.addEventListener('change',function(){if(reduced.matches){animations.forEach(function(a){a.cancel();});animations.clear();}});
 window.addEventListener('pagehide',function(){observer.disconnect();updates.disconnect();animations.forEach(function(a){a.cancel();});});
})();
