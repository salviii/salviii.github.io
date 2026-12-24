/* Filter the static project index without replacing links or rebuilding cards. */
(function () {
  'use strict';
  var cards=Array.from(document.querySelectorAll('.project-card'));
  var categories=Array.from(document.querySelectorAll('[data-work-category]'));
  var roles=Array.from(document.querySelectorAll('[data-work-role]'));
  var input=document.getElementById('workSearch'),reset=document.getElementById('workReset');
  if(!input)return;
  var allowedCategories=categories.map(function(b){return b.dataset.workCategory;});
  var allowedRoles=roles.map(function(b){return b.dataset.workRole;});
  var params=new URLSearchParams(location.search);
  var category=allowedCategories.includes(params.get('category'))?params.get('category'):'all';
  var selected=new Set((params.get('roles')||'').split(',').filter(function(r){return allowedRoles.includes(r);}));
  input.value=(params.get('q')||'').slice(0,120);
  var projects=cards.map(function(el){return {el:el,categories:el.dataset.categories.split(' '),roles:el.dataset.roles.split(' ').filter(Boolean),text:el.textContent.toLowerCase()+' '+el.dataset.roles.replace(/3d/g,'3d cgi')};});
  function hasCategory(p,c){return c==='all'||p.categories.includes(c);}
  function hasRole(p){return !selected.size||p.roles.some(function(r){return selected.has(r);});}
  function hasQuery(p){return input.value.trim().toLowerCase().split(/\s+/).every(function(word){return p.text.includes(word);});}
  function updateRoute(){
    var url=new URL(location.href);
    if(category==='all')url.searchParams.delete('category');else url.searchParams.set('category',category);
    if(selected.size)url.searchParams.set('roles',Array.from(selected).sort().join(','));else url.searchParams.delete('roles');
    if(input.value.trim())url.searchParams.set('q',input.value.trim());else url.searchParams.delete('q');
    var route=url.pathname+url.search+url.hash;history.replaceState(null,'',route);
    if(window.parent!==window&&window.parent.SiteShell)window.parent.history.replaceState({route:route},'',route);
  }
  function render(sync){
    var visible=0;
    projects.forEach(function(p){var show=hasCategory(p,category)&&hasRole(p)&&hasQuery(p);p.el.hidden=!show;if(show)visible++;});
    categories.forEach(function(b){var c=b.dataset.workCategory;b.setAttribute('aria-pressed',String(c===category));b.querySelector('.category-count').textContent=projects.filter(function(p){return hasCategory(p,c)&&hasRole(p)&&hasQuery(p);}).length;});
    roles.forEach(function(b){var role=b.dataset.workRole;b.setAttribute('aria-pressed',String(selected.has(role)));var count=projects.filter(function(p){return hasCategory(p,category)&&hasQuery(p)&&p.roles.includes(role);}).length;b.querySelector('span').textContent=count;b.disabled=count===0&&!selected.has(role);});
    document.getElementById('workResultCount').textContent=visible+' / '+projects.length+' projects';
    document.getElementById('workRoleCount').textContent=selected.size?'('+selected.size+')':'';
    document.querySelector('.work-empty').hidden=visible>0;
    reset.hidden=category==='all'&&!selected.size&&!input.value;
    if(sync)updateRoute();
  }
  categories.forEach(function(b){b.onclick=function(){category=b.dataset.workCategory;render(true);};});
  roles.forEach(function(b){b.onclick=function(){var role=b.dataset.workRole;if(selected.has(role))selected.delete(role);else selected.add(role);render(true);};});
  function clear(){category='all';selected.clear();input.value='';render(true);}
  reset.onclick=clear;document.getElementById('workEmptyReset').onclick=clear;input.oninput=function(){render(true);};
  cards.forEach(function(card){var img=card.querySelector('img');if(img.src.includes('img.youtube.com/'))img.addEventListener('error',function(){if(!img.dataset.fallback){img.dataset.fallback='true';img.src=img.src.replace('/maxresdefault.jpg','/hqdefault.jpg');}});});
  document.querySelector('.work-roles').open=selected.size>0;
  render(false);
})();
