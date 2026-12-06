/* Stronger: the Mind page, the letter, Progress, settings, the first-time welcome, and putting it on a phone. */
(function () {
  'use strict';
  var A = window.SA, P = A.P, M = A.M, C = A.C, MD = A.MD, esc = A.esc, ic = A.ic, $ = A.$, $$ = A.$$;
  var IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var ALONE = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var SILK = /Silk\//.test(navigator.userAgent), installEvt = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; });

  /* ---------------- the gift: a private pack only her phrase opens ---------------- */
  function b64(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function normp(p) { return String(p).trim().toLowerCase().replace(/\s+/g, ' '); }
  function unlock(phrase) {
    var G = window.SP_GIFT;
    if (!G || !window.crypto || !crypto.subtle) return Promise.reject(new Error('off'));
    var norm = normp(phrase), iv = b64(G.iv), ct = b64(G.data), msg = new Uint8Array(iv.length + ct.length);
    msg.set(iv); msg.set(ct, iv.length);
    return crypto.subtle.importKey('raw', new TextEncoder().encode(norm), 'PBKDF2', false, ['deriveBits'])
      .then(function (k) { return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: b64(G.salt), iterations: G.iter, hash: 'SHA-256' }, k, 512); })
      .then(function (bits) {
        var b = new Uint8Array(bits);
        return crypto.subtle.importKey('raw', b.slice(32), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'])
          .then(function (hk) { return crypto.subtle.verify('HMAC', hk, b64(G.mac), msg); })
          .then(function (ok) { if (!ok) throw new Error('wrong'); return crypto.subtle.importKey('raw', b.slice(0, 32), { name: 'AES-CBC' }, false, ['decrypt']); })
          .then(function (ak) { return crypto.subtle.decrypt({ name: 'AES-CBC', iv: iv }, ak, ct); });
      }).then(function (pt) { return JSON.parse(new TextDecoder().decode(pt)); });
  }
  function letterHTML(g, btn) {
    return '<article class="letter"><div class="ltop">' + A.bg('letter', 1100, true) + '</div><div class="lin"><p class="kick">For ' + esc(g.name || 'you') + '</p>' + (g.letter || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '<p class="sign">' + esc(g.sign || '') + '</p>' + (btn || '') + '</div></article>';
  }
  A.views.letter = function () { var g = A.st.gift; if (!g) return A.views.mind(); return { title: 'Your letter', html: letterHTML(g, '<a class="btn" href="#today">Back to today</a>') }; };

  /* ---------------- Mind ---------------- */
  var VT = 'all', TAGS = [['all', 'All'], ['mindset', 'Mindset'], ['story', 'Stories'], ['boost', 'A boost'], ['learn', 'Learn'], ['calm', 'Calm'], ['faith', 'Faith']];
  function vids() { var list = MD.daily.filter(function (d) { return (d.tag !== 'faith' || A.st.faith) && (VT === 'all' || d.tag === VT); }); return list.map(function (d) { return '<a class="ytcard" href="' + A.ytUrl(d.v) + '" target="_blank" rel="noopener" data-act="vopen" data-v="' + esc(d.v) + '"><span class="pic">' + A.img(A.ytImg(d.v, 'mqdefault')) + '<span class="pb"><i>' + ic('play', 'f') + '</i></span></span><span><b>' + esc(d.t) + '</b><span>' + esc([d.s, d.l && d.l !== 'unknown' ? d.l : ''].filter(Boolean).join(' · ')) + '</span></span></a>'; }).join(''); }
  function tool(act, icon, name, sub, attr) { return '<button data-act="' + act + '"' + (attr || '') + '><i>' + ic(icon) + '</i><b>' + name + '</b><span>' + sub + '</span></button>'; }
  A.views.mind = function () {
    var st = A.st, l = A.L(P.today()), th = A.theme(), g = st.gift;
    var html = '<section class="roadhead tall">' + A.bg('mind', 1100, true) + '<p class="kick">This week\'s word</p><h1 class="disp">' + esc(th.t) + '</h1><p>' + esc(th.say) + '</p></section>';
    html += '<section class="panel word"><p class="kick">Think about</p><p class="quote sm">' + esc(th.ask) + '</p><textarea class="field" rows="3" placeholder="A line or two, only for you" data-chg="journal" aria-label="Your thoughts">' + esc(l.j || '') + '</textarea>' + (st.faith ? '<blockquote class="verse"><p>“' + esc(th.verse) + '”</p><cite>' + esc(th.ref) + ', World English Bible</cite></blockquote>' : '') + '</section>';
    html += '<section class="panel"><div class="sec"><h2>When you need a minute</h2></div><div class="tools">' + tool('breathe', 'wind', 'Breathe', 'One minute') + tool('ground', 'sun', 'Come back to now', '5, 4, 3, 2, 1') + tool('good', 'star', 'Three good things', 'Tonight\'s list') + tool('heavy', 'leaf', 'Heavy day', 'A small plan') + tool('start', 'moon', 'Evening unwind', '6 minutes', ' data-key="unwind"') + tool('start', 'walk', 'Rest-day stretch', '10 minutes', ' data-key="stretch"') + '</div></section>';
    if (g) html += '<section class="panel word"><div class="from"><p class="kick">From ' + esc(g.from || 'someone who loves you') + '</p><p class="hand">' + esc((g.letter || [''])[0]) + '</p></div><div class="row" style="margin-top:12px"><a class="btn sm" href="#letter">' + ic('mail') + 'Read your letter</a></div></section>';
    html += '<section class="panel"><div class="sec"><h2>Videos to lift you</h2><p>' + (st.fav ? 'Your daily video is set' : 'A new one on Today each day') + '</p></div><div class="chips" style="margin-bottom:12px">' + TAGS.filter(function (t) { return t[0] !== 'faith' || st.faith; }).map(function (t) { return '<button data-act="vtag" data-t="' + t[0] + '" aria-pressed="' + (VT === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div><div class="vids" id="vids">' + vids() + '</div></section>';
    html += '<section class="panel"><div class="sec"><h2>Recover well</h2></div>' + C.recover.map(function (r) { return '<details class="acc"><summary>' + esc(r.t) + ic('down') + '</summary><p>' + esc(r.d) + '</p></details>'; }).join('') + '</section>';
    html += '<p class="fine">' + esc(C.care) + '</p><p class="fine">' + esc(C.crisis) + '</p>';
    return { title: 'Mind', html: html };
  };
  A.acts.vtag = function (t) { VT = t.dataset.t; $$('.chips [data-t]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.t === VT); }); $('#vids').innerHTML = vids(); };
  A.acts.vopen = function (t, ev) { ev.preventDefault(); var d = MD.daily.filter(function (x) { return x.v === t.dataset.v; })[0]; if (d) A.videoSheet(d, { fav: true, title: 'Video' }); };
  A.chg.journal = function (t) { A.L(P.today(), true).j = t.value; if (t.value.trim()) A.L(P.today(), true).mind = true; A.save(); };
  function mindDone() { var l = A.L(P.today(), true); if (!l.mind) { l.mind = true; A.save(); } }
  A.acts.breathe = function () {
    var t0 = Date.now(), iv = null;
    A.dialog('breathe', 'Breathe', '<div class="breath"><div class="orbw"><div class="orb" id="orb"></div></div><p class="btxt" id="btxt">Breathe in</p><p class="muted" id="bleft">One minute</p></div><p class="muted small" style="text-align:center">In through your nose for 4. Out slowly for 6. A long breath out tells your body it is safe.</p>', { onclose: function () { clearInterval(iv); A.refresh(); } });
    iv = setInterval(function () { var e = (Date.now() - t0) / 1000, ph = e % 10, inn = ph < 4, orb = $('#orb'); if (!orb) return clearInterval(iv); $('#btxt').textContent = inn ? 'Breathe in' : 'Breathe out'; orb.style.transform = 'scale(' + (inn ? 0.55 + 0.45 * (ph / 4) : 1 - 0.45 * ((ph - 4) / 6)).toFixed(3) + ')'; $('#bleft').textContent = e >= 60 ? 'One minute done. Stay as long as you like.' : A.mmss(60 - e) + ' to go'; if (e >= 60) mindDone(); }, 100);
  };
  A.acts.ground = function () { A.dialog('ground', 'Come back to now', '<p class="lead">Look around slowly and name, out loud or in your head:</p><ol class="how">' + C.ground.map(function (g) { return '<li><span>' + esc(g) + '</span></li>'; }).join('') + '</ol><p class="muted">Then one slow breath in, and a long breath out.</p><button class="btn primary" data-act="tooldone">I did it</button>'); };
  A.acts.tooldone = function () { mindDone(); A.closeDialogs(); A.refresh(); A.toast('That counts.'); };
  A.acts.heavy = function () { A.dialog('heavy', 'A plan for heavy days', '<p class="lead">Some days are heavy. You do not have to fix the day. Just do the next small thing on this list.</p><ol class="how">' + C.heavy.map(function (g) { return '<li><span>' + esc(g) + '</span></li>'; }).join('') + '</ol><div class="row"><button class="btn primary" data-act="start" data-key="gentle">Start the gentle day</button><button class="btn" data-act="breathe">Breathe for a minute</button></div><p class="note">' + esc(C.crisis) + '</p><p class="small muted">' + esc(C.care) + '</p>'); };
  A.acts.good = function () {
    var l = A.L(P.today()), g = l.good || ['', '', ''], past = Object.keys(A.st.log).sort().reverse().filter(function (d) { return d !== P.today() && (A.st.log[d].good || []).some(Boolean); }).slice(0, 5);
    A.dialog('good', 'Three good things', '<p class="lead">Small is fine: a good coffee, a text from a friend, one more rep.</p>' + [0, 1, 2].map(function (i) { return '<input class="field" id="good-' + i + '" value="' + esc(g[i] || '') + '" placeholder="' + (i + 1) + '." aria-label="Good thing ' + (i + 1) + '">'; }).join('') + '<button class="btn primary" data-act="goodsave">Save</button>' + (past.length ? '<div><h3>Looking back</h3>' + past.map(function (d) { return '<p class="small"><b>' + esc(A.short(d)) + '</b> ' + esc(A.st.log[d].good.filter(Boolean).join(' · ')) + '</p>'; }).join('') + '</div>' : ''));
  };
  A.acts.goodsave = function () { var l = A.L(P.today(), true); l.good = [0, 1, 2].map(function (i) { return $('#good-' + i).value.trim(); }); if (l.good.some(Boolean)) l.mind = true; A.save(); A.closeDialogs(); A.refresh(); A.toast('Saved.'); };

  /* ---------------- Progress ---------------- */
  var PM = null;
  function history(id) { var out = []; Object.keys(A.st.log).sort().forEach(function (d) { var w = A.st.log[d].w, a = w && w.sets && w.sets[id]; if (a && a.length) out.push([d, Math.max.apply(null, a.map(function (r) { return r[0] || 0; }))]); }); return out; }
  function spark(vals) {
    if (vals.length < 2) return '';
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), W = 120, H = 36, pts = vals.map(function (v, i) { return [(i / (vals.length - 1) * (W - 8) + 4).toFixed(1), (H - 5 - (mx === mn ? 0.5 : (v - mn) / (mx - mn)) * (H - 10)).toFixed(1)]; }), last = pts[pts.length - 1];
    return '<svg class="sparkl" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><polyline points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '"/><circle cx="' + last[0] + '" cy="' + last[1] + '" r="3.2"/></svg>';
  }
  function badges(st, s, w) {
    var days = P.workoutDays(st), back = false, up = Object.keys(st.best).some(function (k) { return st.best[k].w > st.best[k].first; });
    for (var i = 1; i < days.length; i++) if (P.diff(days[i - 1], days[i]) >= 10) back = true;
    return [['First workout', s.workouts >= 1], ['5 workouts', s.workouts >= 5], ['10 workouts', s.workouts >= 10], ['25 workouts', s.workouts >= 25], ['50 workouts', s.workouts >= 50], ['Went heavier', up], ['Showed up on a hard day', s.gentle >= 1], ['Came back after a break', back], ['Moved 10,000 lb', s.moved >= 10000], ['Moved 100,000 lb', s.moved >= 100000], ['Halfway there', w.week > w.total / 2]];
  }
  function monthGrid(ym) {
    var y = +ym.slice(0, 4), m = +ym.slice(5, 7), first = new Date(y, m - 1, 1), n = new Date(y, m, 0).getDate(), pad = (first.getDay() + 6) % 7, t = P.today(), o = '';
    ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach(function (d) { o += '<span class="wdh">' + d + '</span>'; });
    for (var i = 0; i < pad; i++) o += '<span class="dc out"><span class="cw"><b></b></span></span>';
    for (var d = 1; d <= n; d++) { var isoD = ym + '-' + String(d).padStart(2, '0'), l = A.st.log[isoD] || {}, full = l.w && !l.w.gentle; o += '<span class="dc' + (full ? ' done' : l.w || l.walk ? ' soft' : '') + (isoD === t ? ' today' : '') + (isoD > t ? ' off' : '') + '"><span class="cw"><b>' + (full ? ic('check') : d) + '</b></span></span>'; }
    return '<div class="grid7">' + o + '</div>';
  }
  A.views.progress = function () {
    var st = A.st, s = P.stats(st), w = P.where(st), t = P.today();
    PM = PM || t.slice(0, 7);
    var html = '<section class="roadhead">' + A.bg('progress', 1100, true) + '<p class="kick">' + esc(st.name || 'You') + ' · week ' + w.week + ' of ' + w.total + '</p><h1 class="disp">Look <span class="ol">how far</span></h1><p>' + esc(A.countdown(w)) + '.</p></section>';
    html += '<section class="panel"><div class="stats"><div class="stat"><b>' + s.workouts + '</b><span>workouts</span></div><div class="stat"><b>' + s.days + '</b><span>days you showed up</span></div><div class="stat"><b>' + A.commas(s.moved) + '</b><span>pounds moved</span></div><div class="stat"><b>' + s.week + '/' + st.days + '</b><span>this week</span></div></div></section>';
    html += '<section class="panel"><div class="calhead"><button class="ib" data-act="pm" data-d="-1" aria-label="Month before">' + ic('back') + '</button><h2>' + esc(new Date(+PM.slice(0, 4), +PM.slice(5, 7) - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })) + '</h2><button class="ib" data-act="pm" data-d="1" aria-label="Month after">' + ic('next') + '</button></div>' + monthGrid(PM) + '<div class="legend"><span><i style="background:var(--green)"></i>Workout</span><span><i style="background:transparent;box-shadow:inset 0 0 0 2px var(--gold)"></i>Gentle day or walk</span><span><i style="background:var(--ruby)"></i>Today</span></div></section>';
    var bd = badges(st, s, w);
    html += '<section class="panel"><div class="sec"><h2>Milestones</h2><p>' + bd.filter(function (b) { return b[1]; }).length + ' of ' + bd.length + '</p></div><div class="badges">' + bd.map(function (b) { return '<span class="badge' + (b[1] ? ' on' : '') + '">' + ic(b[1] ? 'star' : 'lock', b[1] ? 'f' : '') + esc(b[0]) + '</span>'; }).join('') + '</div></section>';
    var lifts = Object.keys(st.best).map(function (id) { return { id: id, h: history(id) }; }).filter(function (x) { return M[x.id] && x.h.length; }).sort(function (a, b) { return b.h.length - a.h.length; }).slice(0, 10);
    html += '<section class="panel"><div class="sec"><h2>Your lifts</h2><p>Heaviest set each time</p></div>' + (lifts.length ? '<div class="lifts">' + lifts.map(function (x) { var v = x.h.map(function (p) { return p[1]; }), a = v[0], b = v[v.length - 1], m = M[x.id]; return '<div class="lift"><div><b>' + esc(m.n) + '</b><span class="muted small">' + (v.length > 1 ? 'Started at ' + a + ' lb, now ' + b + ' lb' : b + ' lb') + (m.hand ? ' each hand' : '') + '</span></div>' + spark(v) + (b > a ? '<span class="chip gold">+' + (Math.round((b - a) * 10) / 10) + ' lb</span>' : '<span></span>') + '</div>'; }).join('') + '</div>' : '<p class="muted">Your weights will show up here after your first workout, and you will watch them climb.</p>') + '</section>';
    var ck = st.checks.slice().sort(function (a, b) { return a.d < b.d ? 1 : -1; }), first = ck[ck.length - 1], lastC = ck[0], trend = [];
    if (ck.length > 1) [['waist', 'Waist', 'in'], ['hips', 'Hips', 'in'], ['w', 'Weight', 'lb']].forEach(function (f) { var a = first[f[0]], b = lastC[f[0]]; if (a && b) trend.push(f[1] + ': ' + a + ' to ' + b + ' ' + f[2]); });
    var due = lastC ? 14 - P.diff(lastC.d, t) : 0;
    html += '<section class="panel"><div class="sec"><h2>Check-ins</h2><p>' + (lastC ? (due > 0 ? 'Next one in ' + due + ' day' + (due === 1 ? '' : 's') : 'Time for a new one') : 'Every two weeks') + '</p></div><p class="lead">A tape measure and a photo show change the scale misses. Weight is optional. Everything here stays on this phone.</p>' + (trend.length ? '<p class="note green" style="margin-top:12px"><b>Since you started.</b> ' + esc(trend.join(' · ')) + '</p>' : '') + '<div class="row" style="margin:12px 0"><button class="btn" data-act="ckadd">' + ic('plus') + 'Add a check-in</button></div>' +
      (ck.length ? '<div class="cks">' + ck.map(function (c) { return '<div class="ck"><div><b>' + esc(A.fmt(c.d, { month: 'short', day: 'numeric', year: 'numeric' })) + '</b><span class="muted small">' + esc([c.waist ? 'Waist ' + c.waist + ' in' : '', c.hips ? 'Hips ' + c.hips + ' in' : '', c.w ? c.w + ' lb' : ''].filter(Boolean).join(' · ') || 'No numbers') + (c.note ? ' · ' + esc(c.note) : '') + '</span></div>' + (c.ph ? '<button class="ib" data-act="ckphoto" data-d="' + c.d + '" aria-label="See the photo">' + ic('camera') + '</button>' : '<span></span>') + '<button class="ib" data-act="ckdel" data-d="' + c.d + '" aria-label="Delete this check-in">' + ic('trash') + '</button></div>'; }).join('') + '</div>' : '') + '</section>';
    html += '<section class="panel"><div class="sec"><h2>What you are working toward</h2></div><div id="goalpic" class="goalpic"><p class="muted">One picture of your goal, only for you. It stays on this phone.</p></div><div class="row" style="margin-top:12px"><label class="btn sm">' + ic('camera') + 'Choose a picture<input type="file" accept="image/*" hidden data-chg="goalpic"></label><button class="btn sm ghost" data-act="goaldel" id="goaldel" hidden>Remove it</button></div></section>';
    var md = []; for (var i = 13; i >= 0; i--) { var d = P.add(t, -i); md.push([d, (st.log[d] || {}).mood || 0]); }
    if (md.some(function (x) { return x[1]; })) html += '<section class="panel"><div class="sec"><h2>How you have felt</h2><p>Last two weeks</p></div><div class="cols mood">' + md.map(function (x) { return '<div><i style="height:' + (x[1] ? x[1] * 18 + 10 : 0) + '%" title="' + esc(x[1] ? C.moods[x[1] - 1].w : 'No entry') + '"></i></div>'; }).join('') + '</div><div class="colsx">' + md.map(function (x) { return '<span>' + P.dt(x[0]).getDate() + '</span>'; }).join('') + '</div><p class="small muted" style="margin-top:8px">Taller means better. Low days are part of every good story.</p></section>';
    html += '<section class="panel"><div class="sec"><h2>Keep it safe</h2></div><p class="lead">Everything lives on this device. Save a backup now and then, or to move to a new phone.</p><div class="row" style="margin-top:12px"><button class="btn sm" data-act="backup">Save a backup</button><label class="btn sm">Open a backup<input type="file" accept="application/json,.json" hidden data-chg="restore"></label><button class="btn sm ghost" data-act="settings">Settings</button></div></section>';
    return { title: 'Progress', html: html, after: function () { A.photo.get('goal').then(function (u) { var e = $('#goalpic'); if (e && u) { e.innerHTML = '<img src="' + u + '" alt="Your goal picture">'; var b = $('#goaldel'); if (b) b.hidden = false; } }); } };
  };
  A.acts.pm = function (t) { var y = +PM.slice(0, 4), m = +PM.slice(5, 7) + +t.dataset.d; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } PM = y + '-' + String(m).padStart(2, '0'); A.refresh(); };
  A.chg.goalpic = function (t) { var f = t.files && t.files[0]; if (!f) return; A.photo.read(f).then(function (u) { return A.photo.put('goal', u); }).then(function () { A.refresh(); A.toast('Saved on this phone only.'); }, function () { A.toast('That picture would not open.'); }); };
  A.acts.goaldel = function () { A.photo.del('goal').then(function () { A.refresh(); }); };
  A.acts.ckadd = function () { A.dialog('ck', 'Check-in', '<p class="lead">Same time of day each time, ideally in the morning. Leave anything blank.</p><div class="form3"><label class="f">Waist, inches<input class="field" id="ck-waist" inputmode="decimal"></label><label class="f">Hips, inches<input class="field" id="ck-hips" inputmode="decimal"></label><label class="f">Weight, lb (optional)<input class="field" id="ck-w" inputmode="decimal"></label></div><label class="f">How do your clothes fit? How is your energy?<input class="field" id="ck-note" maxlength="140"></label><label class="btn sm">' + ic('camera') + 'Add a photo (stays on this phone)<input type="file" accept="image/*" hidden id="ck-photo"></label><button class="btn primary" data-act="cksave">Save check-in</button>'); };
  A.acts.cksave = function () {
    var d = P.today(), c = { d: d, waist: A.num($('#ck-waist').value), hips: A.num($('#ck-hips').value), w: A.num($('#ck-w').value), note: $('#ck-note').value.trim() }, f = $('#ck-photo').files[0];
    var fin = function () { A.st.checks = A.st.checks.filter(function (x) { return x.d !== d; }).concat([c]); A.save(); A.closeDialogs(); A.refresh(); A.toast('Check-in saved.'); };
    if (f) A.photo.read(f).then(function (u) { return A.photo.put('ck-' + d, u); }).then(function () { c.ph = 1; fin(); }, fin); else fin();
  };
  A.acts.ckdel = function (t) { var d = t.dataset.d; A.st.checks = A.st.checks.filter(function (x) { return x.d !== d; }); A.photo.del('ck-' + d); A.save(); A.refresh(); };
  A.acts.ckphoto = function (t) { A.photo.get('ck-' + t.dataset.d).then(function (u) { if (u) A.dialog('ckp', A.short(t.dataset.d), '<img class="ckimg" src="' + u + '" alt="Your check-in photo">'); }); };
  A.acts.backup = function () {
    var name = 'stronger-backup-' + P.today() + '.json', text = JSON.stringify({ app: 'stronger', v: 1, saved: new Date().toISOString(), state: A.st }), blob = new Blob([text], { type: 'application/json' });
    try { var f = new File([blob], name, { type: 'application/json' }); if (navigator.maxTouchPoints > 0 && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: name }).catch(function () { }); return; } } catch (e) { }
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 900);
    A.toast('Backup saved. Pictures are not included.');
  };
  A.chg.restore = function (t) { var f = t.files && t.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { try { var j = JSON.parse(r.result); if (!j || j.app !== 'stronger' || !j.state || typeof j.state.log !== 'object') throw 0; localStorage.setItem(A.KEY, JSON.stringify(j.state)); location.reload(); } catch (e) { A.toast('That is not a Stronger backup.'); } }; r.readAsText(f); };

  /* ---------------- settings ---------------- */
  function opt(f, v, cur, title, sub) { return '<button class="opt' + (cur === v ? ' on' : '') + '" data-act="pick" data-f="' + f + '" data-v="' + v + '" aria-pressed="' + (cur === v) + '"><span><b>' + title + '</b>' + (sub ? '<br><span class="small muted">' + sub + '</span>' : '') + '</span>' + ic(cur === v ? 'check' : 'next') + '</button>'; }
  var CAREW = [['knee', 'Knees'], ['back', 'Lower back'], ['shoulder', 'Shoulders'], ['wrist', 'Wrists']];
  function daysOpts(cur) { return opt('days', 3, cur, '3 days', 'Full body each time. Lovely when life is full.') + opt('days', 4, cur, '4 days', 'Two lower-body days and two upper. The sweet spot.') + opt('days', 5, cur, '5 days', 'The same four, plus a lighter core and cardio day.'); }
  function expOpts(cur) { return opt('exp', 0, cur, 'I am new to lifting', 'We start with two easy sets and the simplest machines.') + opt('exp', 1, cur, 'It has been a while', 'A gentle first week, then we build.') + opt('exp', 2, cur, 'I lift now', 'Full sets from day one.'); }
  function careOpts(c) { return '<div class="pills">' + CAREW.map(function (k) { return '<label class="pill"><input type="checkbox" data-chg="care" data-k="' + k[0] + '"' + (c[k[0]] ? ' checked' : '') + '><i>' + ic('check') + '</i><b>' + k[1] + '</b></label>'; }).join('') + '</div>'; }
  var ED = null;
  A.acts.settings = function () {
    var st = A.st; ED = { name: st.name, goal: st.goal, label: st.goalLabel, days: st.days, exp: st.exp, care: JSON.parse(JSON.stringify(st.care || {})), faith: !!st.faith };
    drawSettings();
  };
  function drawSettings() {
    var G = window.SP_GIFT;
    A.dialog('settings', 'My plan', '<label class="f">Your name<input class="field" id="s-name" value="' + esc(ED.name) + '" autocomplete="given-name"></label><div class="form3"><label class="f">The day you are working toward<input class="field" id="s-goal" type="date" value="' + esc(ED.goal || '') + '"></label><label class="f">What is that day?<input class="field" id="s-label" value="' + esc((ED.label || '').replace(/^your /, 'my ')) + '" placeholder="my birthday"></label></div>' +
      '<div><h3>Gym days a week</h3><div class="stack">' + daysOpts(ED.days) + '</div></div><div><h3>Where you are starting</h3><div class="stack">' + expOpts(ED.exp) + '</div></div>' +
      '<div><h3>Go easy on</h3>' + careOpts(ED.care) + '<p class="small muted" style="margin-top:8px">The plan picks kinder moves for these areas. That is comfort, not treatment. If something hurts, see your doctor.</p></div>' +
      '<label class="toggle"><input type="checkbox" id="s-faith"' + (ED.faith ? ' checked' : '') + '><i></i><span>Show a Bible verse with the weekly word</span></label>' +
      '<button class="btn primary" data-act="setsave">Save my plan</button>' +
      '<div class="row"><button class="btn sm" data-act="install">' + ic('share') + 'Put it on my Home Screen</button>' + (A.st.gift ? '<a class="btn sm" href="#letter">' + ic('mail') + 'My letter</a>' : '') + (G ? '<button class="btn sm" data-act="phrase">' + ic('lock') + (A.st.gift ? 'Enter my phrase again' : 'I have a phrase') + '</button>' : '') + '<button class="btn sm ghost" data-act="erase">Erase everything</button></div>' +
      '<p class="fine">' + esc(C.safety) + '</p><p class="fine">The how-to and daily videos belong to the people who made them and play from YouTube. Photos are from Unsplash. Bible verses are from the World English Bible. Nothing you enter leaves this device.</p>');
  }
  function readSettings() { var n = $('#s-name'); if (!n) return; ED.name = n.value; ED.goal = $('#s-goal').value; ED.label = $('#s-label').value; ED.faith = $('#s-faith').checked; }
  A.acts.pick = function (t) { var f = t.dataset.f, v = +t.dataset.v; if (OB) { readOb(); OB.d[f] = v; return A.views.welcome(); } readSettings(); ED[f] = v; drawSettings(); };
  A.chg.care = function (t) { var c = OB ? OB.d.care : ED.care; if (t.checked) c[t.dataset.k] = true; else delete c[t.dataset.k]; };
  function labelOf(s) { s = String(s || '').trim().replace(/^my\b/i, 'your'); return s || 'your goal day'; }
  A.acts.setsave = function () {
    readSettings(); var st = A.st;
    st.name = ED.name.trim(); if (/^\d{4}-\d\d-\d\d$/.test(ED.goal)) st.goal = ED.goal; st.goalLabel = labelOf(ED.label);
    if (st.days !== ED.days) { st.days = ED.days; st.idx = 0; }
    st.exp = ED.exp; st.care = ED.care; st.faith = ED.faith; A.save(); A.closeDialogs(); A.refresh(); A.toast('Plan saved.');
  };
  A.acts.erase = function () { A.dialog('erase', 'Erase everything?', '<p class="lead">This clears your plan, your record and your pictures from this device. It cannot be undone. Save a backup first if you might want it.</p><div class="row"><button class="btn primary" data-act="erase2">Yes, erase it all</button><button class="btn" data-act="close">Keep everything</button></div>'); };
  A.acts.erase2 = function () { try { localStorage.removeItem(A.KEY); localStorage.removeItem('stronger.session'); } catch (e) { } try { indexedDB.deleteDatabase('stronger'); } catch (e) { } location.hash = ''; location.reload(); };
  A.acts.phrase = function () { A.dialog('phrase', 'Your phrase', '<p class="lead">' + (A.st.gift ? 'Type your phrase again to bring in the newest version of your letter. Nothing you have logged will change.' : 'If someone gave you a phrase with this app, type it here.') + '</p><input class="field" id="phrase2" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="Your phrase"><button class="btn primary" data-act="unlock2">Open my gift</button>'); };
  A.acts.unlock2 = function () { var v = $('#phrase2').value; unlock(v).then(function (g) { var st = A.st, had = !!st.gift; st.gift = g; st.gk = normp(v); st.gm = (window.SP_GIFT || {}).mac; if (!st.name && g.name) st.name = g.name; if (!had && g.date) { st.goal = g.date; st.goalLabel = g.label || st.goalLabel; } A.save(); A.closeDialogs(); A.go('letter'); }, function (e) { A.toast(e && e.message === 'off' ? 'This needs a secure page (https).' : 'That phrase did not open it. Check the spelling.'); }); };
  A.acts.install = function () {
    if (installEvt) { var ev = installEvt; installEvt = null; try { var pr = ev.prompt(); if (pr && pr.catch) pr.catch(installSteps); return; } catch (x) { } }
    installSteps();
  };
  function installSteps() {
    var steps = IOS ? ['Open this page in Safari (not inside another app).', 'Tap the Share button: the square with an arrow pointing up. On the newest iPhones, tap the three dots (\u2022\u2022\u2022) next to the address bar first, then Share.', 'Scroll down and tap Add to Home Screen.', 'Tap Add. Then open Stronger from your Home Screen, not from Safari.'] : SILK ? ['Open this page in the Silk browser.', 'Tap the menu button (the three dots).', 'Tap Add to Home Screen, then Add. On some tablets it is called Add shortcut or Pin to Home.', 'Open Stronger from the tablet\'s Home screen.'] : ['Open this page in Chrome.', 'Tap the menu button (three dots).', 'Tap Add to Home screen, or Install app.', 'Open Stronger from your Home screen.'];
    A.dialog('install', 'Put it on your Home Screen', (ALONE ? '<p class="note green">It is already on your Home Screen. You are all set.</p>' : '') + '<ol class="how">' + steps.map(function (s) { return '<li><span>' + esc(s) + '</span></li>'; }).join('') + '</ol><p class="small muted">It then opens full screen like any app, and keeps your plan on that device. What you save in one place does not copy itself to another device; use Save a backup on the Progress page to move it.</p>', { keep: !!OB });
  };

  /* ---------------- the first-time welcome ---------------- */
  var OB = null;
  function stepsOf() { return ['hello'].concat(OB.gift ? ['letter'] : [], ['you', 'days', 'exp', 'care', 'faith', 'ready']); }
  function nav(nextLabel, noBack) { return '<div class="obnav">' + (noBack ? '' : '<button class="btn" data-act="obback">' + ic('back') + 'Back</button>') + '<button class="btn primary grow" data-act="obnext">' + (nextLabel || 'Next') + '</button></div>'; }
  function obStep() {
    var S = stepsOf(), k = S[OB.i], d = OB.d, G = window.SP_GIFT, n = S.length - 2, no = S.indexOf(k) - (OB.gift ? 1 : 0), kick = '<p class="kick">Step ' + no + ' of ' + (OB.gift ? n - 1 : n) + '</p>';
    if (k === 'hello') return '<div class="ob first">' + A.bg('welcome', 1100, true) + '<div class="obin"><h1 class="disp big">Stron<span class="ol">ger</span></h1><p class="lead">A strength plan for one woman, one day at a time: your workouts, your food, your recovery, and something to lift you up every day.</p>' +
      (IOS && !ALONE ? '<div class="note gold"><b>First, put this on your Home Screen.</b> Tap the Share button (on the newest iPhones it is inside the three dots \u2022\u2022\u2022 next to the address bar), then Add to Home Screen, and open it from there. Then everything you save stays put. <button class="lk" data-act="install">Show me how</button></div>' : '') +
      (G && !OB.gift ? '<label class="f">Were you given a phrase?<input class="field" id="phrase" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Type it here"></label><button class="btn primary cta" data-act="unlock">Open my gift</button><button class="lk center" data-act="obnext">I do not have one</button>' : '<button class="btn primary cta" data-act="obnext">Begin</button>') +
      '<p class="fine">' + esc(C.safety) + '</p></div></div>';
    if (k === 'letter') return '<div class="ob">' + letterHTML(OB.gift, '<button class="btn primary cta" data-act="obnext">Begin</button>') + '</div>';
    var body;
    if (k === 'you') body = kick + '<h1 class="disp">About <span class="ol">you</span></h1><label class="f">What should I call you?<input class="field" id="ob-name" value="' + esc(d.name) + '" autocomplete="given-name" placeholder="Your first name"></label>' +
      (OB.gift && OB.gift.date ? '<p class="note gold">Your plan runs to <b>' + esc(A.fmt(OB.gift.date, { month: 'long', day: 'numeric', year: 'numeric' })) + '</b>, ' + esc(OB.gift.label || 'your goal day') + '. You can change that later in My plan.</p>' : '<label class="f">Is there a day you are working toward?<input class="field" id="ob-goal" type="date" value="' + esc(d.goal) + '"></label><label class="f">What is that day?<input class="field" id="ob-label" value="' + esc(d.label) + '" placeholder="my birthday"></label><p class="small muted">Leave these blank for a 20-week plan.</p>') + nav();
    else if (k === 'days') body = kick + '<h1 class="disp">Gym <span class="ol">days</span></h1><p class="lead">How many days can you get to the gym most weeks? Pick what you will really do. You can change it any time.</p><div class="stack">' + daysOpts(d.days) + '</div>' + nav();
    else if (k === 'exp') body = kick + '<h1 class="disp">Where <span class="ol">you are</span></h1><p class="lead">There is no wrong answer. It only sets how the first week feels.</p><div class="stack">' + expOpts(d.exp) + '</div>' + nav();
    else if (k === 'care') body = kick + '<h1 class="disp">Go <span class="ol">easy on</span></h1><p class="lead">Is there anywhere you would like the plan to be kinder to? Tap any that apply, or none.</p>' + careOpts(d.care) + '<p class="small muted">The plan will choose gentler moves for those areas. That is comfort, not treatment. If something hurts, see your doctor.</p>' + nav();
    else if (k === 'faith') body = kick + '<h1 class="disp">Your <span class="ol">spirit</span></h1><p class="lead">Each week has a word to think about, like Begin, Courage or Grace. Would you like a Bible verse with it?</p><div class="stack">' + opt('faith', 1, d.faith, 'Yes, include a verse', 'From the World English Bible.') + opt('faith', 0, d.faith, 'No, keep it simple', 'The weekly word and a question to think about.') + '</div>' + nav();
    else { var tmp = draft(), w = P.where(tmp), first = P.session(tmp, P.keyAt(tmp, 0)); body = '<p class="kick">All set' + (d.name.trim() ? ', ' + esc(d.name.trim()) : '') + '</p><h1 class="disp">Your plan <span class="ol">is ready</span></h1><div class="stats two"><div class="stat"><b>' + w.total + '</b><span>weeks to ' + esc(tmp.goalLabel) + '</span></div><div class="stat"><b>' + tmp.days + '</b><span>gym days a week</span></div></div><p class="lead">Four phases: Foundation, Build, Strengthen, Define. First up is <b>' + esc(first.name) + '</b>, about ' + first.minutes + ' minutes. On hard days there is a gentle day that still counts.</p><p class="fine">' + esc(C.safety) + '</p>' + nav('See today'); }
    return '<div class="ob"><div class="obin">' + body + '</div></div>';
  }
  function draft() { var d = OB.d, st = P.defaults(), t = P.today(); st.name = d.name.trim(); st.start = t; st.goal = /^\d{4}-\d\d-\d\d$/.test(d.goal) && d.goal > t ? d.goal : P.add(P.monday(t), 19 * 7 + 4); st.goalLabel = labelOf(d.label); st.days = d.days; st.exp = d.exp; st.care = d.care; st.faith = !!d.faith; st.gift = OB.gift || null; return st; }
  A.views.welcome = function () {
    if (!OB) OB = { i: 0, d: { name: '', days: 4, exp: 1, care: {}, faith: null, goal: '', label: '' }, gift: null };
    var el = $('#welcome'); if (!el) { el = document.createElement('div'); el.id = 'welcome'; document.body.appendChild(el); }
    el.innerHTML = obStep(); window.scrollTo(0, 0);
  };
  function readOb() { var n = $('#ob-name'); if (n) OB.d.name = n.value; var g = $('#ob-goal'); if (g) { OB.d.goal = g.value; OB.d.label = $('#ob-label').value; } }
  A.acts.obback = function () { readOb(); OB.i = Math.max(0, OB.i - 1); A.views.welcome(); };
  A.acts.obnext = function () {
    readOb(); var S = stepsOf(), k = S[OB.i];
    if (k === 'faith' && OB.d.faith === null) OB.d.faith = 0;
    if (k === 'ready') { var st = draft(), keepSeen = A.st.seen; Object.keys(st).forEach(function (f) { A.st[f] = st[f]; }); A.st.seen = keepSeen || {}; if (OB.gift) { A.st.gk = OB.gk; A.st.gm = (window.SP_GIFT || {}).mac; } A.st.set = true; A.save(); OB = null; if (location.hash && location.hash !== '#today') location.hash = 'today'; A.render(); return; }
    OB.i++; A.views.welcome();
  };
  A.acts.unlock = function (t) {
    var v = $('#phrase').value; if (!v.trim()) return A.toast('Type your phrase first.');
    t.disabled = true;
    unlock(v).then(function (g) { OB.gift = g; OB.gk = normp(v); OB.d.name = g.name || ''; OB.d.goal = g.date || ''; OB.d.label = g.label || ''; OB.i = 1; A.views.welcome(); }, function (e) { t.disabled = false; A.toast(e && e.message === 'off' ? 'This needs a secure page (https).' : 'That phrase did not open it. Check the spelling.'); });
  };

  /* if the letter or the notes change after she has opened her gift, bring the new ones in quietly the next time she opens the app */
  window.addEventListener('DOMContentLoaded', function () { var st = A.st, G = window.SP_GIFT; if (st.set && st.gift && st.gk && G && st.gm !== G.mac) unlock(st.gk).then(function (g) { st.gift = g; st.gm = G.mac; A.save(); A.refresh(); }, function () { }); });

  /* keep working without a signal (only on a real web address) */
  if ('serviceWorker' in navigator && !/[?&]nosw/.test(location.search) && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
})();
