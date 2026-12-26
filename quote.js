// "Find my room": a tab that stays at the side of every page, and a small card that comes by every 3 minutes.
// Prices come from rooms.js. The request goes out by WhatsApp, text or email, nothing is stored here.
{
const EVERY=180,IX={fr:0,es:1,zh:2,ar:3,ru:4,uk:5},lg=()=>document.documentElement.lang.slice(0,2),t=s=>lg() in IX?(DICT[s]?.[IX[lg()]]??s):s;
const AREAS={Beltline:'Downtown',Haysboro:'Chinook area'},KIND={C:'Compact, twin bed',S:'Smart, double bed',G:'Grande, more space',M:'Master, private washroom'};
const el=(tag,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;return e};
let st={s:0,no:0,sent:0};try{st={...st,...JSON.parse(sessionStorage.crq||'{}')}}catch{}
const keep=()=>{try{sessionStorage.crq=JSON.stringify(st)}catch{}};
const css=el('style');css.textContent=`
.qt{position:fixed;inset-block-start:50%;inset-inline-end:0;z-index:18;translate:0 -50%;border:0;padding:18px 11px;min-width:46px;border-radius:16px 0 0 16px;background:linear-gradient(180deg,#d62a90,#b80f70);color:#fff;font-weight:700;font-size:16px;line-height:1.2;box-shadow:0 8px 22px #c4127a4d;transition:padding .2s}
.qt span{writing-mode:vertical-rl;rotate:180deg;display:block;white-space:nowrap}.qt:hover{padding-inline-end:17px}[dir=rtl] .qt{border-radius:0 16px 16px 0}[dir=rtl] .qt span{rotate:none}
.qp{position:fixed;inset-block-start:50%;inset-inline-end:62px;z-index:22;translate:0 -50%;width:min(360px,calc(100vw - 32px));max-height:calc(100dvh - 24px);overflow-y:auto;padding:20px;border-radius:26px;background:#fff;color:#16224a;box-shadow:0 0 0 1px #16224a14,0 24px 64px #16224a40;animation:qp .35s cubic-bezier(.2,.8,.3,1)}
@keyframes qp{from{opacity:0;transform:translateX(24px)}}[dir=rtl] .qp{animation-name:qr}@keyframes qr{from{opacity:0;transform:translateX(-24px)}}
.qp.tz{inset-block:auto max(18px,env(safe-area-inset-bottom));translate:none;inset-inline-end:62px;width:min(330px,calc(100vw - 32px))}
.qp h2{font-size:22px;margin:0;padding-inline-end:44px}.qp .hd{display:flex;gap:12px;align-items:center}.qp .hd img{width:44px;height:44px;border-radius:50%;flex:none}
.qp .x{position:absolute;inset-block-start:10px;inset-inline-end:10px;width:44px;height:44px;border:0;border-radius:50%;background:none;display:grid;place-items:center}
.qp p{font-size:16px;line-height:1.45;margin-top:10px}.qp form{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px}.qp label{display:grid;gap:4px;font-weight:650;font-size:15px}.qp .f{grid-column:1/-1}
.qp select,.qp input[type=date]{width:100%;min-height:46px;border:1px solid #16224a33;border-radius:14px;background:#fff;padding:6px 11px;font-size:16px;font-weight:450}
.qe{grid-column:1/-1;background:#fbe4f0;border-radius:18px;padding:13px 16px}.qe b{display:block;font-size:26px;letter-spacing:-.02em;line-height:1.2}.qe b small{font-size:15px;font-weight:600;letter-spacing:0}.qe span{font-size:15px}
.qp .n{font-size:14px;color:#4c5878;margin:0}.qp .go{grid-column:1/-1;display:flex;gap:8px}.qp .go .b{flex:1 1 auto;min-height:46px;padding:6px 14px;font-size:16px}.qp .tb{display:flex;gap:8px;margin-top:14px}.qp .tb .b{flex:1;min-height:44px;padding:6px 14px;font-size:16px}
@media(max-width:620px){.qt{padding:14px 6px;min-width:34px;font-size:15px;border-radius:13px 0 0 13px}[dir=rtl] .qt{border-radius:0 13px 13px 0}.qp,.qp.tz{inset-block:auto max(12px,env(safe-area-inset-bottom));inset-inline:12px;translate:none;width:auto}@keyframes qp{from{opacity:0;transform:translateY(24px)}}@keyframes qr{from{opacity:0;transform:translateY(24px)}}}
body:has(.cb:not([hidden])) .qp.tz{inset-block-end:90px}@media print{.qt,.qp{display:none}}`;document.head.append(css);
const base=document.querySelector('script[src*="quote.js"]').src.replace(/quote\.js.*/,'');
const tab=el('button','qt'),ts=el('span');tab.type='button';tab.append(ts);tab.setAttribute('aria-expanded','false');
const box=el('section','qp');box.hidden=true;box.setAttribute('role','dialog');document.body.append(tab,box);
const v={a:'',k:'',d:'',w:false};
const X='<button type="button" class="x"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
const head=()=>`${X}<div class="hd"><img src="${base}icon.svg?v=2" alt=""><h2>${t('Find my room')}</h2></div>`;
const match=()=>ROOMS.filter(r=>(!v.a||(AREAS[r[1]]||r[1])==v.a)&&(!v.k||r[0][0]==v.k)).map(r=>r[2]);
const text=()=>{const p=match(),lo=Math.min(...p),hi=Math.max(...p);return ['Hi, I am looking for a room.','Area: '+(v.a||'any'),'Room: '+(v.k?KIND[v.k]:'any'),v.d&&'Move-in date: '+v.d,v.w&&'I want a women-only apartment.',p.length&&'Price I saw on calgaryrooms.ca: $'+lo+(hi>lo?' to $'+hi:'')+' a week'].filter(Boolean).join('\n')};
const update=()=>{const p=match(),e=box.querySelector('.qe');if(!e)return;const lo=Math.min(...p),hi=Math.max(...p),m=(x,y)=>`<bdi dir="ltr">$${x}${y>x?' - $'+y:''}</bdi>`;
e.innerHTML=p.length?`<span>${t('Your estimate')}</span><b>${m(lo,hi)} <small>${t('a week')}</small></b><span>${m(lo*4,hi*4)} ${t('for 4 weeks')}</span>`:`<span>${t('No room like this right now. Send it to us and we will look for you.')}</span>`;
const q=encodeURIComponent(text()),n=SITE.phone.replace(/\D/g,''),[a,b,c]=box.querySelectorAll('.go a');a.href='https://wa.me/'+n+'?text='+q;b.href='sms:+'+n+'?&body='+q;c.href='mailto:'+SITE.email+'?subject='+encodeURIComponent('Looking for a room, Calgary Rooms')+'&body='+q};
const form=()=>{const o=(x,s,y)=>`<option value="${x}"${x==y?' selected':''}>${t(s)}</option>`,areas=[...new Set(ROOMS.map(r=>AREAS[r[1]]||r[1]))];box.className='qp';
box.innerHTML=head()+`<form><label><span>${t('Area')}</span><select name="a">${o('','All areas',v.a)}${areas.map(a=>o(a,a,v.a)).join('')}</select></label><label><span>${t('Move-in date')}</span><input type="date" name="d" value="${v.d}"></label><label class="f"><span>${t('Room')}</span><select name="k">${o('','Any room',v.k)}${Object.keys(KIND).map(k=>o(k,KIND[k],v.k)).join('')}</select></label><label class="ck f"><input type="checkbox" name="w"${v.w?' checked':''}><span>${t('I want a women-only apartment')}</span></label><div class="qe" aria-live="polite"></div><p class="n f">${t('Deposit and a one-time service fee are extra. Our team confirms the final price and dates.')}</p><div class="go"><a class="b p" target="_blank" rel="noopener">WhatsApp</a><a class="b">${t('Text')}</a><a class="b">${t('Email')}</a></div></form>`;
const f=box.querySelector('form');f.oninput=()=>{v.a=f.a.value;v.k=f.k.value;v.d=f.d.value;v.w=f.w.checked;update()};f.onsubmit=e=>e.preventDefault();f.querySelectorAll('.go a').forEach(a=>a.onclick=()=>{st.sent=1;keep()});update();wire()};
const teaser=()=>{box.className='qp tz';box.innerHTML=head()+`<p>${t('Pick a few things and see your price right away.')}</p><div class="tb"><button type="button" class="b p y">${t('See my price')}</button><button type="button" class="b z">${t('Not now')}</button></div>`;box.querySelector('.y').onclick=()=>{form();box.querySelector('select').focus()};box.querySelector('.z').onclick=()=>shut(true);wire()};
const wire=()=>{const x=box.querySelector('.x');x.setAttribute('aria-label',t('Close'));x.onclick=()=>shut(box.classList.contains('tz'))};
const show=k=>{k();box.hidden=false;tab.hidden=k==form&&innerWidth<=620;tab.setAttribute('aria-expanded','true');st.s=0;keep()};
const shut=no=>{const had=box.contains(document.activeElement);box.hidden=true;tab.hidden=false;tab.setAttribute('aria-expanded','false');if(no)st.no++;st.s=0;keep();if(had)tab.focus()};
tab.onclick=()=>!box.hidden&&!box.classList.contains('tz')?shut():(show(form),box.querySelector('select').focus());
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!box.hidden)shut(box.classList.contains('tz'))});
/* the card waits while someone types, chats or fills in the tour form, and stops after a request or three times "not now" */
const busy=()=>{const a=document.activeElement,c=document.querySelector('.cp'),f=document.getElementById('lead')?.getBoundingClientRect();return a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||c&&!c.hidden||f&&f.top<innerHeight*.7&&f.bottom>innerHeight*.3};
setInterval(()=>{if(document.hidden||!box.hidden||st.sent||st.no>=3)return;st.s++;if(st.s%5==0)keep();if(st.s>=EVERY&&!busy())show(teaser)},1000);
const words=()=>{ts.textContent=t('Find my room');box.setAttribute('aria-label',t('Find my room'));if(!box.hidden)box.classList.contains('tz')?teaser():form()};
new MutationObserver(words).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});words();
}
