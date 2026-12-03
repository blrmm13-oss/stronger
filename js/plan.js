/* Stronger: the plan. Works out which week and phase she is in, builds each workout, and gives the coaching line.
   Emphasis: glutes and hips, shoulders and back, and a strong middle. Pure functions; needs moves.js first. */
(function (root) {
  'use strict';
  var M = root.SP_MOVES || {};
  var DAY = 86400000;
  function dt(i) { var p = String(i).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function iso(x) { return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
  function today() { return iso(new Date()); }
  function add(i, n) { var x = dt(i); x.setDate(x.getDate() + n); return iso(x); }
  function diff(a, b) { return Math.round((dt(b) - dt(a)) / DAY); }
  function monday(i) { var x = dt(i); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return iso(x); }

  var PHASES = [
    { k: 'F', name: 'Foundation', line: 'Learn the moves and wake the muscles up. Light weights, clean form.', effort: 'Finish each set feeling you could do 3 or 4 more.' },
    { k: 'B', name: 'Build', line: 'Add weight a little at a time. This is where your shape starts to change.', effort: 'Finish each set feeling you could do 2 or 3 more.' },
    { k: 'S', name: 'Strengthen', line: 'Heavier weights, fewer reps. Strong glutes, strong back, strong you.', effort: 'Finish each set feeling you could do 1 or 2 more.' },
    { k: 'D', name: 'Define', line: 'Keep your strength, shorten the rests, and add a short finisher.', effort: 'Hard sets and short rests. Still 1 or 2 left in the tank.' }
  ];
  /* sets, fewest reps, most reps, rest in seconds */
  var SCHEME = {
    F: { main: [3, 12, 15, 75], acc: [2, 12, 15, 60], iso: [2, 15, 20, 45], core: [2, 0, 0, 30] },
    B: { main: [3, 10, 12, 90], acc: [3, 10, 12, 75], iso: [3, 12, 15, 60], core: [3, 0, 0, 40] },
    S: { main: [4, 8, 10, 120], acc: [3, 10, 12, 90], iso: [3, 12, 15, 60], core: [3, 0, 0, 45] },
    D: { main: [3, 8, 10, 90], acc: [3, 12, 15, 60], iso: [3, 15, 20, 40], core: [3, 0, 0, 30] }
  };
  /* A slot is [role, move] or [role, [Foundation, Build, Strengthen, Define]]. null skips the slot in that phase. */
  var S = {
    G: { name: 'Glutes & Hamstrings', short: 'Glutes', type: 'glutes', kind: 'lower', why: 'The engine of your shape: hips, glutes and the backs of your legs.', slots: [
      ['main', ['glute-bridge', 'hip-thrust', 'hip-thrust', 'hip-thrust']],
      ['main', ['kb-deadlift', 'romanian-deadlift', 'romanian-deadlift', 'romanian-deadlift']],
      ['acc', ['back-extension', 'back-extension', 'cable-pull-through', 'back-extension']],
      ['iso', 'leg-curl'], ['iso', 'hip-abduction'], ['iso', [null, 'cable-kickback', 'cable-kickback', 'cable-kickback']],
      ['core', ['dead-bug', 'dead-bug', 'pallof-press', 'pallof-press']]] },
    U1: { name: 'Shoulders & Back', short: 'Shoulders', type: 'upper', kind: 'upper', why: 'Strong shoulders and a wide back make your waist look smaller.', slots: [
      ['main', ['lat-pulldown', 'lat-pulldown', 'assisted-pull-up', 'lat-pulldown']],
      ['main', ['machine-shoulder-press', 'shoulder-press', 'shoulder-press', 'shoulder-press']],
      ['acc', ['seated-row', 'seated-row', 'chest-supported-row', 'seated-row']],
      ['iso', 'lateral-raise'], ['iso', ['face-pull', 'face-pull', 'reverse-fly', 'face-pull']],
      ['iso', 'triceps-pushdown'], ['iso', 'dumbbell-curl']] },
    L: { name: 'Legs & Glutes', short: 'Legs', type: 'legs', kind: 'lower', why: 'Strong legs burn the most and carry you through everything else.', slots: [
      ['main', ['goblet-squat', 'leg-press', 'smith-squat', 'leg-press']],
      ['acc', ['step-up', 'reverse-lunge', 'split-squat', 'walking-lunge']],
      ['acc', ['cable-pull-through', 'cable-pull-through', 'sumo-squat', 'cable-pull-through']],
      ['iso', 'hip-abduction'], ['iso', 'calf-raise'],
      ['core', ['plank', 'plank', 'side-plank', 'knee-raise']]] },
    U2: { name: 'Arms, Chest & Core', short: 'Arms', type: 'arms', kind: 'upper', why: 'Toned arms, an open chest and a middle that holds you tall.', slots: [
      ['main', ['chest-press', 'incline-press', 'db-bench', 'incline-press']],
      ['main', 'one-arm-row'],
      ['acc', ['reverse-fly', 'reverse-fly', 'face-pull', 'reverse-fly']],
      ['iso', 'lateral-raise'], ['iso', 'hammer-curl'], ['iso', 'overhead-triceps'],
      ['core', ['bird-dog', 'reverse-crunch', 'knee-raise', 'reverse-crunch']],
      ['core', ['side-plank', 'farmer-carry', 'farmer-carry', 'farmer-carry']]] },
    K: { name: 'Core & Cardio', short: 'Core', type: 'cardio', kind: 'cardio', why: 'A lighter day: a strong walk, your middle, and a long stretch.', slots: [
      ['cardio', 'incline-walk', [15, 20, 20, 25]],
      ['core', 'dead-bug'], ['core', 'side-plank'], ['core', 'bird-dog'],
      ['core', [null, 'reverse-crunch', 'reverse-crunch', 'reverse-crunch']],
      ['iso', 'glute-bridge']] },
    A: { name: 'Glutes & Back', short: 'Glutes', type: 'glutes', kind: 'full', why: 'Hips, glutes and the muscles that pull your shoulders back.', slots: [
      ['main', ['glute-bridge', 'hip-thrust', 'hip-thrust', 'hip-thrust']],
      ['main', ['lat-pulldown', 'lat-pulldown', 'assisted-pull-up', 'lat-pulldown']],
      ['acc', ['step-up', 'reverse-lunge', 'split-squat', 'walking-lunge']],
      ['acc', ['seated-row', 'seated-row', 'chest-supported-row', 'seated-row']],
      ['iso', 'hip-abduction'], ['iso', ['face-pull', 'face-pull', 'reverse-fly', 'face-pull']],
      ['core', ['dead-bug', 'dead-bug', 'pallof-press', 'pallof-press']]] },
    B: { name: 'Legs & Shoulders', short: 'Legs', type: 'legs', kind: 'full', why: 'Strong legs below, strong shoulders above.', slots: [
      ['main', ['goblet-squat', 'leg-press', 'smith-squat', 'leg-press']],
      ['main', ['machine-shoulder-press', 'shoulder-press', 'shoulder-press', 'shoulder-press']],
      ['acc', ['kb-deadlift', 'romanian-deadlift', 'romanian-deadlift', 'romanian-deadlift']],
      ['acc', ['chest-press', 'incline-press', 'db-bench', 'incline-press']],
      ['iso', 'leg-curl'], ['iso', 'lateral-raise'],
      ['core', ['plank', 'plank', 'side-plank', 'knee-raise']]] },
    C: { name: 'Curves & Arms', short: 'Curves', type: 'arms', kind: 'full', why: 'Round out the week: glutes again, plus arms and core.', slots: [
      ['main', ['back-extension', 'back-extension', 'cable-pull-through', 'back-extension']],
      ['main', 'one-arm-row'],
      ['acc', ['sumo-squat', 'sumo-squat', 'sumo-squat', 'sumo-squat']],
      ['acc', 'push-up'],
      ['iso', ['hip-abduction', 'cable-kickback', 'cable-kickback', 'cable-kickback']],
      ['iso', 'hammer-curl'], ['iso', 'triceps-pushdown'],
      ['core', ['bird-dog', 'reverse-crunch', 'farmer-carry', 'reverse-crunch']]] }
  };
  var ROT = { 3: ['A', 'B', 'C'], 4: ['G', 'U1', 'L', 'U2'], 5: ['G', 'U1', 'K', 'L', 'U2'] };
  var WARM = {
    lower: [['easy-cardio', 5], ['leg-swing', 10], ['bodyweight-squat', 10], ['band-side-step', 10]],
    upper: [['easy-cardio', 5], ['arm-circle', 10], ['wall-slide', 8], ['open-book', 6]],
    full: [['easy-cardio', 5], ['cat-cow', 8], ['bodyweight-squat', 10], ['arm-circle', 10]],
    cardio: [['cat-cow', 8], ['leg-swing', 10]]
  };
  var COOL = {
    lower: ['hip-flexor-stretch', 'figure-four', 'hamstring-stretch', 'quad-stretch', 'childs-pose'],
    upper: ['chest-stretch', 'lat-stretch', 'shoulder-stretch', 'triceps-stretch', 'childs-pose'],
    full: ['hip-flexor-stretch', 'figure-four', 'chest-stretch', 'lat-stretch', 'childs-pose'],
    cardio: ['hip-flexor-stretch', 'figure-four', 'calf-stretch', 'spinal-twist', 'childs-pose']
  };
  /* Comfort swaps when she asks the plan to go easy on a joint. Not treatment. */
  var CARE = {
    knee: { 'split-squat': 'step-up', 'walking-lunge': 'reverse-lunge', 'smith-squat': 'leg-press', 'leg-extension': 'leg-curl' },
    back: { 'romanian-deadlift': 'cable-pull-through', 'kb-deadlift': 'glute-bridge', 'back-extension': 'cable-kickback', 'one-arm-row': 'chest-supported-row', 'seated-row': 'chest-supported-row', 'smith-squat': 'leg-press', 'farmer-carry': 'pallof-press' },
    shoulder: { 'shoulder-press': 'machine-shoulder-press', 'db-bench': 'chest-press', 'incline-press': 'chest-press', 'assisted-pull-up': 'lat-pulldown', 'push-up': 'chest-press', 'overhead-triceps': 'triceps-pushdown' },
    wrist: { 'push-up': 'chest-press', 'goblet-squat': 'leg-press', 'dumbbell-curl': 'hammer-curl' }
  };
  var ROUTINES = {
    stretch: { name: 'Rest-day stretch', type: 'stretch', minutes: 10, why: 'Ten quiet minutes for hips, back and shoulders.', cool: ['hip-flexor-stretch', 'figure-four', 'hamstring-stretch', 'butterfly-stretch', 'chest-stretch', 'lat-stretch', 'spinal-twist', 'childs-pose'] },
    unwind: { name: 'Evening unwind', type: 'calm', minutes: 6, why: 'Five slow stretches to tell your body the day is done.', cool: ['neck-stretch', 'childs-pose', 'figure-four', 'spinal-twist', 'butterfly-stretch'] }
  };

  function defaults() {
    return { v: 1, set: false, name: '', gift: null, start: null, goal: null, goalLabel: '', days: 4, exp: 1, care: {}, faith: false, body: {}, idx: 0,
      log: {}, lifts: {}, best: {}, swaps: {}, checks: [], grocery: {}, fav: null, seen: {} };
  }
  function where(st, date) {
    date = date || today();
    var anchor = monday(st.start || date), goal = st.goal || add(anchor, 139);
    var total = Math.max(6, Math.min(40, Math.floor(diff(anchor, goal) / 7) + 1));
    var week = Math.max(1, Math.floor(diff(anchor, date) / 7) + 1);
    var after = week > total, party = week === total;
    var f = total > 1 ? (week - 1) / (total - 1) : 0;
    var pi = after ? 2 : party ? 3 : f < 0.2 ? 0 : f < 0.5 ? 1 : f < 0.8 ? 2 : 3;
    return { week: week, total: total, pi: pi, ph: 'FBSD'.charAt(pi), phase: PHASES[pi], after: after, party: party, reset: !after && !party && week % 7 === 0,
      daysLeft: diff(date, goal), anchor: anchor, goal: goal };
  }
  /* which phase each week of her plan falls in, for the road map */
  function road(st) {
    var w = where(st), out = [], cur = null;
    for (var k = 1; k <= w.total; k++) {
      var d = where(st, add(w.anchor, (k - 1) * 7)), name = d.party ? 'Celebrate' : d.phase.name;
      if (!cur || cur.name !== name) { cur = { name: name, from: k, to: k, pi: d.pi, party: d.party }; out.push(cur); } else cur.to = k;
    }
    return out;
  }
  function rot(st) { return ROT[st.days] || ROT[4]; }
  function keyAt(st, i) { var r = rot(st); return r[((i % r.length) + r.length) % r.length]; }
  function workoutDays(st) { return Object.keys(st.log).filter(function (d) { return st.log[d].w && !st.log[d].w.gentle; }).sort(); }
  function comeback(st, date) { var ds = workoutDays(st).filter(function (d) { return d < date; }), l = ds[ds.length - 1]; return !!l && diff(l, date) >= 10; }
  function care(st, id) { var c = st.care || {}; for (var k in CARE) if (c[k] && CARE[k][id]) return CARE[k][id]; return id; }
  function spared(st, id) { var c = st.care || {}; for (var k in CARE) if (c[k] && CARE[k][id]) return true; return false; }
  function warmItem(a) { var m = M[a[0]] || {}; return { id: a[0], n: a[1], unit: m.unit || 'reps', each: !!m.each }; }
  function holds(list) { return list.filter(function (id) { return M[id]; }).map(function (id) { return { id: id, sec: M[id].hold || 30, each: !!M[id].each }; }); }

  /* extra = swaps made for this one workout only: { from: to } */
  function session(st, key, date, extra) {
    date = date || today();
    var T = S[key]; if (!T) return null;
    var w = where(st, date), pi = w.pi, ph = w.party ? 'B' : w.ph, sc = SCHEME[ph], back = comeback(st, date), used = {}, work = [];
    T.slots.forEach(function (sl) {
      var role = sl[0], id = typeof sl[1] === 'string' ? sl[1] : sl[1][pi];
      if (!id || !M[id]) return;
      var base = id; id = care(st, id);
      if (st.swaps && st.swaps[id] && M[st.swaps[id]]) id = st.swaps[id];
      if (extra && extra[id] && M[extra[id]]) id = extra[id];
      if (used[id]) { id = (M[id].swap || []).map(function (x) { return care(st, x); }).filter(function (x) { return !used[x] && M[x] && !spared(st, x); })[0]; if (!id) return; }
      used[id] = 1;
      var m = M[id], it = { id: id, base: base, role: role, unit: m.unit || 'reps', each: !!m.each };
      if (role === 'cardio') { it.sets = 1; it.unit = 'min'; it.lo = it.hi = sl[2][pi]; it.rest = 0; }
      else {
        var r = sc[role]; it.sets = r[0]; it.rest = r[3];
        if (m.amt) it.lo = it.hi = m.amt[pi]; else { it.lo = r[1]; it.hi = r[2]; }
        if ((w.week === 1 && (st.exp || 0) < 2) || w.party || back) it.sets = Math.min(it.sets, 2);
        else if (w.reset) it.sets = Math.max(2, it.sets - 1);
      }
      work.push(it);
    });
    if (ph === 'D' && !w.party && !w.reset && T.kind !== 'cardio') { var fin = T.kind === 'upper' ? 'stair-climber' : 'incline-walk'; work.push({ id: fin, base: fin, role: 'cardio', sets: 1, unit: 'min', lo: 8, hi: 8, rest: 0, fin: true }); }
    var out = { key: key, name: T.name, short: T.short, type: T.type, kind: T.kind, why: T.why, phase: w.party ? 'Celebrate' : w.phase.name, effort: w.party ? 'Easy and happy. This week is a victory lap.' : back ? 'Welcome back. Go about 10 percent lighter than last time and just enjoy moving.' : w.reset ? 'Easy week on purpose: same weights, one set fewer.' : w.phase.effort,
      back: back, reset: w.reset, party: w.party, warm: (WARM[T.kind] || []).map(warmItem), work: work, cool: holds(COOL[T.kind] || []) };
    out.minutes = minutes(out);
    return out;
  }
  function gentle() {
    var out = { key: 'gentle', name: 'Gentle day', short: 'Gentle', type: 'gentle', kind: 'gentle', gentle: true, phase: 'Any day', why: 'Ten to fifteen minutes. It counts.', effort: 'Easy. The only goal is to move a little and feel a bit better.',
      warm: [warmItem(['easy-cardio', 5]), warmItem(['cat-cow', 8])],
      work: [{ id: 'glute-bridge', base: 'glute-bridge', role: 'iso', sets: 2, lo: 10, hi: 12, rest: 30, unit: 'reps', each: false, bw: true }, { id: 'push-up', base: 'push-up', role: 'iso', sets: 2, lo: 6, hi: 8, rest: 30, unit: 'reps', each: false }, { id: 'bird-dog', base: 'bird-dog', role: 'core', sets: 2, lo: 6, hi: 6, rest: 20, unit: 'reps', each: true }],
      cool: holds(['childs-pose', 'figure-four', 'spinal-twist']) };
    out.minutes = 15; return out;
  }
  function routine(k) { var r = ROUTINES[k]; if (!r) return null; return { key: k, name: r.name, short: r.name, type: r.type, kind: 'routine', routine: true, phase: 'Any day', why: r.why, effort: 'Slow breaths. Ease in, never force.', warm: [], work: [], cool: holds(r.cool), minutes: r.minutes }; }
  function minutes(s) {
    var t = (s.warm.length ? 8 : 0) + s.cool.length * 1.1;
    s.work.forEach(function (it) { t += it.unit === 'min' ? it.lo : it.sets * ((it.unit === 'sec' ? it.lo * (it.each ? 2 : 1) : it.each ? 70 : 40) + it.rest) / 60; });
    return Math.max(10, Math.round(t / 5) * 5);
  }
  function amount(it) {
    var u = it.unit === 'sec' ? ' sec' : it.unit === 'min' ? ' min' : '';
    var n = it.lo === it.hi ? it.lo + u : it.lo + ' to ' + it.hi + u;
    if (it.unit === 'min') return n;
    return it.sets + (it.sets === 1 ? ' set of ' : ' sets of ') + n + (it.each ? ' each side' : '');
  }
  function warmAmount(it) { return it.unit === 'min' ? it.n + ' min' : it.n + (it.each ? ' each side' : it.id === 'arm-circle' ? ' each way' : ''); }
  /* The coaching line for a lift, from what she did last time. last = [[weight, reps], ...] */
  function advice(it, last) {
    var m = M[it.id] || {};
    if (it.unit === 'min') return { t: 'info', text: m.cue || '' };
    if (!last || !last.length) return { t: 'first', text: (m.wt && m.start ? m.start + '. ' : '') + (m.wt ? 'The right weight leaves you two or three reps short of your limit.' : (m.start ? m.start + '.' : it.unit === 'sec' ? 'Hold steady and keep breathing. Stop when your form slips.' : 'Go for clean, slow reps.')) };
    var done = last.filter(function (s) { return s[1] > 0; }); if (!done.length) return { t: 'first', text: m.cue || '' };
    var top = done.length >= it.sets && done.every(function (s) { return s[1] >= it.hi; }), low = done.some(function (s) { return s[1] < it.lo; });
    var wt = Math.max.apply(null, done.map(function (s) { return s[0] || 0; }));
    if (!m.wt) return it.unit === 'sec' ? (top ? { t: 'up', text: 'You held every set last time. Add five seconds today.' } : { t: 'same', text: 'Same as last time. Hold steady and breathe.' }) : top ? { t: 'up', text: 'You hit every rep last time. Make it harder today: slower reps, or a tougher version.' } : { t: 'same', text: 'Same as last time. Try for one more rep on each set.' };
    if (m.assist) return top ? { t: 'up', text: 'You hit every rep last time. Take off 10 lb of help today.' } : { t: 'same', text: 'Same help as last time (' + wt + ' lb). Try for one more rep on each set.' };
    if (top) return { t: 'up', text: 'You hit ' + it.hi + ' on every set at ' + wt + ' lb. Go up ' + (m.inc || 5) + ' lb today.' };
    if (low) return { t: 'hold', text: 'Stay at ' + wt + ' lb and build your reps. No rush.' };
    return { t: 'same', text: 'Stay at ' + wt + ' lb. Try for one more rep on each set.' };
  }
  /* Optional numbers from what she chooses to enter (Mifflin-St Jeor, moderate activity, a gentle deficit). */
  function numbers(b) {
    if (!b || !(b.w > 60) || !(b.h > 40) || !(b.age > 15)) return null;
    var bmr = 10 * b.w * 0.4536 + 6.25 * b.h * 2.54 - 5 * b.age - 161, burn = bmr * 1.45, k = Math.max(1400, Math.round(burn * 0.82 / 50) * 50);
    return { burn: Math.round(burn / 10) * 10, lo: Math.max(1400, k - 100), hi: k + 100, pLo: Math.min(140, Math.round(b.w * 0.65 / 5) * 5), pHi: Math.min(160, Math.round(b.w * 0.8 / 5) * 5) };
  }
  function weekDates(date) { var m = monday(date || today()), a = []; for (var i = 0; i < 7; i++) a.push(add(m, i)); return a; }
  function stats(st) {
    var w = 0, g = 0, days = 0, moved = 0, sets = 0;
    Object.keys(st.log).forEach(function (d) {
      var l = st.log[d], any = false;
      if (l.w) { any = true; if (l.w.gentle) g++; else w++; Object.keys(l.w.sets || {}).forEach(function (id) { (l.w.sets[id] || []).forEach(function (s) { if (s[1] > 0) { sets++; var m = M[id] || {}; if (m.wt && !m.assist && m.unit !== 'sec' && s[0] > 0) moved += s[0] * s[1] * (m.hand ? 2 : 1); } }); }); }
      if (l.walk || l.steps >= 4000 || l.r) any = true;
      if (any) days++;
    });
    var wk = weekDates().filter(function (d) { return st.log[d] && st.log[d].w && !st.log[d].w.gentle; }).length;
    return { workouts: w, gentle: g, days: days, moved: Math.round(moved), sets: sets, week: wk };
  }
  /* a steady number for "today's" rotating things */
  function dayNo(st, date) { return Math.max(0, diff(st.start || today(), date || today())); }

  root.SP = { today: today, add: add, diff: diff, monday: monday, iso: iso, dt: dt, PHASES: PHASES, SESSIONS: S, ROT: ROT, ROUTINES: ROUTINES, CARE: CARE,
    defaults: defaults, where: where, road: road, rot: rot, keyAt: keyAt, session: session, gentle: gentle, routine: routine, minutes: minutes,
    amount: amount, warmAmount: warmAmount, advice: advice, numbers: numbers, weekDates: weekDates, stats: stats, dayNo: dayNo, comeback: comeback, workoutDays: workoutDays };
})(typeof window !== 'undefined' ? window : globalThis);
