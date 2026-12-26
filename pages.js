/* Room tiles on guide pages. Reads ROOMS from rooms.js (synced from genesishaven.com). */
(()=>{const AREA={Beltline:'Downtown',Haysboro:'Chinook area'},AK={Beltline:'d',Haysboro:'c'};
const NAME={C:'Compact room',S:'Smart room',G:'Grande room',M:'Master room'},BED={C:'Twin bed',S:'Double bed',G:'More space',M:'Private washroom'};
const IMG=['c-d1','cb-d1','g-c1','g-d1','m-d1','s-d1','sb-d1'];
const up=document.querySelector('link[href*="pages.css"]').getAttribute('href').replace(/pages\.css.*/,'');
document.querySelectorAll('.rw').forEach(w=>{if(typeof ROOMS==='undefined')return w.remove();
 const area=w.dataset.area,types=w.dataset.types,g={};
 ROOMS.forEach(([k,a,p])=>{if(area&&a!==area)return;if(types&&!types.split(',').some(t=>k.startsWith(t)||(t==='b'&&k.includes('b'))||(t==='u'&&k.includes('u'))))return;
  const key=k[0]+(k.includes('b')?'b':'')+(k.includes('u')?'u':'')+'|'+a;(g[key]=g[key]||{k,a,min:p}).min=Math.min(g[key].min,p)});
 const list=Object.values(g).sort((x,y)=>x.min-y.min);if(!list.length)return w.remove();
 w.querySelector('.rwg').innerHTML=list.map(r=>{const t=r.k[0],im=[t.toLowerCase()+(r.k.includes('b')?'b':'')+'-'+AK[r.a]+'1',t.toLowerCase()+'-'+AK[r.a]+'1',t.toLowerCase()+'-d1'].find(x=>IMG.includes(x))||'g-d1';
  const extra=[r.k.includes('b')?'Balcony':'',r.k.includes('u')?'Lower level':''].filter(Boolean).join(' · ');
  return `<a class="rt" href="${up}#rooms"><img src="${up}gallery/${im}.webp" alt="" loading="lazy" width="720" height="480"><div><b>${NAME[t]||'Room'}</b><span>${AREA[r.a]||r.a} · ${BED[t]||''}${extra?' · '+extra:''}</span><em>from $${r.min} a week</em></div></a>`}).join('')});
})();
