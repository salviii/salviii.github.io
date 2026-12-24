/* Shared homepage/archive-popup renderer. */
(function(){
  'use strict';
  var ready=fetch('/journal.json?v=20261224-29',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('Archive unavailable');return r.json();});
  function mount(el){
    if(!el||el.dataset.archiveReady)return;el.dataset.archiveReady='true';
    var body=el.querySelector('.archive-body'),count=el.querySelector('.archive-count');if(!body)return;
    ready.then(function(data){
      body.replaceChildren();if(count)count.textContent='('+data.entries.length+'+)';
      var groups={};data.entries.forEach(function(entry,index){var d=new Date(entry.date),month=String(d.getMonth()+1).padStart(2,'0'),key=d.getFullYear()+'-'+month;if(!groups[key])groups[key]={year:d.getFullYear(),month:month,days:{}};var day=d.getDate();if(!groups[key].days[day])groups[key].days[day]=[];groups[key].days[day].push(index);});
      Object.keys(groups).sort().reverse().forEach(function(key){
        var group=groups[key],month=document.createElement('div');month.className='archive-month open';
        var header=document.createElement('div');header.className='archive-month-header';header.tabIndex=0;header.setAttribute('role','button');header.setAttribute('aria-expanded','true');
        var total=Object.values(group.days).reduce(function(n,items){return n+items.length;},0);
        header.innerHTML='<span class="archive-month-toggle">−</span><span>'+group.month+'/'+group.year+'</span><span class="archive-month-count">'+total+'</span>';
        function toggle(){month.classList.toggle('open');var open=month.classList.contains('open');header.querySelector('.archive-month-toggle').textContent=open?'−':'+';header.setAttribute('aria-expanded',String(open));}
        header.onclick=toggle;header.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}};
        var days=document.createElement('div');days.className='archive-days';
        Object.keys(group.days).map(Number).sort(function(a,b){return b-a;}).forEach(function(day){
          var index=group.days[day][0],entry=data.entries[index],row=document.createElement('div');row.className='archive-day';row.tabIndex=0;row.setAttribute('role','link');row.appendChild(document.createTextNode(group.month+'/'+String(day).padStart(2,'0')+' '));
          var preview=document.createElement('span');preview.style.cssText='font-weight:400;color:#999;font-size:10px;';preview.textContent=entry.body.split('\n')[0].substring(0,50)+'...';row.appendChild(preview);
          function go(){SiteNavigate('/journal.html?scrollTo='+encodeURIComponent(entry.id||'post-'+index));}row.onclick=go;row.onkeydown=function(e){if(e.key==='Enter')go();};days.appendChild(row);
        });
        month.append(header,days);body.appendChild(month);
      });
    }).catch(function(){body.textContent='Could not load the writing archive.';});
  }
  window.SiteWritingArchive={mount:mount};mount(document.getElementById('homeArchiveWidget'));
})();
