/* Stronger: the shared core. Saved state, helpers, pictures, pop-ups, the page frame and the how-to page.
   Everything she enters stays on her own device (this browser's storage). Nothing is sent anywhere. */
(function () {
  'use strict';
  var P = window.SP, M = window.SP_MOVES, C = window.SP_CONTENT;
  var MD = window.SP_MEDIA || { moves: {}, extra: {}, daily: [], heroes: {} };
  var KEY = 'stronger.v1';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var IC = {
    home: 'M3 11l9-8 9 8M5 10v10h14V10', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', fuel: 'M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-3 5-3 8h3zM17 11v10',
    heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z', bars: 'M5 20V10M12 20V4M19 20v-7', play: 'M8 5l11 7-11 7z',
    check: 'M5 12.5l4.5 4.5L19 7.5', x: 'M6 6l12 12M18 6L6 18', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', down: 'M5 9l7 7 7-7',
    info: 'M12 11v6M12 7.5v.5M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', swap: 'M4 8h13l-3-3M20 16H7l3 3', clock: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
    gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
    lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', share: 'M12 3v12M8 7l4-4 4 4M5 12v8h14v-8', drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
    moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z', walk: 'M13 4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM10.5 21l1.5-6-3-3 1-4 3 2 3 1M7 21l2-4',
    star: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z', dumb: 'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12',
    leaf: 'M5 19c0-8 5-13 14-14 0 9-5 14-14 14zM5 19l7-7', wind: 'M3 9h10a3 3 0 1 0-3-3M3 15h14a3 3 0 1 1-3 3M3 12h6', mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
    camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 11a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', book: 'M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h9',
    sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19', flag: 'M5 21V4M5 4h12l-2 4 2 4H5'
  };
  function ic(n, c) { return '<svg class="i ' + (c || '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (IC[n] || '') + '"/></svg>'; }

  /* ---------- saved state ---------- */
  function load() {
    var s = null, d = P.defaults();
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
    if (s && typeof s === 'object') Object.keys(s).forEach(function (k) { d[k] = s[k]; });
    ['log', 'lifts', 'best', 'swaps', 'care', 'body', 'grocery', 'seen'].forEach(function (k) { if (!d[k] || typeof d[k] !== 'object') d[k] = {}; });
    if (!Array.isArray(d.checks)) d.checks = [];
    return d;
  }
  var A = window.SA = { P: P, M: M, C: C, MD: MD, KEY: KEY, views: {}, acts: {}, chg: {}, $: $, $$: $$, esc: esc, ic: ic };
  A.st = load();
  A.save = function () { try { localStorage.setItem(KEY, JSON.stringify(A.st)); return true; } catch (e) { toast('This device would not save that.'); return false; } };
  A.L = function (iso, make) { var l = A.st.log[iso]; if (!l && make) l = A.st.log[iso] = {}; return l || {}; };

  /* ---------- small helpers ---------- */
  function fmt(iso, o) { return P.dt(iso).toLocaleDateString('en-US', o); }
  function nice(iso) { return fmt(iso, { weekday: 'long', month: 'long', day: 'numeric' }); }
  function short(iso) { return fmt(iso, { month: 'short', day: 'numeric' }); }
  function num(v) { var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0; }
  function commas(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function words(t) { var w = String(t).split(' '); return esc(w[0]) + (w.length > 1 ? ' <span class="ol">' + esc(w.slice(1).join(' ')) + '</span>' : ''); }
  function mmss(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function restWords(s) { return s >= 90 ? (s % 60 ? Math.floor(s / 60) + ' min ' + (s % 60) + ' sec' : s / 60 + ' min') : s + ' sec'; }
  function ytUrl(v) { return 'https://www.youtube.com/watch?v=' + encodeURIComponent(v); }
  function ytImg(v, name) { return 'https://i.ytimg.com/vi/' + encodeURIComponent(v) + '/' + name + '.jpg'; }
  function img(u, pos, eager) { return '<img src="' + esc(u) + '" alt="" decoding="async" referrerpolicy="no-referrer" onerror="this.style.visibility=\'hidden\'"' + (eager ? '' : ' loading="lazy"') + (pos ? ' style="object-position:' + esc(pos) + '"' : '') + '>'; }
  function shot(id, big) { var m = MD.moves[id]; return m ? ytImg(m.pv || m.v, (big ? m.q : 'mq') + m.n) : ''; }
  function pic(id, o) { o = o || {}; var u = shot(id, o.big); return '<span class="pic' + (o.cls ? ' ' + o.cls : '') + '">' + (u ? img(u, null, o.eager) : '<span class="ph">' + ic('dumb') + '</span>') + '</span>'; }
  function hero(key, w) { var h = MD.heroes[key]; return h ? { u: 'https://images.unsplash.com/' + h.u + '?auto=format&fit=crop&w=' + (w || 1100) + '&q=70', p: h.p } : null; }
  function bg(key, w, eager) { var h = hero(key, w); return '<div class="pic" aria-hidden="true">' + (h ? img(h.u, h.p, eager) : '') + '</div>'; }
  function toast(t) { var o = $('.toast'); if (o) o.remove(); var e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; (document.querySelector('dialog[open]') || document.body).appendChild(e); setTimeout(function () { e.remove(); }, 2800); }

  /* ---------- pop-ups ---------- */
  function closeDialogs() { $$('dialog[open]').forEach(function (d) { d.close(); }); }
  function dialog(id, title, body, opt) {
    opt = opt || {}; if (!opt.keep) closeDialogs();
    var d = document.createElement('dialog'); d.id = id; if (opt.cls) d.className = opt.cls;
    d.innerHTML = '<div class="dh"><h2>' + esc(title) + '</h2><button class="ib" data-act="close" aria-label="Close">' + ic('x') + '</button></div><div class="db">' + body + '</div>';
    document.body.appendChild(d);
    d.addEventListener('close', function () { d.remove(); if (opt.onclose) opt.onclose(); });
    d.showModal(); var b = $('.db', d); if (b) b.scrollTop = 0;
    return d;
  }
  function frame(v, t) { return '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v) + '?autoplay=1&playsinline=1&rel=0" title="' + esc(t || 'Video') + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>'; }
  function mcard(v, cover, title, pos) { return '<div class="mcard"><span class="pic">' + (cover ? img(cover, pos, true) : '') + '</span>' + (v ? '<a class="playbtn" href="' + ytUrl(v) + '" target="_blank" rel="noopener" data-act="play" data-v="' + esc(v) + '" data-t="' + esc(title || '') + '" aria-label="Play the video">' + ic('play', 'f') + '</a>' : '') + '</div>'; }
  function vidRow(e, label) { return '<a class="ytcard" href="' + ytUrl(e.v) + '" target="_blank" rel="noopener" data-act="watch" data-v="' + esc(e.v) + '" data-t="' + esc(e.t) + '"><span class="pic">' + img(ytImg(e.v, 'mqdefault')) + '<span class="pb"><i>' + ic('play', 'f') + '</i></span></span><span><b>' + esc(e.t) + '</b><span>' + esc(label || e.c || 'YouTube') + '</span></span></a>'; }

  /* The how-to page for one move. ctx 'swap' adds "use this instead" buttons while a workout is open. */
  function sheet(id, ctx) {
    var m = M[id]; if (!m) return;
    var md = MD.moves[id] || {}, u = shot(id, true);
    var body = mcard(md.v, u, m.n) +
      (md.t ? '<p class="credit">Video: ' + esc(md.t) + ', by ' + esc(md.c) + (md.l ? ' (' + esc(md.l) + ')' : '') + '. <a href="' + ytUrl(md.v) + '" target="_blank" rel="noopener">Open in YouTube</a></p>' : '') +
      '<ol class="how">' + m.how.map(function (h) { return '<li><span>' + esc(h) + '</span></li>'; }).join('') + '</ol>' +
      '<p class="note"><b>Remember:</b> ' + esc(m.cue) + '</p><p class="note gold"><b>Take care:</b> ' + esc(m.watch) + '</p>' +
      '<div class="facts">' + (m.start ? '<p><b>Where to start</b>' + esc(m.start) + '.</p>' : '') + '<p><b>You need</b>' + esc(m.eq) + '.</p></div>' +
      (md.alt ? '<div><h3>Another video</h3><div class="vids">' + vidRow(md.alt) + '</div></div>' : '') +
      ((m.swap || []).length ? '<div><h3>' + (ctx === 'swap' ? 'Machine taken? Use one of these' : 'Moves that do the same job') + '</h3><div class="minis">' + m.swap.filter(function (s) { return M[s]; }).map(function (s) {
        return '<button class="mini" data-act="' + (ctx === 'swap' ? 'doswap' : 'sheet') + '" data-id="' + s + '" data-from="' + id + '">' + pic(s) + '<span><b>' + esc(M[s].n) + '</b><br><span class="small muted">' + esc(M[s].eq) + '</span></span>' + ic(ctx === 'swap' ? 'swap' : 'info') + '</button>'; }).join('') + '</div></div>' : '');
    dialog('sheet', m.n, body, { keep: false });
  }
  /* One video on its own page: the daily video, a walk, a routine to follow. */
  function videoSheet(e, opt) {
    opt = opt || {};
    var body = mcard(e.v, ytImg(e.v, e.k || 'hqdefault'), e.t) + '<div class="vtx"><h3>' + esc(e.t) + '</h3><p class="muted small">' + esc([e.s || e.c, e.l && e.l !== 'unknown' ? e.l : ''].filter(Boolean).join(' · ')) + '</p>' + (e.why ? '<p>' + esc(e.why) + '</p>' : '') + '</div>' +
      '<div class="row"><a class="btn sm ghost" href="' + ytUrl(e.v) + '" target="_blank" rel="noopener">Open in YouTube</a>' + (opt.fav ? '<button class="btn sm' + (A.st.fav === e.v ? ' good' : '') + '" data-act="fav" data-v="' + esc(e.v) + '">' + ic('heart') + (A.st.fav === e.v ? 'My daily video' : 'Make this my daily video') + '</button>' : '') + '</div>';
    dialog('video', opt.title || 'Today\'s video', body);
  }

  /* ---------- the page frame ---------- */
  var TABS = [['today', 'Today', 'home'], ['plan', 'Plan', 'cal'], ['fuel', 'Fuel', 'fuel'], ['mind', 'Mind', 'heart'], ['progress', 'Progress', 'bars']];
  var TABOF = { today: 'today', plan: 'plan', session: 'plan', lib: 'plan', fuel: 'fuel', mind: 'mind', letter: 'mind', progress: 'progress' };
  function shell() {
    if ($('#main')) return;
    var tabs = function () { return TABS.map(function (t) { return '<a href="#' + t[0] + '" data-n="' + t[0] + '">' + ic(t[2]) + '<span>' + t[1] + '</span></a>'; }).join(''); };
    document.body.insertAdjacentHTML('afterbegin', '<header class="top"><div class="in"><div class="tl"><button class="ib" data-act="settings" aria-label="My plan and settings">' + ic('gear') + '</button><a class="brand" href="#today">Stron<b>ger</b></a></div><div><div class="ttl" id="ttl"></div><nav class="tabs" aria-label="Sections">' + tabs() + '</nav></div><div class="tr" id="tr"></div></div></header><main id="main"></main><nav class="dock" aria-label="Sections">' + tabs() + '</nav>');
  }
  function unshell() { ['.top', '#main', '.dock'].forEach(function (s) { var e = $(s); if (e) e.remove(); }); }
  function route() { var h = decodeURIComponent(location.hash.slice(1) || 'today'), m = /^(session|move|routine)-(.+)$/.exec(h); return m ? { v: m[1], a: m[2] } : { v: h, a: null }; }
  function go(h) { if (location.hash === '#' + h) render(); else location.hash = h; }
  var lastRoute = '';
  function render(keepScroll) {
    if (!A.st.set) { unshell(); A.views.welcome(); return; }
    var w = $('#welcome'); if (w) w.remove();
    shell();
    var r = route(), y = window.scrollY;
    if (r.v === 'move') { if (!$('#main').innerHTML) draw({ v: 'plan' }); if (M[r.a]) sheet(r.a); return; }
    draw(r);
    var key = r.v + (r.a || '');
    if (keepScroll === true || key === lastRoute) window.scrollTo(0, y); else window.scrollTo(0, 0);
    lastRoute = key;
  }
  function draw(r) {
    var v = A.views[r.v] || A.views.today, out = v(r.a), main = $('#main');
    $('#ttl').textContent = out.title || 'Stronger';
    $('#tr').innerHTML = A.st.gift ? '<a class="ib" href="#letter" aria-label="Your letter">' + ic('mail') + '</a>' : '';
    main.className = out.wide ? 'wide' : ''; main.innerHTML = out.html;
    var tab = TABOF[r.v] || 'today';
    $$('[data-n]').forEach(function (a) { if (a.dataset.n === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (out.after) out.after(main);
  }
  A.refresh = function () { if ($('.player')) return; render(true); };

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-act]'); if (!t) return;
    var f = A.acts[t.dataset.act]; if (f) f(t, ev);
  });
  document.addEventListener('change', function (ev) { var t = ev.target.closest('[data-chg]'); if (t && A.chg[t.dataset.chg]) A.chg[t.dataset.chg](t, ev); });
  document.addEventListener('input', function (ev) { var t = ev.target.closest('[data-inp]'); if (t && A.chg[t.dataset.inp]) A.chg[t.dataset.inp](t, ev); });
  window.addEventListener('hashchange', function () { closeDialogs(); render(); });

  A.acts.close = function (t) { var d = t.closest('dialog'); if (d) d.close(); };
  A.acts.sheet = function (t) { sheet(t.dataset.id, t.dataset.ctx); };
  A.acts.play = function (t, ev) { ev.preventDefault(); var c = t.closest('.mcard'); if (c) c.innerHTML = frame(t.dataset.v, t.dataset.t); if (A.onPlay) A.onPlay(t.dataset.v); };
  A.acts.watch = function (t, ev) { ev.preventDefault(); videoSheet({ v: t.dataset.v, t: t.dataset.t, c: '' }, { title: 'Video' }); };
  A.acts.go = function (t) { go(t.dataset.to); };

  /* ---------- her own pictures, kept on this device only ---------- */
  var DB = null;
  function db() { return new Promise(function (ok, no) { if (DB) return ok(DB); if (!window.indexedDB) return no(new Error('no storage')); var r = indexedDB.open('stronger', 1); r.onupgradeneeded = function () { r.result.createObjectStore('photos'); }; r.onsuccess = function () { DB = r.result; ok(DB); }; r.onerror = function () { no(r.error); }; }); }
  function tx(mode, fn) { return db().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction('photos', mode), q = fn(t.objectStore('photos')); t.oncomplete = function () { ok(q && q.result); }; t.onerror = function () { no(t.error); }; }); }); }
  A.photo = {
    put: function (k, v) { return tx('readwrite', function (s) { return s.put(v, k); }); },
    get: function (k) { return tx('readonly', function (s) { return s.get(k); }).catch(function () { return null; }); },
    del: function (k) { return tx('readwrite', function (s) { return s.delete(k); }).catch(function () { }); },
    read: function (file) { return new Promise(function (ok, no) { var u = URL.createObjectURL(file), im = new Image(); im.onload = function () { var k = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.84)); }; im.onerror = function () { URL.revokeObjectURL(u); no(new Error('That picture would not open.')); }; im.src = u; }); }
  };

  var pub = { fmt: fmt, nice: nice, short: short, num: num, commas: commas, words: words, mmss: mmss, restWords: restWords, ytUrl: ytUrl, ytImg: ytImg, img: img, shot: shot, pic: pic, hero: hero, bg: bg, toast: toast,
    closeDialogs: closeDialogs, dialog: dialog, frame: frame, mcard: mcard, vidRow: vidRow, sheet: sheet, videoSheet: videoSheet, route: route, go: go, render: render, shell: shell, unshell: unshell, TABS: TABS };
  Object.keys(pub).forEach(function (k) { A[k] = pub[k]; });
  window.addEventListener('DOMContentLoaded', function () { render(); if (A.boot) A.boot(); });
})();
