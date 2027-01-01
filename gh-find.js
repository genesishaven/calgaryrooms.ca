/* "Find my room" tab and card */
(function(){
if(window.ghQuote||/^\/(admin|user|login|register|password|booking|lease|gateway|email|verify)(\/|$)/.test(location.pathname))return;window.ghQuote=1;
var EVERY=180,WA='15872000601',TX=window.GH_SMS||WA,MAIL='booking@genesishaven.com',R=[],D=document,K='ghq';
var KIND={C:'Compact, twin bed',S:'Smart, double bed',G:'Grande, more space',M:'Master, private toilet'};
var st={s:0,no:0,sent:0};try{var o=JSON.parse(sessionStorage.getItem(K)||'{}');for(var k in o)st[k]=o[k]}catch(e){}
function keep(){try{sessionStorage.setItem(K,JSON.stringify(st))}catch(e){}}
var css=D.createElement('style');css.textContent=
'.ghq-t{position:fixed;top:50%;right:0;z-index:990;transform:translateY(-50%);border:0;padding:18px 11px;min-width:46px;border-radius:16px 0 0 16px;background:linear-gradient(180deg,#5fe0f2,#1fbdd9);color:#14213d;font:700 16px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 8px 22px rgba(20,33,61,.22);cursor:pointer;transition:padding .2s}'+
'.ghq-t span{writing-mode:vertical-rl;transform:rotate(180deg);display:block;white-space:nowrap}.ghq-t:hover{padding-right:17px}.ghq-t:focus-visible,.ghq-c button:focus-visible,.ghq-c a:focus-visible{outline:3px solid #14213d;outline-offset:2px}'+
'.ghq-c{position:fixed;top:50%;right:62px;z-index:995;transform:translateY(-50%);width:min(350px,calc(100vw - 32px));max-height:calc(100vh - 24px);overflow:auto;padding:20px;border-radius:28px;background:rgba(255,255,255,.88);-webkit-backdrop-filter:blur(26px) saturate(180%);backdrop-filter:blur(26px) saturate(180%);color:#14213d;font:400 16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;box-shadow:inset 0 0 0 1px rgba(255,255,255,.9),0 0 0 1px rgba(20,33,61,.07),0 24px 60px rgba(20,33,61,.26);opacity:0;transition:opacity .3s}'+
'.ghq-c,.ghq-c *,.ghq-t{box-sizing:border-box}.ghq-g label{min-width:0}'+
'.ghq-c.on{opacity:1}.ghq-c[hidden],.ghq-t[hidden]{display:none}.ghq-c.z{top:auto;bottom:18px;transform:none;width:min(320px,calc(100vw - 32px))}'+
'.ghq-c h2{font-size:21px;line-height:1.25;font-weight:700;margin:0;padding-right:40px;color:#14213d}.ghq-c p{margin:8px 0 0;color:#33405f;font-size:15px}'+
'.ghq-x{position:absolute;top:10px;right:10px;width:44px;height:44px;border:0;background:none;color:#14213d;font-size:24px;line-height:1;cursor:pointer}'+
'.ghq-g{display:grid;grid-template-columns:1fr 1fr;gap:11px;margin-top:14px}.ghq-g label{display:block;margin:0;font-weight:600;font-size:14px;color:#14213d}.ghq-g .f{grid-column:1/-1}'+
'.ghq-g select,.ghq-g input[type=date]{display:block;width:100%;height:46px;margin-top:4px;padding:6px 10px;border:1px solid rgba(20,33,61,.22);border-radius:14px;background:#fff;color:#14213d;font-size:16px;font-weight:400;-webkit-appearance:auto;appearance:auto}'+
'.ghq-g .k{display:flex;align-items:center;gap:9px;font-size:15px}.ghq-g .k input{width:20px;height:20px;flex:none;margin:0}'+
'.ghq-e{grid-column:1/-1;border-radius:18px;padding:11px 15px;background:rgba(31,189,217,.16);font-size:14px}.ghq-e b{display:block;font-size:24px;line-height:1.25}.ghq-e b small{font-size:15px;font-weight:600}'+
'.ghq-b{display:flex;gap:8px;margin-top:14px}.ghq-b>*{flex:1;display:flex;align-items:center;justify-content:center;min-height:46px;padding:6px 10px;border-radius:999px;border:0;background:rgba(20,33,61,.08);color:#14213d!important;font-weight:600;font-size:15px;text-decoration:none!important;cursor:pointer}.ghq-b .p{background:linear-gradient(180deg,#5fe0f2,#1fbdd9);flex:1.4}'+
'.ghq-n{font-size:13px!important;color:#4a5673!important}'+
'@media(max-width:620px){.ghq-t{padding:14px 7px;min-width:36px;font-size:14px;border-radius:13px 0 0 13px}.ghq-c,.ghq-c.z{top:auto;bottom:max(12px,env(safe-area-inset-bottom));left:12px;right:12px;width:auto;transform:none}}@media print{.ghq-t,.ghq-c{display:none}}@media(prefers-reduced-motion:reduce){.ghq-t,.ghq-c{transition:none}}';
D.head.appendChild(css);
var tab=D.createElement('button');tab.type='button';tab.className='ghq-t';tab.innerHTML='<span>Find my room</span>';tab.setAttribute('aria-expanded','false');
var box=D.createElement('section');box.className='ghq-c';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-label','Find my room');
D.body.appendChild(tab);D.body.appendChild(box);
var v={a:'',k:'',d:'',w:false},X='<button type="button" class="ghq-x" aria-label="Close">&times;</button>';
function $(q){return box.querySelector(q)}
function match(){var t=new Date();t.setDate(t.getDate()+60);var lim=v.d||t.toISOString().slice(0,10);return R.filter(function(r){return(!r.d||r.d<=lim)&&(!v.a||r.a===v.a)&&(!v.k||r.k===v.k)}).map(function(r){return r.p})}
function update(){var p=match(),e=$('.ghq-e');if(!e)return;var lo=Math.min.apply(0,p),hi=Math.max.apply(0,p),pr=p.length?'$'+lo+(hi>lo?' \u2013 $'+hi:''):'';
e.innerHTML=pr?'Your estimate<b>'+pr+' <small>a week</small></b>':'Send us your choice and we will reply with a price.';
var m=['Hi, I am looking for a room.','Area: '+(v.a||'any'),'Room: '+(v.k?KIND[v.k]:'any')];if(v.d)m.push('Move-in date: '+v.d);if(v.w)m.push('I would like a female-only apartment.');if(pr)m.push('Price I saw on genesishaven.com: '+pr+' a week');
var q=encodeURIComponent(m.join('\n')),a=box.querySelectorAll('.ghq-b a');a[0].href='https://wa.me/'+WA+'?text='+q;a[1].href='sms:+'+TX+'?&body='+q;a[2].href='mailto:'+MAIL+'?subject='+encodeURIComponent('Looking for a room')+'&body='+q}
function opts(list,cur){return list.map(function(x){return'<option value="'+x[0]+'"'+(x[0]===cur?' selected':'')+'>'+x[1]+'</option>'}).join('')}
function form(){var A=[],i;for(i=0;i<R.length;i++)if(A.indexOf(R[i].a)<0)A.push(R[i].a);
box.className='ghq-c';box.innerHTML=X+'<h2>Find my room</h2><div class="ghq-g"><label>Area<select name="a">'+opts([['','All areas']].concat(A.map(function(a){return[a,a]})),v.a)+'</select></label><label>Move-in date<input type="date" name="d" value="'+v.d+'"></label><label class="f">Room<select name="k">'+opts([['','Any room']].concat(Object.keys(KIND).map(function(k){return[k,KIND[k]]})),v.k)+'</select></label><label class="k f"><input type="checkbox" name="w"'+(v.w?' checked':'')+'>I am a woman and want a female-only apartment</label><div class="ghq-e" aria-live="polite"></div></div><p class="ghq-n">Deposit and a one-time service fee are extra. Our team confirms the final price and dates.</p><div class="ghq-b"><a class="p" target="_blank" rel="noopener">WhatsApp</a><a>Text</a><a>Email</a></div>';
$('.ghq-g').oninput=function(){v.a=$('[name=a]').value;v.k=$('[name=k]').value;v.d=$('[name=d]').value;v.w=$('[name=w]').checked;update()};
[].forEach.call(box.querySelectorAll('.ghq-b a'),function(a){a.onclick=function(){st.sent=1;keep()}});update();$('.ghq-x').onclick=function(){hide()}}
function tease(){box.className='ghq-c z';box.innerHTML=X+'<h2>Looking for a room?</h2><p>Pick a few things and see your price right away.</p><div class="ghq-b"><button type="button" class="p">See my price</button><button type="button">Not now</button></div>';
var b=box.querySelectorAll('.ghq-b button');b[0].onclick=function(){show(form);$('select').focus()};b[1].onclick=$('.ghq-x').onclick=function(){hide(1)}}
function show(f){f();box.hidden=false;requestAnimationFrame(function(){requestAnimationFrame(function(){box.classList.add('on')})});tab.setAttribute('aria-expanded','true');tab.hidden=f===form&&innerWidth<=620;st.s=0;keep()}
function hide(no){var had=box.contains(D.activeElement);box.hidden=true;box.classList.remove('on');tab.hidden=false;tab.setAttribute('aria-expanded','false');if(no)st.no++;st.s=0;keep();if(had)tab.focus()}
function isTease(){return box.classList.contains('z')}
tab.onclick=function(){if(!box.hidden&&!isTease())hide();else{show(form);$('select').focus()}};
D.addEventListener('keydown',function(e){if(e.key==='Escape'&&!box.hidden)hide(isTease()?1:0)});
function busy(){var a=D.activeElement;return a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||D.querySelector('.modal.show')}
setInterval(function(){if(D.hidden||!box.hidden||st.sent||st.no>=3)return;st.s++;if(st.s%5===0)keep();if(st.s>=EVERY&&!busy())show(tease)},1000);
/* weekly prices: the room list that is copied from this site; without it the card still works, with no estimate */
if(window.GHN&&GHN.rooms){R=GHN.rooms.map(function(r){return{k:r.kind,a:r.area,p:r.price,d:r.from}})}else fetch('https://calgaryrooms.ca/tab.js').then(function(r){return r.ok?r.text():''}).then(function(t){var m,re=/^\["([CSGM])[bu]*","([A-Za-z .'-]{2,40})",(\d{2,4}),"([\d-]*)"/gm;while(m=re.exec(t))R.push({k:m[1],a:m[2],p:+m[3],d:m[4]});if(!box.hidden&&!isTease())form()}).catch(function(){});
})();

/* genesishaven.com only: rooms that are not offered on the public site (owner, Dec 27, 2026). They stay as they are in the admin panel. */
(function(){
if(!/genesishaven\.com$/.test(location.hostname)||/^\/(admin|user)(\/|$)/.test(location.pathname))return;
var H=['b-smart-haven-calgary', 'smart-loyal-calgary', 'smart-haven-calgary-3', 'compact-haven-downtown-calgary', 'grande-haven-compact-haven-calgary', 'compact-haven-calgary-8', 'compact-haven-calgary-9'],D=document;function slug(h){var m=/\/space\/([a-z0-9-]+)/.exec(h||'');return m?m[1]:''}
/* a hidden room opens only with its private link (?k=...). Only the fingerprint of each key is here, not the key. Google is told to forget these pages. */
var P={'b-smart-haven-calgary':'5c0a44767a4f48ab4d438f93271648b98431c9b36e7ae7bece8420080c98d5e6','smart-loyal-calgary':'6a3e24cf35dfe14256ad25100606bcd57d08bb5be05eb08915065af4da5cd456','smart-haven-calgary-3':'060b113f01f6798fa937f83b209b87d1d03a37296c74973ddffe368ad2c1ffb7','compact-haven-downtown-calgary':'895904aee048f451a6d4ab27dd969bcf748fa8f338d49bb5f7def1012eca140e','grande-haven-compact-haven-calgary':'8b2a46493e0362596a0395981bf3fe19bcc5fc7effc9fe3904d382406858a830','compact-haven-calgary-8':'bb5df6f7907d0b1acb41b3f26bef15ca277e9922f1ad68c603044e8b1db2e5a4','compact-haven-calgary-9':'6ef59d5dec6a3adc397921b01915af8e4bdf2658c8ee7bacb019508b9eba1be5'},me=slug(location.pathname);
if(H.indexOf(me)>=0&&!D.querySelector('a[href*="/admin"]')){
var mt=D.createElement('meta');mt.name='robots';mt.content='noindex,nofollow,noarchive';D.head.appendChild(mt);
var k=(/[?&]k=([a-z0-9]{6,40})/.exec(location.search)||[])[1],go=function(){location.replace('/space')};
if(!k||!window.crypto||!crypto.subtle){go();return}
D.documentElement.style.visibility='hidden';
crypto.subtle.digest('SHA-256',new TextEncoder().encode(k)).then(function(b){var h=[].map.call(new Uint8Array(b),function(x){return('0'+x.toString(16)).slice(-2)}).join('');if(h===P[me])D.documentElement.style.visibility='';else go()},go)}
function clean(){[].forEach.call(D.querySelectorAll('a[href*="/space/"]'),function(a){if(H.indexOf(slug(a.getAttribute('href')))<0)return;var c=a.closest('.owl-item')||a.closest('[class*="col-"]')||a.closest('.item-loop');if(c&&c.querySelectorAll('h3').length<2)c.style.display='none'});
[].forEach.call(D.querySelectorAll('li'),function(l){if(!l.querySelector('ul')&&/^\s*basement/i.test(l.textContent)&&l.querySelector('a[href*="/space"]'))l.style.display='none'})}
clean();new MutationObserver(function(){clearTimeout(clean.t);clean.t=setTimeout(clean,60)}).observe(D.body,{childList:true,subtree:true});
})();

/* The company number is a WhatsApp line only (owner, Dec 29, 2026): wherever the live site shows it as a phone number, it says WhatsApp and opens WhatsApp */
(function(){
function go(){[].forEach.call(document.querySelectorAll('a[href^="tel:"]'),function(a){
if(a.getAttribute('href').replace(/\D/g,'').slice(-10)!=='5872000601')return;
a.href='https://wa.me/15872000601';a.target='_blank';a.rel='noopener';
var li=a.closest('li'),s=li&&li.querySelector('small'),i=li&&li.querySelector('i.fa-phone');if(s&&/^\s*phone\s*$/i.test(s.textContent))s.textContent='WhatsApp';
if(i){i.className='fa fa-whatsapp';i.style.color='#12904b'}})}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',go):go()})();

/* Visitors of the live genesishaven.com, counted in the same panel as calgaryrooms.ca (owner, Jan 1, 2027: "for both sites"): which page, from which site, and if WhatsApp was pressed.
   No cookie and no IP address is kept. Nothing on pages for tenants or our team. Goes away with this file at the switch-over, the new site counts by itself. */
(function(){
if(!/(^|\.)genesishaven\.com$/.test(location.hostname)||navigator.webdriver||/^\/(admin|user|login|logout|register|password|booking|lease|gateway|email|verify|install|vendor)(\/|$)/.test(location.pathname)||window.ghSeen)return;window.ghSeen=1;
var S,id;try{S=sessionStorage;id=S.crv||(S.crv=crypto.randomUUID())}catch(e){return}
var q=new URLSearchParams(location.search),r='';try{r=q.get('utm_source')||(q.has('fbclid')?'facebook':new URL(document.referrer).hostname)}catch(e){}if(/(^|\.)genesishaven\.com$/.test(r))r='';
function hit(k){fetch('https://calgaryrooms-admin.samuk-oguz.workers.dev/hit',{method:'POST',keepalive:true,mode:'no-cors',body:JSON.stringify({k:k,id:id,r:r,p:location.pathname.replace(/[^\w\-\/.]/g,''),l:document.documentElement.lang||'en'})}).catch(function(){})}
var seen=S.crh;S.crh=1;hit(seen?'view':'visit');
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="wa.me/"],a[href*="whatsapp.com/send"]');if(a)hit('whatsapp')},true);
})();
