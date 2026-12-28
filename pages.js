/* Room tiles on guide pages. Reads ROOMS from rooms.js (synced from genesishaven.com). */
(()=>{const AREA={Beltline:'Downtown',Haysboro:'Chinook area'},AK={Beltline:'d',Haysboro:'c'};
const NAME={C:'Compact room',S:'Smart room',G:'Grande room',M:'Master room'},BED={C:'Twin bed',S:'Double bed',G:'More space',M:'Private washroom'};
const IMG=['c-d1','cb-d1','g-d1','m-d1','s-d1','sb-d1'];
const up=document.querySelector('link[href*="pages.css"]').getAttribute('href').replace(/pages\.css.*/,'');
document.querySelectorAll('.rw').forEach(w=>{if(typeof ROOMS==='undefined')return w.remove();
 const area=w.dataset.area,types=w.dataset.types,g={};
 ROOMS.forEach(([k,a,p])=>{if(area&&a!==area)return;if(types&&!types.split(',').some(t=>k.startsWith(t)||(t==='b'&&k.includes('b'))||(t==='u'&&k.includes('u'))))return;
  const key=k[0]+(k.includes('b')?'b':'')+(k.includes('u')?'u':'')+'|'+a;(g[key]=g[key]||{k,a,min:p}).min=Math.min(g[key].min,p)});
 const list=Object.values(g).sort((x,y)=>x.min-y.min);if(!list.length)return w.remove();
 w.querySelector('.rwg').innerHTML=list.map(r=>{const t=r.k[0],im=[t.toLowerCase()+(r.k.includes('b')?'b':'')+'-'+AK[r.a]+'1',t.toLowerCase()+'-'+AK[r.a]+'1',t.toLowerCase()+'-d1'].find(x=>IMG.includes(x))||'g-d1';
  const extra=[r.k.includes('b')?'Balcony':'',''].filter(Boolean).join(' · ');
  return `<a class="rt" href="${up}#rooms"><img src="${up}gallery/${im}.webp" alt="" loading="lazy" width="720" height="480"><div><b>${r.k.includes('u')?'B - ':''}${NAME[t]||'Room'}</b><span>${AREA[r.a]||r.a} · ${BED[t]||''}${extra?' · '+extra:''}</span><em>from $${r.min} a week</em></div></a>`}).join('')});
})();
/* visit count, the same as cfg.js on the home page */
(()=>{const hit=k=>{let id,r='';try{id=sessionStorage.crv||=crypto.randomUUID()}catch{return}
  const u=new URLSearchParams(location.search);try{r=u.get('utm_source')||(u.has('fbclid')?'facebook':new URL(document.referrer).hostname)}catch{}if(r.endsWith('calgaryrooms.ca'))r='';
  fetch('https://calgaryrooms-admin.samuk-oguz.workers.dev'+'/hit',{method:'POST',keepalive:true,body:JSON.stringify({k,id,r,p:location.pathname,l:document.documentElement.lang})}).catch(()=>{})};
let seen;try{seen=sessionStorage.crh;sessionStorage.crh=1}catch{}hit(seen?'view':'visit');
document.addEventListener('click',e=>{if(e.target.closest('a[href*="wa.me"],a[href*="whatsapp.com"]'))hit('whatsapp')})})();
