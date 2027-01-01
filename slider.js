/* Calgary Rooms: moving room photos.
   Room view: soft crossfade with a slow camera drift, story-style progress, arrows, swipe, keys, synced thumbnails.
   Room cards: photos drift through the room's pictures on hover (or when the card is in view on phones). */
(function () {
  var tr = function (s) { return window.VD && VD.t ? VD.t(s) : s; };
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css = [
    'dialog .sl{position:relative;display:block;overflow:hidden;height:min(440px,50dvh);background:#0f1938;scroll-snap-type:none;isolation:isolate;touch-action:pan-y;cursor:grab}',
    'dialog .sl>img,dialog .sl>svg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transform:scale(1.12);filter:saturate(.7) blur(8px);transition:opacity 1.1s cubic-bezier(.4,0,.2,1),transform 1.5s cubic-bezier(.2,.7,.2,1),filter 1.1s ease}',
    'dialog .sl>.on{opacity:1;filter:none;transform:scale(1.04);z-index:1}',
    'dialog .sl>.on.kb{animation:crkb var(--d,6s) linear forwards}',
    'dialog .sl>.on.kb.alt{animation-name:crkb2}',
    '@keyframes crkb{from{transform:scale(1.04) translate(0,0)}to{transform:scale(1.15) translate(-2.4%,-1.4%)}}',
    '@keyframes crkb2{from{transform:scale(1.15) translate(2.2%,1.4%)}to{transform:scale(1.04) translate(0,0)}}',
    'dialog .sl::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(180deg,#0f193870 0,transparent 24%,transparent 68%,#0f19389e 100%)}',
    '.crbar{position:absolute;z-index:3;inset:16px 74px auto 18px;display:flex;gap:6px;pointer-events:none}',
    '.crbar i{flex:1;height:3px;border-radius:3px;background:#ffffff4d;overflow:hidden}',
    '.crbar i b{display:block;height:100%;width:0;background:#fff;border-radius:inherit}',
    '.crbar i.done b{width:100%}',
    '.crbar i.now b{animation:crfill var(--d,6s) linear forwards}',
    '.sl.paused .crbar i.now b,.sl.paused>.on.kb{animation-play-state:paused}',
    '@keyframes crfill{to{width:100%}}',
    '.crnav{position:absolute;z-index:3;top:50%;translate:0 -50%;width:48px;height:48px;padding:0;border-radius:50%;border:1px solid #ffffff70;background:#ffffff2b;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#fff;display:grid;place-items:center;cursor:pointer;opacity:0;transition:opacity .3s,transform .3s,background .3s}',
    '.crnav:hover{background:#ffffff59;transform:scale(1.08)}',
    '.sl:hover .crnav,.sl:focus-within .crnav{opacity:1}',
    '@media (hover:none){.crnav{opacity:.92;width:40px;height:40px}}',
    '.crprev{inset-inline-start:14px}.crnext{inset-inline-end:14px}',
    '[dir=rtl] .crnav svg{transform:scaleX(-1)}',
    '.crct{position:absolute;z-index:3;inset-block-end:16px;inset-inline-start:18px;color:#fff;font-size:13px;font-weight:600;line-height:1;letter-spacing:.12em;padding:8px 12px;border-radius:99px;background:#0f193866;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);pointer-events:none}',
    '.crct b{font-size:17px;letter-spacing:.04em}',
    '.th button{transition:transform .3s,border-color .3s,opacity .3s;opacity:.6}',
    '.th button:hover,.th button[aria-current=true]{opacity:1}',
    '.th button[aria-current=true]{transform:translateY(-3px)}',
    '.card .ph{position:relative;overflow:hidden}',
    '.card .ph>img:first-of-type{transition:transform 1.4s cubic-bezier(.2,.7,.2,1)}',
    '.card:hover .ph>img:first-of-type{transform:scale(1.06)}',
    '.card .ph .crl{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transform:scale(1.03);transition:opacity .9s ease,transform 4s ease-out}',
    '.card .ph .crl.on{opacity:1;transform:scale(1.1)}',
    '.crdots{position:absolute;z-index:2;inset-inline-start:50%;inset-block-end:12px;translate:-50% 0;display:flex;gap:5px;opacity:0;transition:opacity .3s;pointer-events:none}',
    '[dir=rtl] .crdots{translate:50% 0}',
    '.card:hover .crdots,.card.crin .crdots{opacity:1}',
    '.crdots s{width:6px;height:6px;border-radius:3px;background:#ffffff8c;transition:width .35s,background .35s}',
    '.crdots s.on{width:18px;background:#fff}',
    '@media (prefers-reduced-motion:reduce){dialog .sl>img,dialog .sl>svg{transition:opacity .4s;transform:none!important;animation:none!important;filter:none}.crbar i.now b{animation:none;width:100%}.card .ph img{transition:none;transform:none!important}}'
  ].join('\n');
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var D = 5600;
  var rtl = function () { return document.documentElement.dir === 'rtl'; };
  var chev = function (d) {
    return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (d ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7') + '"/></svg>';
  };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  function room(sl) {
    sl.dataset.cr = '1';
    var ims = [].filter.call(sl.children, function (e) { return e.matches('img,svg'); });
    var n = ims.length, i = -1, dlg = sl.closest('dialog');
    if (!n) return;
    sl.style.setProperty('--d', D + 'ms');
    ims.forEach(function (e) { if (e.tagName === 'IMG') { e.loading = 'eager'; e.decoding = 'async'; } });
    var bar, ct;
    if (n > 1) {
      bar = document.createElement('div');
      bar.className = 'crbar';
      bar.innerHTML = ims.map(function () { return '<i><b></b></i>'; }).join('');
      ct = document.createElement('div');
      ct.className = 'crct'; ct.dir = 'ltr';
      var pv = document.createElement('button'), nx = document.createElement('button');
      pv.type = nx.type = 'button';
      pv.className = 'crnav crprev'; pv.setAttribute('aria-label', tr('Previous photo')); pv.innerHTML = chev(0);
      nx.className = 'crnav crnext'; nx.setAttribute('aria-label', tr('Next photo')); nx.innerHTML = chev(1);
      pv.onclick = function (e) { e.stopPropagation(); show(i - 1); };
      nx.onclick = function (e) { e.stopPropagation(); show(i + 1); };
      sl.append(bar, ct, pv, nx);
      bar.addEventListener('animationend', function (e) { if (e.animationName === 'crfill' && dlg && dlg.open) show(i + 1); });
      sl.addEventListener('mouseenter', function () { sl.classList.add('paused'); });
      sl.addEventListener('mouseleave', function () { sl.classList.remove('paused'); });
      var x0 = null;
      sl.addEventListener('pointerdown', function (e) { x0 = e.clientX; sl.classList.add('paused'); });
      var up = function (e) {
        if (x0 === null) return;
        var dx = e.clientX - x0; x0 = null;
        if (e.pointerType !== 'mouse') sl.classList.remove('paused');
        if (Math.abs(dx) > 40) show(i + ((dx < 0) !== rtl() ? 1 : -1));
      };
      sl.addEventListener('pointerup', up);
      sl.addEventListener('pointercancel', function () { x0 = null; sl.classList.remove('paused'); });
      if (dlg) {
        dlg.addEventListener('keydown', function (e) {
          if (!sl.isConnected) return;
          if (e.key === 'ArrowRight') show(i + (rtl() ? -1 : 1));
          else if (e.key === 'ArrowLeft') show(i + (rtl() ? 1 : -1));
        });
        dlg.addEventListener('click', function (e) {
          var k = e.target.closest('[data-k]');
          if (k && sl.isConnected) show(+k.dataset.k);
        }, true);
      }
    }
    function show(k) {
      k = (k % n + n) % n;
      ims.forEach(function (e, j) { e.classList.toggle('on', j === k); e.classList.remove('kb', 'alt'); });
      void ims[k].getBoundingClientRect();
      if (!RM && n > 1) { ims[k].classList.add('kb'); if (k % 2) ims[k].classList.add('alt'); }
      if (bar) {
        [].forEach.call(bar.children, function (s, j) {
          s.className = j < k ? 'done' : '';
          if (j === k) { s.innerHTML = '<b></b>'; s.className = RM ? 'done' : 'now'; }
        });
        ct.innerHTML = '<b>' + pad(k + 1) + '</b> / ' + pad(n);
      }
      if (dlg) [].forEach.call(dlg.querySelectorAll('[data-k]'), function (b) {
        var on = +b.dataset.k === k;
        b.setAttribute('aria-current', on);
        if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollTo({left: b.offsetLeft - b.parentNode.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth'});
      });
      i = k;
    }
    show(0);
  }

  var touch = matchMedia('(hover: none)').matches;
  var io = touch && !RM && 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { var c = e.target._cr; if (c) (e.isIntersecting ? c.start : c.stop)(); });
  }, {threshold: 0.75}) : null;

  function card(ph) {
    ph.dataset.cr = '1';
    var ps = (ph.dataset.p || '').split('|').filter(Boolean);
    var base = ph.querySelector('img');
    if (RM || ps.length < 2 || !base) return;
    var c = ph.closest('.card') || ph, layers = [], j = 0, tm = 0;
    var dots = document.createElement('span');
    dots.className = 'crdots';
    dots.innerHTML = ps.map(function (_, k) { return '<s' + (k ? '' : ' class="on"') + '></s>'; }).join('');
    ph.appendChild(dots);
    var lay = function (k) {
      if (!k || layers[k]) return layers[k];
      var im = new Image();
      im.className = 'crl'; im.alt = ''; im.decoding = 'async'; im.src = ps[k];
      (layers[k - 1] || base).after(im);
      return (layers[k] = im);
    };
    var set = function (k) {
      layers.forEach(function (l, x) { if (l) l.classList.toggle('on', x === k); });
      [].forEach.call(dots.children, function (d, x) { d.className = x === k ? 'on' : ''; });
      j = k;
    };
    var start = function () {
      if (tm) return;
      for (var k = 1; k < ps.length; k++) lay(k);
      c.classList.add('crin');
      tm = setInterval(function () { set((j + 1) % ps.length); }, 1800);
      setTimeout(function () { if (tm && j === 0) set(1); }, 350);
    };
    var stop = function () { clearInterval(tm); tm = 0; c.classList.remove('crin'); set(0); };
    if (io) { c._cr = {start: start, stop: stop}; io.observe(c); }
    else { c.addEventListener('mouseenter', start); c.addEventListener('mouseleave', stop); }
  }

  var scan = function () {
    [].forEach.call(document.querySelectorAll('dialog .sl:not([data-cr])'), room);
    [].forEach.call(document.querySelectorAll('.card .ph[data-p]:not([data-cr])'), card);
  };
  new MutationObserver(scan).observe(document.body, {childList: true, subtree: true});
  scan();
})();
