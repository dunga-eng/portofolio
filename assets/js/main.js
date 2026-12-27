(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  requestAnimationFrame(function () { document.documentElement.classList.add('ready'); });
  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* header: solid after the top, mobile menu, active link */
  var top = $('.top'), menu = $('.menu'), list = $('#navlist');
  var fab = $('#fab'), heroEl = $('#hero'), contactEl = $('#contact');
  function onScroll() {
    top.classList.toggle('solid', window.scrollY > 24);
    if (fab) {
      var pastHero = window.scrollY > heroEl.offsetHeight - 200;
      var r = contactEl.getBoundingClientRect();
      var inContact = r.top < window.innerHeight;
      fab.classList.toggle('show', pastHero && !inContact);
    }
  }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  function setMenu(open) {
    list.classList.toggle('open', open); top.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', open); menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menu.addEventListener('click', function () { setMenu(!list.classList.contains('open')); });
  list.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && list.classList.contains('open')) { setMenu(false); menu.focus(); } });

  var links = $$('.top nav a');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['hero', 'work', 'motion', 'logos', 'about', 'contact'].forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* hero deck */
  var deck = $('#deck');
  if (deck) {
    var cards = $$('.card', deck), cap = $('#deckCap'), cur = 0, n = cards.length, timer = null;
    var narrow = window.matchMedia('(max-width: 760px)');
    var mid = window.matchMedia('(min-width: 1021px) and (max-width: 1320px)');
    function layout() {
      var step = narrow.matches || mid.matches ? 34 : 44;
      cards.forEach(function (c, i) {
        var off = ((i - cur) % n + n) % n; if (off > n / 2) off -= n;
        var a = Math.abs(off);
        var t = 'translateX(' + (off * step) + '%) rotate(' + (off * 7) + 'deg) scale(' + (1 - a * 0.1) + ')';
        if (off !== 0) t += ' translateY(' + (a * 4) + '%)';
        c.style.transform = t;
        c.style.zIndex = String(10 - a);
        c.style.opacity = a > 2 || (a === 2 && mid.matches) ? '0' : (a === 2 ? '.4' : '1');
        c.style.filter = a ? 'drop-shadow(0 24px 30px rgba(4,25,15,.35)) brightness(' + (1 - a * 0.12) + ')' : '';
        c.setAttribute('aria-hidden', off === 0 ? 'false' : 'true');
      });
      cap.textContent = cards[cur].getAttribute('data-cap');
    }
    function go(d) { cur = (cur + d + n) % n; layout(); }
    function start() { if (reduce) return; stop(); timer = setInterval(function () { go(1); }, 3200); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    $$('[data-deck]').forEach(function (b) {
      b.addEventListener('click', function () { go(b.getAttribute('data-deck') === 'next' ? 1 : -1); start(); });
    });
    cards.forEach(function (c, i) {
      c.addEventListener('click', function () {
        if (moved) return;
        var off = ((i - cur) % n + n) % n; if (off > n / 2) off -= n;
        go(off === 0 ? 1 : off); start();
      });
    });
    var sx = 0, moved = false;
    deck.addEventListener('pointerdown', function (e) { sx = e.clientX; moved = false; });
    deck.addEventListener('pointerup', function (e) {
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 40) { moved = true; go(dx < 0 ? 1 : -1); start(); setTimeout(function () { moved = false; }, 50); }
    });
    deck.addEventListener('mouseenter', stop); deck.addEventListener('mouseleave', start);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    [narrow, mid].forEach(function (q) { q.addEventListener ? q.addEventListener('change', layout) : q.addListener(layout); });
    layout(); setTimeout(start, 1200);
  }

  /* work filter */
  var grid = $('#grid'), tiles = $$('.tile', grid), chips = $$('.chip'), empty = $('#empty');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      grid.classList.toggle('filtered', f !== 'all');
      var shown = 0;
      tiles.forEach(function (t) {
        var hit = f === 'all' || t.getAttribute('data-cat').split(' ').indexOf(f) > -1;
        t.classList.toggle('out', !hit);
        if (hit) {
          shown++;
          if (!reduce) { t.classList.add('fade'); requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.remove('fade'); }); }); }
        }
      });
      empty.hidden = shown > 0;
    });
  });

  /* project viewer */
  var viewer = $('#viewer'), vImg = $('#vImg'), vThumbs = $('#vThumbs'), vTitle = $('#vTitle'), vClient = $('#vClient'), vBody = $('#vBody');
  var projects = tiles.filter(function (t) { return $('.detail', t); });
  var pIdx = 0, lastFocus = null;
  function showImg(src, alt) {
    vImg.classList.remove('swap'); void vImg.offsetWidth; vImg.classList.add('swap');
    vImg.src = src; vImg.alt = alt;
  }
  function openProject(i) {
    pIdx = (i + projects.length) % projects.length;
    var t = projects[pIdx], d = $('.detail', t);
    vClient.textContent = $('.tile-client', t).textContent;
    vTitle.textContent = $('.tile-title', t).textContent;
    vBody.innerHTML = '';
    $$('.d-tags, dl', d).forEach(function (el) { vBody.appendChild(el.cloneNode(true)); });
    var imgs = $$('.d-imgs li', d);
    vThumbs.innerHTML = '';
    imgs.forEach(function (li, k) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', 'Image ' + (k + 1) + ' of ' + imgs.length);
      var im = document.createElement('img'); im.src = li.getAttribute('data-src'); im.alt = ''; im.loading = 'lazy';
      b.appendChild(im);
      b.addEventListener('click', function () { selectThumb(k); });
      vThumbs.appendChild(b);
    });
    vThumbs.hidden = imgs.length < 2;
    function selectThumb(k) {
      $$('button', vThumbs).forEach(function (b, j) { b.setAttribute('aria-current', j === k ? 'true' : 'false'); });
      showImg(imgs[k].getAttribute('data-src'), imgs[k].getAttribute('data-alt'));
    }
    selectThumb(0);
    if (!viewer.open) { lastFocus = document.activeElement; viewer.showModal(); document.body.style.overflow = 'hidden'; }
    $('.v-close', viewer).focus();
  }
  tiles.forEach(function (t) {
    var btn = $('.tile-btn', t);
    btn.addEventListener('click', function () {
      var jump = btn.getAttribute('data-jump');
      if (jump) { document.querySelector(jump).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; }
      openProject(projects.indexOf(t));
    });
  });
  $$('[data-v]', viewer).forEach(function (b) {
    b.addEventListener('click', function () { openProject(pIdx + (b.getAttribute('data-v') === 'next' ? 1 : -1)); });
  });

  /* shared dialog behaviour */
  [viewer, $('#lightbox')].forEach(function (dlg) {
    if (!dlg) return;
    $('.v-close', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); });
  });
  document.addEventListener('keydown', function (e) {
    if (viewer.open && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      var th = $$('button', vThumbs), c = th.findIndex(function (b) { return b.getAttribute('aria-current') === 'true'; });
      if (th.length > 1) { th[(c + (e.key === 'ArrowRight' ? 1 : -1) + th.length) % th.length].click(); }
    }
    if (lb && lb.open && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { openLogo(lIdx + (e.key === 'ArrowRight' ? 1 : -1)); }
  });

  /* logo lightbox */
  var lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), logos = $$('#lgrid button'), lIdx = 0;
  function openLogo(i) {
    lIdx = (i + logos.length) % logos.length;
    var b = logos[lIdx];
    lbImg.src = b.getAttribute('data-full'); lbImg.alt = b.getAttribute('data-name') + ' logo';
    lbCap.textContent = b.getAttribute('data-name');
    if (!lb.open) { lastFocus = document.activeElement; lb.showModal(); document.body.style.overflow = 'hidden'; }
  }
  logos.forEach(function (b, i) { b.addEventListener('click', function () { openLogo(i); }); });
  $$('[data-lb]', lb).forEach(function (b) { b.addEventListener('click', function () { openLogo(lIdx + (b.getAttribute('data-lb') === 'next' ? 1 : -1)); }); });

  /* Grade One scene player */
  var player = $('#player');
  if (player) {
    var scenes = $$('.scene', player), segBtns = $$('.segs button', player), bars = $$('.segs i', player), play = $('.play', player);
    var DUR = 3800, idx = 0, t0 = 0, elapsed = 0, playing = !reduce, raf = null, visible = false;
    function setScene(i) {
      idx = (i + scenes.length) % scenes.length;
      scenes.forEach(function (s, k) { s.classList.toggle('is-on', k === idx); });
      segBtns.forEach(function (b, k) { b.setAttribute('aria-current', k === idx ? 'true' : 'false'); });
      var capEl = $('.scene-cap', player), lab = segBtns[idx].nextElementSibling;
      if (capEl && lab) capEl.textContent = lab.textContent;
      bars.forEach(function (b, k) { b.style.width = k < idx ? '100%' : '0'; });
      elapsed = 0; t0 = performance.now();
    }
    function tick(now) {
      if (!playing || !visible) { raf = null; return; }
      var p = Math.min(1, (elapsed + now - t0) / DUR);
      bars[idx].style.width = (p * 100) + '%';
      if (p >= 1) setScene(idx + 1);
      raf = requestAnimationFrame(tick);
    }
    function run() { if (!raf && playing && visible) { t0 = performance.now(); raf = requestAnimationFrame(tick); } }
    function setPlaying(v) {
      if (!v && playing) elapsed += performance.now() - t0;
      playing = v;
      play.setAttribute('data-state', v ? 'playing' : 'paused');
      play.setAttribute('aria-label', v ? 'Pause' : 'Play');
      run();
    }
    play.addEventListener('click', function () { setPlaying(!playing); });
    segBtns.forEach(function (b, k) { b.addEventListener('click', function () { setScene(k); if (!playing) bars[k].style.width = '0'; run(); }); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) run(); }, { threshold: 0.35 }).observe(player);
    } else { visible = true; }
    setPlaying(playing); setScene(0); run();
  }

  /* copy email */
  $$('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-copy');
      var lbl = b.querySelector('span') || b;
      var done = function () { lbl.textContent = 'Copied'; setTimeout(function () { lbl.textContent = 'Copy'; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, function () { window.prompt('Copy this email', v); });
      else window.prompt('Copy this email', v);
    });
  });
})();
