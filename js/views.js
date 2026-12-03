/* Stronger: the Plan pages (her road, each workout, every move) and the Fuel page (food). */
(function () {
  'use strict';
  var A = window.SA, P = A.P, M = A.M, C = A.C, MD = A.MD, esc = A.esc, ic = A.ic, $ = A.$, $$ = A.$$;
  var GROUPS = [['all', 'All'], ['glutes', 'Glutes'], ['legs', 'Legs'], ['back', 'Back'], ['chest', 'Chest'], ['shoulders', 'Shoulders'], ['arms', 'Arms'], ['core', 'Core'], ['cardio', 'Cardio'], ['warm', 'Warm-up'], ['stretch', 'Stretch']];
  var ROLE = { main: 'Main lift', acc: 'Builder', iso: 'Shaper', core: 'Core', cardio: 'Cardio' };

  function sesCard(k, tag, cls) {
    var s = k === 'gentle' ? P.gentle() : P.ROUTINES[k] ? P.routine(k) : P.session(A.st, k);
    var href = P.ROUTINES[k] || k === 'gentle' ? '' : ' href="#session-' + k + '"';
    return (href ? '<a class="card"' + href : '<button class="card" data-act="start" data-key="' + k + '"') + '>' + A.bg(s.type, 640) + '<span class="ct">' + (tag || '<span></span>') + '<span class="tag">' + ic('clock') + s.minutes + ' min</span></span><span class="cb"><h3 class="disp">' + A.words(s.name) + '</h3><p>' + esc(s.work.length ? s.work.length + ' moves' : s.cool.length + ' stretches') + ' · ' + esc(s.why) + '</p></span>' + (href ? '</a>' : '</button>');
  }
  A.views.plan = function () {
    var st = A.st, w = P.where(st), road = P.road(st), r = P.rot(st), nextKey = P.keyAt(st, st.idx), doneK = {};
    P.weekDates().forEach(function (d) { var l = st.log[d]; if (l && l.w && !l.w.gentle) doneK[l.w.k] = 1; });
    var html = '<section class="roadhead">' + A.bg('plan', 1100, true) + '<p class="kick">Your road to ' + esc(A.fmt(w.goal, { month: 'long', day: 'numeric' })) + '</p><h1 class="disp">' + (w.after ? 'Keep <span class="ol">going</span>' : 'Week ' + w.week + ' <span class="ol">of ' + w.total + '</span>') + '</h1><p>' + esc(w.party ? 'Celebration week. Short, happy sessions, and a look back at how far you have come.' : w.phase.line) + '</p></section>';
    var cur = road.filter(function (g) { return w.week >= g.from && w.week <= g.to; })[0];
    html += '<section class="panel"><div class="phasebar" role="img" aria-label="' + esc(road.map(function (g) { return g.name + ', weeks ' + g.from + ' to ' + g.to; }).join('; ')) + '">' + road.map(function (g) { var now = w.week >= g.from && w.week <= g.to, past = w.week > g.to; return '<i class="' + (now ? 'now' : past ? 'past' : '') + '" style="flex:' + (g.to - g.from + 1) + '"></i>'; }).join('') + '</div>' +
      '<p class="phasecap">' + road.map(function (g) { return '<span class="' + (g === cur ? 'now' : '') + '">' + esc(g.name) + '</span>'; }).join('') + '</p>' +
      '<p class="note' + (w.reset ? ' green' : ' gold') + '" style="margin-top:14px"><b>' + (w.reset ? 'Easy week on purpose.' : 'How hard this week:') + '</b> ' + esc(w.reset ? 'Same weights, one set fewer. Your body catches up and comes back stronger.' : w.party ? 'Easy and happy.' : w.phase.effort) + '</p></section>';
    html += '<section class="panel"><div class="sec"><h2>Your sessions</h2><p>' + st.days + ' a week, in this order</p></div><div class="rail">' + r.map(function (k) { return sesCard(k, doneK[k] ? '<span class="tag ok">' + ic('check') + 'Done this week</span>' : k === nextKey ? '<span class="tag red">Next</span>' : ''); }).join('') + '</div></section>';
    html += '<section class="panel"><div class="sec"><h2>For the other days</h2><p>They all count</p></div><div class="grid2">' + sesCard('gentle') + sesCard('stretch') + sesCard('unwind') + '</div>' +
      (MD.extra['walk-video'] ? '<div class="vids" style="margin-top:12px">' + A.vidRow(MD.extra['walk-video'], 'A 15-minute walk to follow at home') + (MD.extra['stretch-routine'] ? A.vidRow(MD.extra['stretch-routine'], 'A full-body stretch to follow') : '') + (MD.extra['gym-basics'] ? A.vidRow(MD.extra['gym-basics'], 'Nervous about the gym? Start here') : '') + '</div>' : '') + '</section>';
    html += '<section class="panel"><div class="sec"><h2>The road</h2></div><div class="steps">' + road.map(function (g) { var ph = g.party ? { line: 'Short, easy sessions and a look back at everything you built.' } : P.PHASES[g.pi], now = w.week >= g.from && w.week <= g.to; return '<div class="stepr' + (now ? ' now' : '') + '"><p class="n">' + (g.from === g.to ? 'Week ' + g.from : 'Weeks ' + g.from + ' to ' + g.to) + (now ? ' · you are here' : '') + '</p><h3>' + esc(g.name) + '</h3><p class="muted small">' + esc(ph.line) + '</p></div>'; }).join('') + '</div></section>';
    html += '<div class="duo"><a href="#lib"><span class="go">' + ic('next') + '</span>All the moves<small>' + Object.keys(M).length + ' moves, each with a video</small></a><button data-act="settings"><span class="go">' + ic('gear') + '</span>Change my plan<small>Days, goal day, areas to protect</small></button></div>';
    return { title: 'Plan', html: html };
  };

  function moveRow(id, amt, sub) { var m = M[id]; return '<div class="move"><button class="pbtn" data-act="sheet" data-id="' + id + '" aria-label="How to do ' + esc(m.n) + '">' + A.pic(id) + '</button><div class="tx"><h3><button data-act="sheet" data-id="' + id + '">' + esc(m.n) + '</button></h3><p class="amt">' + esc(amt) + '</p>' + (sub ? '<p class="sub">' + esc(sub) + '</p>' : '') + '</div><button class="ib" data-act="sheet" data-id="' + id + '" aria-label="How to">' + ic('info') + '</button></div>'; }
  A.views.session = function (k) {
    var s = P.session(A.st, k); if (!s) return A.views.plan();
    var html = '<section class="roadhead">' + A.bg(s.type, 1100, true) + '<p class="kick">' + esc(s.phase) + ' · about ' + s.minutes + ' min</p><h1 class="disp">' + A.words(s.name) + '</h1><p>' + esc(s.why) + '</p><div class="row" style="margin-top:6px"><button class="btn primary" data-act="start" data-key="' + k + '">Start this workout</button><a class="btn ghost" href="#plan">Back to the plan</a></div></section>';
    html += '<section class="panel"><p class="note gold"><b>How hard:</b> ' + esc(s.effort) + '</p></section>';
    html += '<section class="panel block"><header><h2>Warm-up</h2><p>About 8 minutes</p></header><div class="list">' + s.warm.map(function (it) { return moveRow(it.id, P.warmAmount(it)); }).join('') + '</div></section>';
    html += '<section class="panel block"><header><h2>The work</h2><p>' + s.work.length + ' moves</p></header><div class="list">' + s.work.map(function (it) { return moveRow(it.id, P.amount(it), (it.fin ? 'Finisher' : ROLE[it.role]) + (it.rest ? ' · rest ' + A.restWords(it.rest) : '')); }).join('') + '</div></section>';
    html += '<section class="panel block"><header><h2>Stretch</h2><p>About ' + Math.round(s.cool.length * 1.1) + ' minutes</p></header><div class="list">' + s.cool.map(function (c) { return moveRow(c.id, c.sec + ' seconds' + (c.each ? ' each side' : '')); }).join('') + '</div></section>';
    return { title: s.name, html: html };
  };

  var LF = { g: 'all', q: '' };
  function tiles() {
    var q = LF.q.trim().toLowerCase(), ids = Object.keys(M).filter(function (id) { var m = M[id]; return (LF.g === 'all' || m.g === LF.g) && (!q || m.n.toLowerCase().indexOf(q) >= 0 || m.eq.toLowerCase().indexOf(q) >= 0); });
    return ids.length ? ids.map(function (id) { var m = M[id]; return '<button class="tile" data-act="sheet" data-id="' + id + '">' + A.pic(id) + '<b>' + esc(m.n) + '</b><span>' + esc(m.eq) + '</span></button>'; }).join('') : '<p class="muted">Nothing matches that. Try another word.</p>';
  }
  A.views.lib = function () {
    var html = '<section class="panel"><div class="sec"><h2>All the moves</h2><a class="lk" href="#plan">' + ic('back') + 'Plan</a></div><div class="filters"><div class="searchf">' + ic('search') + '<input class="field" id="q" type="search" placeholder="Search a move or a machine" value="' + esc(LF.q) + '" data-inp="libq" aria-label="Search"></div><div class="chips">' + GROUPS.map(function (g) { return '<button data-act="libg" data-g="' + g[0] + '" aria-pressed="' + (LF.g === g[0]) + '">' + g[1] + '</button>'; }).join('') + '</div></div></section><section class="panel"><div class="tiles" id="tiles">' + tiles() + '</div></section>';
    return { title: 'All the moves', html: html, wide: true };
  };
  A.acts.libg = function (t) { LF.g = t.dataset.g; $$('.chips [data-g]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.g === LF.g); }); $('#tiles').innerHTML = tiles(); };
  A.chg.libq = function (t) { LF.q = t.value; $('#tiles').innerHTML = tiles(); };

  /* ---------------- Fuel ---------------- */
  var MEAL = 'Breakfast';
  function dots(n, max, act, cls) { var o = ''; for (var k = 1; k <= max; k++) o += '<button class="' + (k <= n ? 'on' : '') + '" data-act="' + act + '" data-n="' + k + '" aria-label="' + k + '" aria-pressed="' + (k <= n) + '"></button>'; return '<div class="dots ' + (cls || '') + '">' + o + '</div>'; }
  function numbersCard() {
    var n = P.numbers(A.st.body);
    if (!n) return '<section class="panel"><div class="sec"><h2>Your numbers</h2><p>Optional</p></div><p class="lead">The plate above works without counting anything. If you like numbers, enter your height, weight and age and I will work out a gentle daily target. They stay on this phone.</p><div class="row" style="margin-top:12px"><button class="btn" data-act="body">Work out my numbers</button></div></section>';
    return '<section class="panel"><div class="sec"><h2>Your numbers</h2><button class="lk" data-act="body">Change</button></div><div class="stats"><div class="stat"><b>' + A.commas(n.lo) + '–' + A.commas(n.hi) + '</b><span>calories a day</span></div><div class="stat"><b>' + n.pLo + '–' + n.pHi + ' g</b><span>protein a day</span></div><div class="stat"><b>25–30 g</b><span>fiber a day</span></div><div class="stat"><b>8–10</b><span>cups of water</span></div></div><p class="small muted" style="margin-top:12px">A steady, gentle pace: about half a pound to one pound a week. These are estimates from a standard formula, not a prescription. If you feel worn down or very hungry, eat a little more. Never go under 1,400 calories without your doctor.</p></section>';
  }
  function mealList() { return C.meals[MEAL].map(function (m) { return '<div class="meal"><div><b>' + esc(m.n) + '</b><p class="muted small">' + esc(m.d) + '</p></div><span class="chip gold">' + m.p + ' g</span></div>'; }).join(''); }
  A.views.fuel = function () {
    var st = A.st, l = A.L(P.today());
    var html = '<section class="roadhead dim">' + A.bg('fuel', 1100, true) + '<p class="kick">Eat for the body you are building</p><h1 class="disp">Fuel <span class="ol">the work</span></h1><p>No forbidden foods and no starving. Protein at every meal, plants on half the plate, and enough to train well.</p></section>';
    html += '<section class="panel"><div class="sec"><h2>Today</h2><p>Tap as you go</p></div><div class="track"><div><b>Protein</b><span>4 servings, about 30 g each</span></div>' + dots(l.prot || 0, 4, 'prot') + '</div><div class="track"><div><b>Water</b><span>8 cups, more on gym days</span></div>' + dots(l.water || 0, 8, 'water', 'sm') + '</div></section>';
    html += '<section class="panel"><div class="sec"><h2>Build your plate</h2><p>No counting needed</p></div><div class="platebox"><div class="plate" role="img" aria-label="A plate: half vegetables and fruit, a quarter protein, a quarter smart carbs, and a thumb of healthy fat"><i></i></div><ul class="legend2">' + C.plate.map(function (p) { return '<li class="' + p.k + '"><b>' + esc(p.n) + '</b><span>' + esc(p.d) + '</span></li>'; }).join('') + '</ul></div></section>';
    html += numbersCard();
    html += '<section class="panel"><div class="sec"><h2>Meal ideas</h2><p>Grams of protein on the right</p></div><div class="seg">' + Object.keys(C.meals).map(function (k) { return '<button data-act="meal" data-k="' + k + '" aria-pressed="' + (k === MEAL) + '">' + k + '</button>'; }).join('') + '</div><div id="meals" class="meals">' + mealList() + '</div></section>';
    html += '<section class="panel"><div class="sec"><h2>Three days that work</h2><p>About 1,500 to 1,600 calories</p></div><div class="grid2">' + C.days.map(function (d) { return '<div class="daybox"><h3>' + esc(d.n) + '</h3><ul>' + d.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul><p class="small muted">About ' + d.p + ' g of protein</p></div>'; }).join('') + '</div></section>';
    html += '<section class="panel"><div class="sec"><h2>Grocery list</h2><button class="lk" data-act="groclear">Clear the ticks</button></div>' + C.grocery.map(function (g, gi) { return '<details class="acc"' + (gi === 0 ? ' open' : '') + '><summary>' + esc(g.t) + ic('down') + '</summary><div class="gro">' + g.items.map(function (i) { return '<label><input type="checkbox" data-chg="gro" data-k="' + esc(i) + '"' + (st.grocery[i] ? ' checked' : '') + '><span>' + esc(i) + '</span></label>'; }).join('') + '</div></details>'; }).join('') + '</section>';
    html += '<section class="panel"><div class="sec"><h2>Good to know</h2></div>' + C.guides.map(function (g) { return '<details class="acc"><summary>' + esc(g.t) + ic('down') + '</summary><ul>' + g.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></details>'; }).join('') + '</section>';
    html += '<p class="fine">' + esc(C.safety) + '</p>';
    return { title: 'Fuel', html: html };
  };
  function count(k, max) { return function (t) { var l = A.L(P.today(), true), n = +t.dataset.n; l[k] = l[k] === n ? n - 1 : n; A.save(); A.refresh(); }; }
  A.acts.prot = count('prot', 4); A.acts.water = count('water', 8);
  A.acts.meal = function (t) { MEAL = t.dataset.k; $$('.seg [data-k]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === MEAL); }); $('#meals').innerHTML = mealList(); };
  A.chg.gro = function (t) { if (t.checked) A.st.grocery[t.dataset.k] = 1; else delete A.st.grocery[t.dataset.k]; A.save(); };
  A.acts.groclear = function () { A.st.grocery = {}; A.save(); A.refresh(); };
  A.acts.body = function () {
    var b = A.st.body || {}, ft = b.h ? Math.floor(b.h / 12) : '', inch = b.h ? b.h % 12 : '';
    A.dialog('body', 'Your numbers', '<p class="lead">Only if you want them. They stay on this phone and you can clear them any time.</p><div class="form3"><label class="f">Height, feet<input class="field" id="b-ft" inputmode="numeric" value="' + ft + '"></label><label class="f">and inches<input class="field" id="b-in" inputmode="numeric" value="' + inch + '"></label><label class="f">Weight, lb<input class="field" id="b-w" inputmode="decimal" value="' + (b.w || '') + '"></label><label class="f">Age<input class="field" id="b-age" inputmode="numeric" value="' + (b.age || '') + '"></label></div><div class="row"><button class="btn primary" data-act="bodysave">Save</button><button class="btn ghost" data-act="bodyclear">Clear them</button></div>');
  };
  A.acts.bodysave = function () { var h = A.num($('#b-ft').value) * 12 + A.num($('#b-in').value), b = { h: h, w: A.num($('#b-w').value), age: A.num($('#b-age').value) }; if (!P.numbers(b)) return A.toast('Please fill in all four.'); A.st.body = b; A.save(); A.closeDialogs(); A.refresh(); };
  A.acts.bodyclear = function () { A.st.body = {}; A.save(); A.closeDialogs(); A.refresh(); };
})();
