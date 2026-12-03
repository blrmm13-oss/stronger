/* Stronger: the Today page and the workout itself (warm-up, each lift with its sets, the stretch, the finish). */
(function () {
  'use strict';
  var A = window.SA, P = A.P, M = A.M, C = A.C, MD = A.MD, esc = A.esc, ic = A.ic, $ = A.$, $$ = A.$$;
  var SKEY = 'stronger.session';
  var ROLE = { main: 'Main lift', acc: 'Builder', iso: 'Shaper', core: 'Core', cardio: 'Cardio' };

  function greeting() { var h = new Date().getHours(); return (h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening') + (A.st.name ? ', ' + A.st.name : ''); }
  function countdown(w) { var lab = A.st.goalLabel || 'your goal day'; return w.daysLeft > 1 ? w.daysLeft + ' days to ' + lab : w.daysLeft === 1 ? 'Tomorrow is ' + lab : w.daysLeft === 0 ? 'Today is ' + lab : 'You made it past ' + lab; }
  A.countdown = countdown;
  function weekStrip() {
    var t = P.today(), st = A.st;
    return '<div class="week">' + P.weekDates(t).map(function (d) {
      var l = st.log[d] || {}, w = l.w, full = w && !w.gentle, cls = 'dc' + (full ? ' done' : w || l.walk ? ' soft' : '') + (d === t ? ' today' : '') + (d > t ? ' off' : '');
      return '<span class="' + cls + '"><span class="wd">' + A.fmt(d, { weekday: 'short' }).slice(0, 2) + '</span><span class="cw"><b>' + (full ? ic('check') : P.dt(d).getDate()) + '</b></span></span>';
    }).join('') + '</div>';
  }
  /* the daily video: her favorite if she chose one, otherwise a new one each day, taking turns between kinds */
  function dailyList() {
    var by = {}, order = ['mindset', 'story', 'boost', 'learn', 'calm'].concat(A.st.faith ? ['faith'] : []), out = [], more = true, i = 0;
    MD.daily.forEach(function (d) { (by[d.tag] = by[d.tag] || []).push(d); });
    while (more) { more = false; order.forEach(function (t) { if (by[t] && by[t][i]) { out.push(by[t][i]); more = true; } }); i++; }
    return out;
  }
  function dailyVideo() { var all = dailyList(); if (!all.length) return null; var f = A.st.fav && MD.daily.filter(function (d) { return d.v === A.st.fav; })[0]; return f || all[P.dayNo(A.st) % all.length]; }
  A.dailyList = dailyList; A.dailyVideo = dailyVideo;
  function theme() { var w = P.where(A.st); return C.themes[w.party ? C.themes.length - 1 : (w.week - 1) % (C.themes.length - 1)]; }
  A.theme = theme;

  function heroNext(ses, open, soft, bonus) {
    var notes = ses.back ? 'Welcome back. Today is lighter on purpose.' : ses.party ? 'Celebration week: short, easy sessions.' : ses.reset ? 'Easy week on purpose: one set fewer.' : bonus ? 'You already hit your week. This one is a bonus.' : '';
    return '<section class="hero wordy" data-w="' + esc(ses.short) + '">' + A.bg(ses.type, 1100, true) +
      '<div class="htop"><span class="tag ' + (soft ? 'gold' : 'red') + '">' + (soft ? 'Gentle day done' : open ? 'In progress' : 'Next session') + '</span><span class="tag">' + ic('clock') + 'About ' + ses.minutes + ' min</span></div>' +
      '<div class="hbot"><p class="kick">' + esc(ses.phase) + ' · ' + ses.work.length + ' moves</p><h1 class="disp">' + A.words(ses.name) + '</h1><p class="why">' + esc(soft ? 'Feeling up to more? Your session is still here.' : ses.why) + '</p>' + (notes ? '<p class="chip gold">' + esc(notes) + '</p>' : '') +
      '<div class="act"><button class="btn primary cta" data-act="start" data-key="' + ses.key + '"' + (open ? ' data-resume="1"' : '') + '>' + (open ? 'Continue workout' : 'Start workout') + '</button>' +
      '<div class="trio"><a class="btn sm" href="#session-' + ses.key + '">See the list</a>' + (soft ? '' : '<button class="btn sm" data-act="start" data-key="gentle">Gentle day</button><button class="btn sm" data-act="rest">Rest today</button>') + '</div></div></div></section>';
  }
  function heroDone(w) {
    return '<section class="hero">' + A.bg('done', 1100, true) + '<div class="htop"><span class="tag ok">' + ic('check') + 'Done today</span></div><div class="hbot"><p class="kick">' + esc(w.name) + '</p><h1 class="disp">Well <span class="ol">done</span></h1>' +
      '<p class="why">' + (w.min ? (w.min === 1 ? '1 minute' : w.min + ' minutes') : 'Finished') + (w.n ? ', ' + w.n + ' sets' : '') + '. Eat well, drink water, and let it sink in.</p><div class="act"><div class="trio"><button class="btn sm" data-act="start" data-key="unwind">Evening unwind</button><a class="btn sm" href="#plan">See what is next</a></div></div></div></section>';
  }
  function heroRest(l) {
    return '<section class="hero">' + A.bg('rest', 1100, true) + '<div class="htop"><span class="tag">Rest day</span></div><div class="hbot"><h1 class="disp">Rest <span class="ol">well</span></h1><p class="why">Rest is part of the plan. A walk and a stretch are perfect today.</p>' +
      '<div class="act"><div class="trio"><button class="btn sm" data-act="start" data-key="stretch">10-minute stretch</button><button class="btn sm' + (l.walk ? ' good' : '') + '" data-act="win" data-k="move">' + (l.walk ? ic('check') + 'Walked' : 'I walked today') + '</button><button class="btn sm ghost" data-act="unrest">Train after all</button></div></div></div></section>';
  }
  A.views.today = function () {
    var st = A.st, t = P.today(), w = P.where(st, t), l = A.L(t), s = P.stats(st), key = P.keyAt(st, st.idx), ses = P.session(st, key, t), open = saved();
    var done = l.w && !l.w.gentle, soft = !!(l.w && l.w.gentle);
    if (open && (open.key === 'gentle' || P.ROUTINES[open.key])) open = null;
    else if (open && open.key !== key) ses = P.session(st, open.key, t) || ses;
    var html = '<section class="panel hi"><p class="kick">' + (w.after ? 'Beyond your goal day' : 'Week ' + w.week + ' of ' + w.total + ' · ' + (w.party ? 'Celebrate' : w.phase.name)) + '</p><h1>' + esc(greeting()) + '</h1><p class="muted">' + esc(countdown(w)) + '. ' + s.week + ' of ' + st.days + ' sessions this week.</p>' + weekStrip() + '</section>';
    html += done ? heroDone(l.w) : l.r && !open ? heroRest(l) : heroNext(ses, open, soft, s.week >= st.days);
    var prot = l.prot || 0, moved = !!(l.w || l.walk);
    html += '<section class="panel"><div class="sec"><h2>Three small wins</h2><p>Tap to mark</p></div><div class="wins">' +
      '<button class="win' + (moved ? ' on' : '') + '" data-act="win" data-k="move"><i>' + ic(moved ? 'check' : 'walk') + '</i><b>Move</b><span>A workout or a walk</span></button>' +
      '<button class="win' + (prot >= 3 ? ' on' : '') + '" data-act="win" data-k="fuel"><i><em>' + prot + '</em>/4</i><b>Fuel</b><span>Protein servings</span></button>' +
      '<button class="win' + (l.mind ? ' on' : '') + '" data-act="win" data-k="mind"><i>' + ic(l.mind ? 'check' : 'heart') + '</i><b>Mind</b><span>One quiet minute</span></button></div></section>';
    var g = st.gift, notes = g && g.notes && g.notes.length ? g.notes : null;
    html += '<section class="panel word"><p class="kick">For today</p><p class="quote">' + esc(C.lines[P.dayNo(st) % C.lines.length]) + '</p>' + (notes ? '<div class="from"><p class="kick">From ' + esc(g.from || 'someone who loves you') + '</p><p class="hand">' + esc(notes[P.dayNo(st) % notes.length]) + '</p></div>' : '') + '</section>';
    var v = dailyVideo();
    if (v) html += '<section class="panel"><div class="sec"><h2>Today\'s video</h2><a class="lk" href="#mind">All videos' + ic('next') + '</a></div><button class="vid" data-act="video"><span class="pic">' + A.img(A.ytImg(v.v, v.k || 'hqdefault')) + '<span class="pb"><i>' + ic('play', 'f') + '</i></span>' + (l.vid ? '<span class="tag ok">' + ic('check') + 'Watched</span>' : '') + '</span><b>' + esc(v.t) + '</b><span class="muted small">' + esc([v.s, v.l && v.l !== 'unknown' ? v.l : ''].filter(Boolean).join(' · ')) + '</span>' + (v.why ? '<span class="small">' + esc(v.why) + '</span>' : '') + '</button></section>';
    var md = C.moods.filter(function (m) { return m.k === l.mood; })[0];
    html += '<section class="panel"><div class="sec"><h2>How are you today?</h2></div><div class="moods">' + C.moods.map(function (m) { return '<button data-act="mood" data-k="' + m.k + '" aria-pressed="' + (l.mood === m.k) + '">' + esc(m.w) + '</button>'; }).join('') + '</div>' +
      (md ? '<p class="note' + (md.k >= 4 ? ' green' : md.k === 3 ? ' gold' : '') + '" style="margin-top:12px">' + esc(md.say) + '</p>' + (md.k <= 2 ? '<div class="row" style="margin-top:10px"><button class="btn sm" data-act="start" data-key="gentle">Gentle day</button><button class="btn sm" data-act="heavy">A plan for heavy days</button><button class="btn sm" data-act="breathe">Breathe for a minute</button></div>' : '') : '') + '</section>';
    html += '<p class="fine">' + esc(C.safety) + '</p>';
    return { title: 'Today', html: html };
  };

  A.acts.rest = function () { A.L(P.today(), true).r = true; A.save(); A.refresh(); };
  A.acts.unrest = function () { delete A.L(P.today(), true).r; A.save(); A.refresh(); };
  A.acts.win = function (t) {
    var l = A.L(P.today(), true), k = t.dataset.k;
    if (k === 'move') { if (l.w) return A.toast('Already done today.'); l.walk = !l.walk; }
    else if (k === 'fuel') l.prot = ((l.prot || 0) + 1) % 5;
    else l.mind = !l.mind;
    A.save(); A.refresh();
  };
  A.acts.mood = function (t) { var l = A.L(P.today(), true), k = +t.dataset.k; l.mood = l.mood === k ? 0 : k; A.save(); A.refresh(); };
  A.acts.video = function () { var v = dailyVideo(); if (v) A.videoSheet(v, { fav: true }); };
  A.acts.fav = function (t) { A.st.fav = A.st.fav === t.dataset.v ? null : t.dataset.v; A.save(); A.closeDialogs(); A.toast(A.st.fav ? 'This will be your video every day.' : 'Back to a new video each day.'); A.refresh(); };
  A.onPlay = function (v) { var d = dailyVideo(), l = A.L(P.today(), true); if (d && d.v === v) { l.vid = true; l.mind = true; A.save(); } };

  /* ================= the workout ================= */
  var PL = null, timer = null, lock = null;
  function raw() { try { return JSON.parse(localStorage.getItem(SKEY)); } catch (e) { return null; } }
  function saved() { var s = raw(); return s && s.date === P.today() ? s : null; }
  function keep() { if (!PL || (PL.ses && PL.ses.routine)) return; try { localStorage.setItem(SKEY, JSON.stringify({ key: PL.key, date: PL.date, at: PL.at, i: PL.i, sets: PL.sets, sw: PL.sw, warm: PL.warm, ci: PL.ci, feel: PL.feel })); } catch (e) { } }
  function drop() { try { localStorage.removeItem(SKEY); } catch (e) { } }
  function buildSes() { var k = PL.key; return k === 'gentle' ? P.gentle() : P.ROUTINES[k] ? P.routine(k) : P.session(A.st, k, PL.date, PL.sw); }
  function round5(n) { return Math.max(0, Math.round(n / 5) * 5); }
  function rows(it, back) {
    var m = M[it.id], last = A.st.lifts[it.id] || [], adv = P.advice(it, last), out = [];
    for (var k = 0; k < it.sets; k++) {
      var l = last[k] || last[last.length - 1], w = '';
      if (m.wt && l && l[0] && !it.bw) w = back ? round5(l[0] * 0.9) : adv.t === 'up' ? (m.assist ? Math.max(0, l[0] - (m.inc || 10)) : l[0] + (m.inc || 5)) : l[0];
      var r = it.unit === 'min' || it.unit === 'sec' || !l || adv.t === 'up' ? it.lo : Math.max(it.lo, Math.min(it.hi, l[1] || it.lo));
      out.push({ w: w === '' ? '' : String(w), r: String(r), ok: false });
    }
    return out;
  }
  function setup() {
    var s = PL.ses = buildSes();
    PL.steps = (s.warm.length ? [{ t: 'warm' }] : []).concat(s.work.map(function (it, k) { return { t: 'lift', k: k }; }), s.cool.length ? [{ t: 'cool' }] : [], [{ t: 'done' }]);
    s.work.forEach(function (it) { if (!PL.sets[it.id]) PL.sets[it.id] = rows(it, s.back); });
    PL.i = Math.max(0, Math.min(PL.i || 0, PL.steps.length - 1));
  }
  /* a workout that was left open: keep what she did, then clear it */
  function flush(s) { var hold = PL; try { PL = s; PL.sw = PL.sw || {}; PL.sets = PL.sets || {}; PL.warm = PL.warm || {}; PL.at = Math.max(PL.at || 0, Date.now() - 90 * 60000); setup(); if (PL.ses && ticked()) commit(); } catch (e) { } PL = hold; drop(); }
  function begin(key) {
    var s = P.ROUTINES[key] ? null : saved();
    if (s && s.key !== key) { flush(s); s = null; }
    PL = s || { key: key, date: P.today(), at: Date.now(), i: 0, sets: {}, sw: {}, warm: {}, ci: 0, feel: 0 };
    PL.rest = null; PL.hold = null; PL.cool = null;
    setup(); if (!PL.ses) { PL = null; return; }
    keep(); document.body.style.overflow = 'hidden'; show(); awake();
    if (!timer) timer = setInterval(tickAll, 250);
  }
  function end() { if (timer) clearInterval(timer); timer = null; var e = $('.player'); if (e) e.remove(); document.body.style.overflow = ''; PL = null; if (lock) { try { lock.release(); } catch (x) { } lock = null; } }
  function awake() { if (navigator.wakeLock && navigator.wakeLock.request) navigator.wakeLock.request('screen').then(function (l) { lock = l; }, function () { }); }
  document.addEventListener('visibilitychange', function () { if (PL && document.visibilityState === 'visible') awake(); });
  function itemOf(id) { return PL.ses.work.filter(function (it) { return it.id === id; })[0]; }
  function ticked() { var n = 0; Object.keys(PL.sets).forEach(function (id) { if (itemOf(id)) PL.sets[id].forEach(function (r) { if (r.ok) n++; }); }); return n; }

  function tickBtn(id, k, on) { return '<button class="tick" data-act="tick" data-id="' + id + '" data-k="' + k + '" aria-pressed="' + !!on + '" aria-label="Set ' + (k + 1) + ' done">' + ic('check') + '</button>'; }
  function setsHTML(it) {
    var m = M[it.id], a = PL.sets[it.id], u = it.unit, unitW = m.assist ? 'lb help' : m.hand ? 'lb each' : 'lb';
    if (u === 'min') return '<div class="sets"><div class="setrow' + (a[0].ok ? ' ok' : '') + '"><b>' + ic('clock') + '</b><label class="numf"><input inputmode="numeric" data-inp="set" data-id="' + it.id + '" data-k="0" data-f="r" value="' + esc(a[0].r) + '" aria-label="Minutes"><span>min</span></label><span class="grow small muted">Use the machine\'s own clock.</span>' + tickBtn(it.id, 0, a[0].ok) + '</div></div>';
    return '<div class="sets">' + a.map(function (r, k) {
      var hold = PL.hold && PL.hold.id === it.id && PL.hold.k === k;
      return '<div class="setrow' + (r.ok ? ' ok' : '') + '"><b>' + (k + 1) + '</b>' +
        (m.wt && !it.bw ? '<label class="numf"><input inputmode="decimal" placeholder="' + (m.assist ? '0' : '–') + '" data-inp="set" data-id="' + it.id + '" data-k="' + k + '" data-f="w" value="' + esc(r.w) + '" aria-label="Weight, set ' + (k + 1) + '"><span>' + unitW + '</span></label>' : u === 'sec' ? '' : '<span class="numf none">Body weight</span>') +
        '<label class="numf"><input inputmode="numeric" data-inp="set" data-id="' + it.id + '" data-k="' + k + '" data-f="r" value="' + esc(r.r) + '" aria-label="' + (u === 'sec' ? 'Seconds' : 'Reps') + ', set ' + (k + 1) + '"><span>' + (u === 'sec' ? 'sec' : 'reps') + (it.each ? ' each' : '') + '</span></label>' +
        (u === 'sec' ? '<button class="btn sm holdb" data-act="hold" data-id="' + it.id + '" data-k="' + k + '" id="hold-' + k + '">' + (hold ? '…' : 'Start') + '</button>' : '') + tickBtn(it.id, k, r.ok) + '</div>';
    }).join('') + '<button class="lk" data-act="addset" data-id="' + it.id + '">' + ic('plus') + 'Add a set</button></div>';
  }
  function foot(mid) { return '<div class="pf two"><button class="btn" data-act="pback" aria-label="Back"' + (PL.i === 0 ? ' disabled' : '') + '>' + ic('back') + '</button>' + mid + '</div>'; }
  function show() {
    var st = PL.steps[PL.i], s = PL.ses, el = $('.player'), bgu = '', body, f;
    if (!el) { el = document.createElement('div'); el.className = 'player'; document.body.appendChild(el); }
    var head = '<div class="ph"><button class="ib" data-act="pclose" aria-label="Close the workout">' + ic('x') + '</button><div class="pbar"><i style="width:' + Math.round(PL.i / (PL.steps.length - 1) * 100) + '%"></i></div><button class="ib" data-act="plist" aria-label="Everything in this workout">' + ic('list') + '</button></div>';
    var nextLabel = function () { var n = PL.steps[PL.i + 1]; return !n ? 'Finish' : n.t === 'lift' ? (st.t === 'warm' ? 'Start lifting' : 'Next move') : n.t === 'cool' ? 'Stretch' : 'Finish'; };
    if (st.t === 'warm') {
      bgu = (A.hero(s.type, 700) || {}).u;
      body = '<div class="pm lg"><div class="lgtx"><p class="kick">' + esc(s.name) + '</p><h2>Warm <span class="ol">up</span></h2><p class="amt">About ' + (s.gentle ? 6 : 8) + ' minutes</p><p class="coach">' + esc(s.effort) + '</p></div><div class="minis warm">' +
        s.warm.map(function (it, k) { var on = !!PL.warm[k]; return '<div class="mini' + (on ? ' on' : '') + '"><button class="pbtn" data-act="sheet" data-id="' + it.id + '" aria-label="How to do ' + esc(M[it.id].n) + '">' + A.pic(it.id) + '</button><span><b>' + esc(M[it.id].n) + '</b><br><span class="small muted">' + esc(P.warmAmount(it)) + '</span></span><button class="tick" data-act="warm" data-k="' + k + '" aria-pressed="' + on + '" aria-label="Done">' + ic('check') + '</button></div>'; }).join('') + '</div></div>';
      f = foot('<button class="btn big primary" data-act="pnext">' + nextLabel() + '</button>');
    } else if (st.t === 'lift') {
      var it = s.work[st.k], m = M[it.id], adv = P.advice(it, A.st.lifts[it.id]), allok = PL.sets[it.id].every(function (r) { return r.ok; });
      bgu = A.shot(it.id);
      body = '<div class="pm lg"><button class="lgpic" data-act="sheet" data-id="' + it.id + '" data-ctx="swap" aria-label="How to do it">' + A.pic(it.id, { big: true, eager: true }) + '<span class="tag">' + ic('play', 'f') + 'How to</span></button>' +
        '<div class="lgtx"><p class="kick">' + (it.fin ? 'Finisher' : 'Move ' + (st.k + 1) + ' of ' + s.work.length) + ' · ' + ROLE[it.role] + '</p><h2>' + A.words(m.n) + '</h2><p class="amt">' + esc(P.amount(it)) + (it.rest ? '<span> · rest ' + A.restWords(it.rest) + '</span>' : '') + '</p>' +
        '<p class="coach ' + (s.back ? 'same' : adv.t) + '">' + esc(it.fin ? 'One minute brisk, one minute easy. ' + m.cue : s.back && (A.st.lifts[it.id] || []).length ? 'Welcome back. A little lighter than last time is perfect.' : adv.text) + '</p></div>' + setsHTML(it) +
        '<div class="restbar" id="rest" hidden><b id="restt">0:00</b><span>Rest</span><i><em id="restl"></em></i><button class="lk" data-act="skiprest">Skip</button></div>' +
        '<div class="lgacts"><button class="lk" data-act="sheet" data-id="' + it.id + '" data-ctx="swap">' + ic('info') + 'How to do it</button><button class="lk" data-act="sheet" data-id="' + it.id + '" data-ctx="swap">' + ic('swap') + 'Swap this move</button></div></div>';
      f = foot('<button class="btn big' + (allok ? ' primary' : '') + '" data-act="pnext">' + nextLabel() + '</button>');
    } else if (st.t === 'cool') {
      var ci = Math.min(PL.ci || 0, s.cool.length - 1), c = s.cool[ci], cm = M[c.id], run = PL.cool;
      bgu = A.shot(c.id);
      body = '<div class="pm lg"><button class="lgpic" data-act="sheet" data-id="' + c.id + '" aria-label="How to do it">' + A.pic(c.id, { big: true, eager: true }) + '<span class="tag">' + ic('play', 'f') + 'How to</span></button>' +
        '<div class="lgtx"><p class="kick">Stretch ' + (ci + 1) + ' of ' + s.cool.length + '</p><h2>' + A.words(cm.n) + '</h2><p class="amt">' + c.sec + ' seconds' + (c.each ? ' each side' : '') + '</p><p class="coach">' + esc(cm.cue) + '</p></div>' +
        '<div class="coolbox"><div class="clock" id="coolclock">' + A.mmss(run && run.until ? (run.until - Date.now()) / 1000 : c.sec) + '</div><p class="muted" id="coolside">' + (c.each ? (run && run.side ? 'Second side' : 'First side') : 'Breathe slowly') + '</p>' +
        '<button class="btn big' + (run && run.until ? '' : ' primary') + '" data-act="coolgo" id="coolbtn">' + (run && run.until ? 'Stop the clock' : run && run.side ? 'Start the other side' : 'Start ' + c.sec + ' seconds') + '</button></div></div>';
      f = foot('<button class="btn big" data-act="coolnext">' + (ci < s.cool.length - 1 ? 'Next stretch' : 'Finish') + '</button>');
    } else {
      var n = ticked(), mins = Math.max(1, Math.round((Date.now() - PL.at) / 60000));
      bgu = (A.hero('done', 700) || {}).u;
      body = '<div class="pm mid"><p class="kick">' + esc(s.name) + '</p><h2>' + (s.routine ? 'All <span class="ol">done</span>' : s.gentle ? 'You <span class="ol">showed up</span>' : 'That is <span class="ol">one more</span>') + '</h2><p class="amt">' + mins + ' min' + (n ? ' · ' + n + ' sets' : '') + '</p>' +
        (s.routine ? '<p class="muted">Slow breath in, long breath out. Nicely done.</p>' : '<p class="muted" style="margin-top:14px">How did that feel?</p><div class="feel">' + [['1', 'Easy'], ['2', 'Just right'], ['3', 'Tough']].map(function (x) { return '<button data-act="feel" data-k="' + x[0] + '" aria-pressed="' + (String(PL.feel) === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>') + '</div>';
      f = foot('<button class="btn big primary" data-act="psave">' + (s.routine ? 'Done' : 'Save workout') + '</button>');
    }
    el.className = 'player' + (st.t === 'done' ? ' fin' : '');
    el.innerHTML = '<div class="pwrap">' + (bgu ? '<div class="pbg"><img src="' + esc(bgu) + '" alt="" onerror="this.remove()"></div>' : '') + head + body + f + '</div>';
    tickAll();
  }
  function tickAll() {
    if (!PL) return; var now = Date.now(), el;
    if (PL.rest) { var left = (PL.rest.until - now) / 1000; el = $('#rest'); if (left <= 0) { PL.rest = null; if (el) el.hidden = true; } else if (el) { el.hidden = false; $('#restt').textContent = A.mmss(left); $('#restl').style.transform = 'scaleX(' + Math.max(0, Math.min(1, left / PL.rest.len)) + ')'; } }
    if (PL.hold) {
      var h = PL.hold, hl = (h.until - now) / 1000, b = $('#hold-' + h.k);
      if (hl <= 0) { if (h.each && !h.side) { h.side = 1; h.until = now + (h.len + 4) * 1000; } else { PL.hold = null; done(h.id, h.k, true); return; } }
      else if (b) b.textContent = hl > h.len ? 'Switch' : A.mmss(hl);
    }
    if (PL.cool && PL.cool.until) {
      var cl = (PL.cool.until - now) / 1000, c = PL.ses.cool[Math.min(PL.ci || 0, PL.ses.cool.length - 1)]; el = $('#coolclock');
      if (cl <= 0) { if (c.each && !PL.cool.side) { PL.cool = { side: 1 }; show(); } else coolNext(); }
      else if (el) el.textContent = A.mmss(cl);
    }
  }
  function done(id, k, on) {
    var a = PL.sets[id], r = a[k], it = itemOf(id); if (!r || !it) return;
    r.ok = on;
    PL.rest = on && it.rest && a.some(function (x) { return !x.ok; }) ? { until: Date.now() + it.rest * 1000, len: it.rest } : null;
    keep(); show();
  }
  function coolNext() { PL.cool = null; if ((PL.ci || 0) < PL.ses.cool.length - 1) { PL.ci = (PL.ci || 0) + 1; } else { PL.i++; } keep(); show(); }
  function scrollTop() { var m = $('.player .pm'); if (m) m.scrollTop = 0; }

  A.acts.start = function (t) { A.closeDialogs(); begin(t.dataset.key); };
  A.acts.pclose = function () { var r = PL.ses.routine, any = ticked() || PL.i > 0; if (!r) { if (any) { keep(); A.toast('Your place is saved for today.'); } else drop(); } end(); A.render(true); };
  A.acts.pback = function () { if (PL.i > 0) { PL.i--; PL.rest = null; PL.hold = null; PL.cool = null; keep(); show(); scrollTop(); } };
  A.acts.pnext = function () { if (PL.i < PL.steps.length - 1) { PL.i++; PL.rest = null; PL.hold = null; keep(); show(); scrollTop(); } };
  A.acts.pjump = function (t) { PL.i = +t.dataset.i; PL.rest = null; PL.hold = null; PL.cool = null; A.closeDialogs(); keep(); show(); scrollTop(); };
  A.acts.plist = function () {
    var s = PL.ses, rowsH = PL.steps.map(function (x, i) {
      var name = x.t === 'warm' ? 'Warm-up' : x.t === 'cool' ? 'Stretch' : x.t === 'done' ? 'Finish' : M[s.work[x.k].id].n, sub = '', p = '';
      if (x.t === 'lift') { var it = s.work[x.k], a = PL.sets[it.id]; sub = P.amount(it) + ' · ' + a.filter(function (r) { return r.ok; }).length + ' of ' + a.length + ' done'; p = A.pic(it.id); }
      else p = '<span class="pic"><span class="ph">' + ic(x.t === 'warm' ? 'sun' : x.t === 'cool' ? 'leaf' : 'flag') + '</span></span>';
      return '<button class="mini' + (i === PL.i ? ' on' : '') + '" data-act="pjump" data-i="' + i + '">' + p + '<span><b>' + esc(name) + '</b>' + (sub ? '<br><span class="small muted">' + esc(sub) + '</span>' : '') + '</span>' + ic('next') + '</button>';
    }).join('');
    A.dialog('plist', s.name, '<div class="minis">' + rowsH + '</div>', { keep: true });
  };
  A.acts.warm = function (t) { PL.warm[t.dataset.k] = !PL.warm[t.dataset.k]; keep(); show(); };
  A.acts.tick = function (t) { var id = t.dataset.id, k = +t.dataset.k; PL.hold = null; done(id, k, !PL.sets[id][k].ok); };
  A.acts.addset = function (t) { var a = PL.sets[t.dataset.id], l = a[a.length - 1]; a.push({ w: l ? l.w : '', r: l ? l.r : '', ok: false }); keep(); show(); };
  A.acts.skiprest = function () { PL.rest = null; var e = $('#rest'); if (e) e.hidden = true; };
  A.acts.hold = function (t) { var id = t.dataset.id, k = +t.dataset.k, it = itemOf(id), len = A.num(PL.sets[id][k].r) || it.lo; if (PL.hold && PL.hold.id === id && PL.hold.k === k) { PL.hold = null; t.textContent = 'Start'; return; } PL.rest = null; PL.hold = { id: id, k: k, len: len, each: it.each, side: 0, until: Date.now() + len * 1000 }; tickAll(); };
  A.acts.coolgo = function () { var c = PL.ses.cool[Math.min(PL.ci || 0, PL.ses.cool.length - 1)]; if (PL.cool && PL.cool.until) PL.cool = { side: PL.cool.side || 0 }; else PL.cool = { side: PL.cool && PL.cool.side || 0, until: Date.now() + c.sec * 1000 }; show(); };
  A.acts.coolnext = function () { coolNext(); scrollTop(); };
  A.acts.feel = function (t) { PL.feel = +t.dataset.k; keep(); show(); };
  A.acts.doswap = function (t) {
    if (!PL) return; var from = t.dataset.from, to = t.dataset.id, origin = from;
    Object.keys(PL.sw).forEach(function (k) { if (PL.sw[k] === from) origin = k; });
    PL.sw[origin] = to; A.closeDialogs(); setup(); keep(); show(); A.toast(M[to].n + ' for today.');
  };
  A.chg.set = function (t) {
    if (!PL) return; var a = PL.sets[t.dataset.id], k = +t.dataset.k, f = t.dataset.f; if (!a || !a[k]) return;
    a[k][f] = t.value;
    if (f === 'w') for (var j = k + 1; j < a.length; j++) if (!a[j].ok) { a[j].w = t.value; var o = $('.player input[data-k="' + j + '"][data-f="w"]'); if (o) o.value = t.value; }
    keep();
  };

  /* write the finished workout into her record */
  function commit() {
    var s = PL.ses, st = A.st, l = A.L(PL.date, true), sets = {}, n = 0, bests = [];
    if (s.routine) { l.str = true; l.mind = true; A.save(); return { n: 0, bests: [] }; }
    s.work.forEach(function (it) {
      var m = M[it.id], rowsA = (PL.sets[it.id] || []).filter(function (r) { return r.ok; }).map(function (r) { return [A.num(r.w), A.num(r.r)]; });
      if (!rowsA.length) return;
      sets[it.id] = rowsA; n += rowsA.length;
      if (it.unit !== 'min') st.lifts[it.id] = rowsA;
      if (m.wt && !m.assist && it.unit === 'reps') { var top = Math.max.apply(null, rowsA.map(function (r) { return r[0]; })), b = st.best[it.id]; if (top > 0 && (!b || top > b.w)) { if (b) bests.push(m.n + ': ' + top + ' lb'); st.best[it.id] = { w: top, d: PL.date, first: b ? b.first : top }; } }
    });
    var rec = { k: s.key, name: s.name, sets: sets, n: n, min: Math.max(1, Math.min(180, Math.round((Date.now() - PL.at) / 60000))), feel: PL.feel || 0 }, old = l.w && !l.w.gentle ? l.w : null;
    if (s.gentle) { if (old) l.g = 1; else { rec.gentle = true; l.w = rec; } }
    else {
      if (old) { Object.keys(old.sets || {}).forEach(function (id) { rec.sets[id] = (old.sets[id] || []).concat(rec.sets[id] || []); }); rec.n += old.n || 0; rec.min += old.min || 0; if (old.name !== rec.name) rec.name = old.name + ' + ' + rec.name; }
      l.w = rec;
      var r = P.rot(st), i = r.indexOf(s.key), cur = ((st.idx % r.length) + r.length) % r.length; st.idx = i < 0 || i === cur ? st.idx + 1 : st.idx - cur + i + 1 + (i < cur ? r.length : 0);
    }
    delete l.r; A.save();
    return { n: n, bests: bests, min: rec.min };
  }
  A.acts.psave = function () {
    var s = PL.ses, out = commit(), st = A.st, total = P.stats(st), g = st.gift;
    drop();
    if (s.routine) { end(); A.render(true); A.toast('Done. That counts.'); return; }
    var line = s.gentle ? 'On a hard day, you still moved. That is the whole skill.' : total.workouts === 1 ? 'Your first one is done. The hardest one is behind you.' : 'That makes ' + total.workouts + ' workouts. Each one is building her.';
    var el = $('.player'); el.className = 'player fin';
    el.innerHTML = '<div class="pwrap"><div class="pbg"><img src="' + esc((A.hero('done', 700) || {}).u || '') + '" alt="" onerror="this.remove()"></div><div class="ph"><span></span></div><div class="pm mid"><span class="tag ok">' + ic('check') + 'Saved</span><h2>' + (s.gentle ? 'Proud <span class="ol">of you</span>' : 'Stron<span class="ol">ger</span>') + '</h2><p class="amt">' + esc(line) + '</p>' +
      (out.bests.length ? '<p class="note gold" style="margin-top:12px"><b>New best.</b> ' + esc(out.bests.join(', ')) + '</p>' : '') +
      (g && g.notes && g.notes.length ? '<div class="from" style="margin-top:16px"><p class="kick">From ' + esc(g.from || 'someone who loves you') + '</p><p class="hand">' + esc(g.notes[(total.workouts + total.gentle) % g.notes.length]) + '</p></div>' : '') +
      '<p class="muted small" style="margin-top:16px">Next: a meal with protein, and water.</p></div><div class="pf one"><button class="btn big primary" data-act="pdone">Back to today</button></div></div>';
  };
  A.acts.pdone = function () { end(); A.go('today'); A.render(); };

  /* a workout left open on an earlier day: keep what she did, then clear it */
  A.boot = function () {
    var s = raw(); if (!s || s.date === P.today() || !A.st.set) return;
    s.at = Date.now() - 40 * 60000; flush(s); A.render(true);
  };
})();
