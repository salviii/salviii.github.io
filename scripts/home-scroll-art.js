/* Scrub the existing artwork frames as the homepage scrolls, in either direction. */
(function(){
 'use strict';
 var image=document.querySelector('.floating-art-left');if(!image)return;
 var reduced=matchMedia('(prefers-reduced-motion:reduce)'),frames=new Map(),current=0,target=0,shown=-1,raf=0,alive=true;
 function frame(index){
  if(frames.has(index))return frames.get(index);
  var photo=new Image();photo.decoding='async';photo.src='/assets/recent/spawn-scroll/'+String(index).padStart(3,'0')+'.png';frames.set(index,photo);return photo;
 }
 function draw(index){var photo=frame(index);if(photo.complete&&photo.naturalWidth&&index!==shown){image.src=photo.src;shown=index;image.dataset.scrollFrame=index;}}
 function tick(){
  raf=0;if(!alive||document.hidden||reduced.matches)return;
  current+=(target-current)*.16;if(Math.abs(target-current)<.04)current=target;
  var index=Math.max(0,Math.min(103,Math.round(current)));draw(index);frame(Math.min(103,index+1));frame(Math.max(0,index-1));
  if(current!==target||shown!==index)raf=requestAnimationFrame(tick);
 }
 function update(){target=Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))*103;if(reduced.matches){draw(0);return;}if(!raf)raf=requestAnimationFrame(tick);}
 window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);document.addEventListener('visibilitychange',update);reduced.addEventListener('change',update);
 window.addEventListener('pagehide',function(){alive=false;cancelAnimationFrame(raf);frames.clear();});
 frame(0).onload=update;update();
})();
