(function () {
  'use strict';
  var PAIRS = [['#1E3FAE','#A9CCFF'],['#F03A17','#FFB8D6'],['#FFE27A','#FF6F00'],['#0D5C3B','#C8F03C'],['#FF9FCC','#7C1030'],['#C8F03C','#0D5C3B'],['#C9B6FF','#1E3FAE'],['#7C1030','#FF6B45'],['#FF6F00','#FFE27A'],['#A9CCFF','#F03A17'],['#3A1458','#C9B6FF']];
  var NS = 'http://www.w3.org/2000/svg';
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Logo board ---------- */
  var board = document.getElementById('board');
  var tiles = [];

  function face(cls, vb, d) {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'f ' + cls);
    svg.setAttribute('viewBox', vb);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
    return svg;
  }

  window.UF_SHAPES.forEach(function (s, i) {
    var cell = document.createElement('div');
    cell.className = 'cell';
    cell.style.animationDelay = (120 + i * 80) + 'ms';
    var t = document.createElement('div');
    t.className = 't';
    var fb = document.createElement('div'); fb.className = 'f';
    var bb = document.createElement('div'); bb.className = 'f bb';
    var fl = face('fl', s[0], s[1]);
    var bl = face('bl', s[0], s[1]);
    t.append(fb, fl, bb, bl);
    cell.appendChild(t);
    board.appendChild(cell);
    var tile = { el: t, fb: fb, fl: fl.firstChild, bb: bb, bl: bl.firstChild, rot: 0, front: i, back: i };
    paint(tile, 'front'); paint(tile, 'back');
    tiles.push(tile);
    cell.addEventListener('mouseenter', function () { flip(i); });
    cell.addEventListener('click', function () { flip(i); });
  });

  function paint(tile, side) {
    var p = PAIRS[tile[side]];
    if (side === 'front') { tile.fb.style.background = p[0]; tile.fl.setAttribute('fill', p[1]); }
    else { tile.bb.style.background = p[0]; tile.bl.setAttribute('fill', p[1]); }
  }
  function shown(t) { return (t.rot / 180) % 2 === 0 ? t.front : t.back; }

  /* New pair that differs from the tile itself and its 2-4 neighbours */
  function flip(i) {
    var near = [i - 5, i + 5];
    if (i % 5 !== 0) near.push(i - 1);
    if (i % 5 !== 4) near.push(i + 1);
    var taken = near.filter(function (n) { return n >= 0 && n < 10; }).map(function (n) { return shown(tiles[n]); });
    taken.push(shown(tiles[i]));
    var free = [];
    for (var p = 0; p < PAIRS.length; p++) if (taken.indexOf(p) < 0) free.push(p);
    var pick = free[Math.floor(Math.random() * free.length)];
    var t = tiles[i];
    var side = (t.rot / 180) % 2 === 0 ? 'back' : 'front';
    t[side] = pick; paint(t, side);
    t.rot += 180;
    t.el.style.transform = 'rotateY(' + t.rot + 'deg)';
  }

  if (!calm) {
    setInterval(function () { if (!document.hidden) flip(Math.floor(Math.random() * 10)); }, 1100);
    var raf = 0, page = document.getElementById('page');
    page.addEventListener('mousemove', function (e) {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        var x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        board.style.transform = 'rotateX(' + Math.round(-y * 22) + 'deg) rotateY(' + Math.round(x * 26) + 'deg)';
      });
    });
    page.addEventListener('mouseleave', function () { board.style.transform = ''; });

    /* Phones: the board follows how the phone is tilted (gyroscope).
       Zero = the way the person holds the phone when it starts; it slowly re-centres. */
    if ('DeviceOrientationEvent' in window && matchMedia('(pointer: coarse)').matches) {
      var base = null, target = [0, 0], cur = [0, 0], running = false, lastFlip = 0;
      var clamp = function (v, m) { return Math.max(-m, Math.min(m, v)); };
      var onTilt = function (e) {
        if (e.beta == null || e.gamma == null) return;
        var a = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
        var b = e.beta, g = e.gamma;
        if (a === 90) { var t = b; b = -g; g = t; }
        else if (a === -90 || a === 270) { var t2 = b; b = g; g = -t2; }
        if (!base) base = [b, g];
        base[0] += (b - base[0]) * 0.004; base[1] += (g - base[1]) * 0.004;
        if (!touching) target = [clamp((b - base[0]) * -0.9, 24), clamp((g - base[1]) * 0.9, 28)];
        var now = Date.now();
        if (Math.abs(g - base[1]) > 22 && now - lastFlip > 450) { lastFlip = now; flip(Math.floor(Math.random() * 10)); }
        start();
      };
      var step = function () {
        cur[0] += (target[0] - cur[0]) * 0.12; cur[1] += (target[1] - cur[1]) * 0.12;
        board.style.transform = 'rotateX(' + cur[0].toFixed(2) + 'deg) rotateY(' + cur[1].toFixed(2) + 'deg)';
        requestAnimationFrame(step);
      };
      window.addEventListener('deviceorientation', onTilt);
      /* Finger drag or scroll also moves the board, gyro or not */
      var touching = false;
      var start = function () { if (!running) { running = true; board.style.transition = 'none'; requestAnimationFrame(step); } };
      page.addEventListener('touchmove', function (e) {
        var t = e.touches[0]; if (!t) return;
        touching = true;
        target = [clamp((t.clientY / innerHeight - 0.5) * -26, 24), clamp((t.clientX / innerWidth - 0.5) * 30, 28)];
        start();
      }, { passive: true });
      page.addEventListener('touchend', function () { touching = false; if (!base) target = [0, 0]; }, { passive: true });
      /* iPhone: no permission request (owner: no system prompts). Gyro events never arrive there, finger/scroll tilt works. */
    }
  }

  /* ---------- Form ---------- */
  var form = document.getElementById('form');
  var input = document.getElementById('contact');
  var err = document.getElementById('err');
  var done = document.getElementById('done');
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE = /^\+?[0-9 ()-]{7,20}$/;

  function fail(msg) { err.textContent = msg; err.hidden = false; input.setAttribute('aria-invalid', 'true'); input.focus(); }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = input.value.trim();
    err.hidden = true; input.removeAttribute('aria-invalid');
    if (!EMAIL.test(v) && !(PHONE.test(v) && v.replace(/\D/g, '').length >= 7)) return fail('Please enter an email or a phone number');
    var btn = form.querySelector('button');
    btn.disabled = true;
    fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contact: v, company: form.company.value })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; });
    }).then(function (res) {
      btn.disabled = false;
      if (res.ok && res.j.ok) {
        form.hidden = true; done.hidden = false;
        track('Lead');
      } else if (res.j.demo) {
        fail('Demo mode: the list is not connected yet, nothing was saved');
      } else {
        fail('Something went wrong, please try again or write to glouglou@unfiltered.lv');
      }
    }).catch(function () {
      btn.disabled = false;
      fail('No connection, please try again');
    });
  });

  /* ---------- Consent + analytics (loaded only after Accept) ---------- */
  var cfg = window.UF_CONFIG || {};
  var KEY = 'uf-consent';
  var box = document.getElementById('consent');
  var loaded = false;

  function loadAnalytics() {
    if (loaded) return; loaded = true;
    if (cfg.GA4_ID) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { dataLayer.push(arguments); };
      gtag('js', new Date());
      gtag('config', cfg.GA4_ID);
      var g = document.createElement('script'); g.async = true;
      g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.GA4_ID);
      document.head.appendChild(g);
    }
    if (cfg.GTM_ID) {
      window.dataLayer = window.dataLayer || [];
      /* uf_site lets GTM skip Cookiebot here: this page has its own Ok banner */
      dataLayer.push({ uf_site: '2027', uf_consent: 'granted' });
      dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      var s = document.createElement('script'); s.async = true;
      s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(cfg.GTM_ID);
      document.head.appendChild(s);
    }
    if (cfg.META_PIXEL_ID) {
      /* Meta Pixel base code */
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', cfg.META_PIXEL_ID);
      fbq('track', 'PageView');
    }
  }
  function track(name) {
    if (!loaded) return;
    if (window.gtag) gtag('event', 'generate_lead', { method: 'keep_me_posted' });
    if (cfg.GTM_ID && window.dataLayer) dataLayer.push({ event: 'subscribe' });
    if (window.fbq) fbq('track', name);
  }

  var c = null;
  try { c = localStorage.getItem(KEY); } catch (e) {}
  if (c === '1') loadAnalytics();
  else if (c === null && (cfg.GA4_ID || cfg.GTM_ID || cfg.META_PIXEL_ID)) box.hidden = false;
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    try { localStorage.setItem(KEY, b.dataset.c); } catch (er) {}
    box.hidden = true;
    if (b.dataset.c === '1') loadAnalytics();
  });
})();
