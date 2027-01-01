/* Room tiles on guide pages. Reads ROOMS from rooms.js (synced from genesishaven.com). */
(()=>{
const NAME={C:'Compact Haven',S:'Smart Haven',G:'Grande Haven',M:'Master Bedroom'},BED={C:'Twin bed',S:'Double bed',G:'More space',M:'Private toilet'};
const up=document.querySelector('link[href*="pages.css"]').getAttribute('href').replace(/pages\.css.*/,'');
const today=new Date(Date.now()-216e5).toISOString().slice(0,10),day=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-CA',{month:'short',day:'numeric',timeZone:'UTC',...(d.slice(0,4)===today.slice(0,4)?{}:{year:'numeric'})});
document.querySelectorAll('.rw').forEach(w=>{if(typeof ROOMS==='undefined')return w.remove();
 const area=w.dataset.area,types=w.dataset.types,max=+w.dataset.max||99,g={};
 ROOMS.forEach(([k,a,p,d,,,ph])=>{if(area&&a!==area)return;if(types&&!types.split(',').some(t=>k.startsWith(t)||(t==='b'&&k.includes('b'))||(t==='u'&&k.includes('u'))))return;
  const key=k[0]+(k.includes('b')?'b':'')+'|'+a,r=g[key]=g[key]||{k,a,min:p,d,ph:(ph||[])[0]};r.min=Math.min(r.min,p);if(d&&(!r.d||d<r.d))r.d=d});
 let list=Object.values(g);if(max<99)list=list.sort((x,y)=>(x.d||'9').localeCompare(y.d||'9')).slice(0,max);else list.sort((x,y)=>x.min-y.min);if(!list.length)return w.remove();
 w.querySelector('.rwg').innerHTML=list.map(r=>{const t=r.k[0],now=r.d&&r.d<=today;
  return `<a class="rt" href="${up}#rooms"><img src="${/^https/.test(r.ph)?r.ph:up+(r.ph||'gallery/g-d5.webp')}" alt="" loading="lazy" width="720" height="480">${r.d?`<i${now?' class="now"':''}>${now?'Available now':'Available by '+day(r.d)}</i>`:''}<div><b>${NAME[t]||'Room'}${r.k.includes('b')?' With Balcony':''}</b><span>${r.a} · ${BED[t]||''}</span><em>from $${r.min} a week</em></div></a>`}).join('')});
/* menu on a phone, pages about dates that have passed */
const top=document.querySelector('.top'),menu=top&&top.querySelector('.mnu');if(menu){const set=o=>{top.classList.toggle('open',o);menu.setAttribute('aria-expanded',o)};menu.onclick=()=>set(!top.classList.contains('open'));document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});document.addEventListener('click',e=>{if(!top.contains(e.target))set(false)})}
/* phone: the two buttons step aside while somebody reads on, and come back with the first move up */
const fl=document.querySelector('.fl');let was=scrollY;if(fl)addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-was)<8)return;fl.classList.toggle('dn',y>was&&y>200&&innerWidth<=620&&y+innerHeight<document.documentElement.scrollHeight-40);was=y},{passive:true});
document.querySelectorAll('[data-until]').forEach(e=>{if(e.dataset.until<today)e.hidden=false});
/* list of articles: topics, search, more */
const find=document.querySelector('.find');if(find){const cards=[...document.querySelectorAll('.grid.all .card')],word=find.querySelector('input'),chips=[...find.querySelectorAll('button')],more=document.querySelector('.more'),none=document.querySelector('.none'),flat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const text=cards.map(c=>flat(c.textContent));let cat=new URLSearchParams(location.search).get('c')||'',step=24;if(!chips.some(c=>c.dataset.c===cat))cat='';
 const show=()=>{const q=flat(word.value).split(/\s+/).filter(Boolean);let n=0;cards.forEach((c,i)=>{const ok=(!cat||c.dataset.c===cat)&&q.every(x=>text[i].includes(x));c.hidden=!ok||++n>step});more.hidden=n<=step;none.hidden=n>0;chips.forEach(c=>c.setAttribute('aria-pressed',c.dataset.c===cat))};
 find.onclick=e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.c;step=24;show();try{history.replaceState(null,'',cat?'?c='+encodeURIComponent(cat):location.pathname)}catch{}};
 word.oninput=()=>{step=24;show()};more.onclick=()=>{const at=step;step+=24;show();const next=cards.filter(c=>!c.hidden)[at];if(next)next.focus({preventScroll:true})};find.hidden=false;show();const on=chips.find(c=>c.dataset.c===cat);if(cat)on.parentNode.scrollLeft=on.offsetLeft-40}
})();
/* visit count, the same as cfg.js on the home page */
(()=>{const hit=k=>{let id,r='';try{id=sessionStorage.crv||=crypto.randomUUID()}catch{return}
  const u=new URLSearchParams(location.search);try{r=u.get('utm_source')||(u.has('fbclid')?'facebook':new URL(document.referrer).hostname)}catch{}if(r.endsWith('calgaryrooms.ca'))r='';
  fetch('https://calgaryrooms-admin.samuk-oguz.workers.dev'+'/hit',{method:'POST',keepalive:true,body:JSON.stringify({k,id,r,p:location.pathname,l:document.documentElement.lang})}).catch(()=>{})};
let seen;try{seen=sessionStorage.crh;sessionStorage.crh=1}catch{}hit(seen?'view':'visit');
document.addEventListener('click',e=>{if(e.target.closest('a[href*="wa.me"],a[href*="whatsapp.com"]'))hit('whatsapp')})})();
