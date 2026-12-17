/* ══════════════════════════════════════════════════════════════════════
   MoziHelper · mozi-app.js — общая часть страниц нового дизайна.
   • выбирает экран: телефон (< 900 px) или компьютер (≥ 900 px);
   • тема, цвет, тёплый оттенок, размер — общие ключи la_* для всех страниц;
   • «Настройки» на телефоне — экран поверх страницы (как в макете);
   • адреса страниц, прогресс «Знаю», «Продолжить», сохранение файлов
     для чтения без интернета, установка и обновление приложения.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var VERSION = 155;
  var H = document.documentElement, D = document;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, String(v)); } catch (e) {} }

  var MZ = window.MZ = { version: VERSION };

  /* ── тема ── */
  /* цвет «Лекция ГН» (la_acc = g) — только дневная тема */
  MZ.th = function () { return get('la_acc') === 'g' || H.getAttribute('data-theme') === 'paper' ? 'd' : 'n'; };
  MZ.mode = function () { return get('la_tmode') === 'auto' && get('la_acc') !== 'g' ? 'a' : MZ.th(); };
  function paintBars() {
    var bg = { n: '#0b0b0d', d: '#f2f2f7', nw: '#14100c', dw: '#f4ecdd' }[MZ.th() + (get('la_warm') === '1' ? 'w' : '')];
    var list = D.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < list.length; i++) list[i].parentNode.removeChild(list[i]);
    var m = D.createElement('meta'); m.name = 'theme-color'; m.content = bg; D.head.appendChild(m);
  }
  MZ.paintBars = paintBars;
  /* ── настройки вида: одни ключи la_* для всех страниц и экранов ── */
  var PREF = {
    acc:   { k: 'la_acc',   r: function (x) { return /^[bovg]$/.test(x || '') ? x : 'b'; }, w: function (v) { return v; } },   /* g — «Лекция ГН» */
    warm:  { k: 'la_warm',  r: function (x) { return x === '1'; }, w: function (v) { return v ? '1' : '0'; } },
    fs:    { k: 'la_fsz',   r: function (x) { var n = parseInt(x == null ? '2' : x, 10); return isNaN(n) ? 2 : Math.max(0, Math.min(4, n)); }, w: function (v) { return String(v); } },
    save:  { k: 'la_save',  r: function (x) { return x === '1'; }, w: function (v) { return v ? '1' : '0'; } },
    anim:  { k: 'la_anim',  r: function (x) { return x !== '0'; }, w: function (v) { return v ? '1' : '0'; } },
    glass: { k: 'la_glass', r: function (x) { return x !== '0'; }, w: function (v) { return v ? '1' : '0'; } },
    glow:  { k: 'la_glow',  r: function (x) { return x !== '0'; }, w: function (v) { return v ? '1' : '0'; } }
  };
  var PKEY = {}; for (var pk in PREF) PKEY[PREF[pk].k] = pk;
  MZ.prefs = function () { var o = {}; for (var k in PREF) o[k] = PREF[k].r(get(PREF[k].k)); return o; };
  /* классы корня экрана: тёплый оттенок, цвет, энергосбережение (без анимаций, стекла и свечения) */
  function prefClass(st) {
    var p = MZ.prefs(), v = function (k) { return st && k in st ? st[k] : p[k]; };
    var save = v('save');
    return (v('warm') ? ' mz-w' : '') + (v('acc') === 'o' ? ' mz-o' : v('acc') === 'v' ? ' mz-v' : v('acc') === 'g' ? ' mz-k' : '')
      + (save || !v('anim') ? ' mz-s' : '') + (save || !v('glass') ? ' mz-ng' : '') + (save || !v('glow') ? ' mz-nglow' : '');
  }
  /* каждый экран (из макета) получает настройки при создании и ставит классы по ним — до первой отрисовки */
  MZ.prepare = function (C) {
    var P = C && C.prototype; if (!P || P.__mzp) return C; P.__mzp = true;
    var pr = P.prefRead, pc = P.prefCls;
    P.prefRead = function () { return Object.assign(pr ? pr.call(this) : {}, MZ.prefs()); };
    P.prefCls = function (st) { return (pc ? pc.call(this, st) : '').replace(/ mz-(s|ng|nglow|w|k|o|v)(?![\w-])/g, '') + prefClass(st); };
    return C;
  };
  var lastAW = null;
  function applyAttrs() {
    var p = MZ.prefs(), aw = p.acc + (p.warm ? 'w' : '');
    /* чертежи живых доказательств следят за data-theme: при смене цвета или тёплого оттенка — тоже перерисовать */
    if (lastAW !== null && lastAW !== aw) setTimeout(function () { H.setAttribute('data-theme', H.getAttribute('data-theme') || 'dusk'); }, 0);
    if (lastAW !== null && lastAW !== aw) paintBars();
    lastAW = aw;
    if (p.warm) H.setAttribute('data-warm', '1'); else H.removeAttribute('data-warm');
    H.setAttribute('data-acc', p.acc);
    H.setAttribute('data-fsz', String(p.fs));
    if (p.save) H.setAttribute('data-save', '1'); else H.removeAttribute('data-save');
    H.setAttribute('data-glass', p.save || !p.glass ? '0' : '1');
    H.setAttribute('data-glow', p.save || !p.glow ? '0' : '1');
    H.setAttribute('data-motion', (p.save || !p.anim) ? 'calm' : 'full');
  }
  MZ.applyAttrs = applyAttrs;
  MZ.setTh = function (t, mode) {
    if (get('la_acc') === 'g') { t = 'd'; if (mode !== 'd') mode = 'd'; }
    var v = t === 'd' ? 'paper' : 'dusk';
    put('la_theme', v);
    put('la_tmode', mode === 'a' ? 'auto' : null);
    if (H.getAttribute('data-theme') !== v) H.setAttribute('data-theme', v);
    paintBars();
  };
  /* после каждой отрисовки экрана. Экран, который сам сменил тему или настройку, записывает её
     и сразу передаёт остальным экранам страницы (например, странице под «Настройками»);
     отставший экран подтягивается к записанному. */
  var live = [];
  function snap(st) { var o = { th: st.th, mode: st.mode }; for (var k in PREF) if (k in st) o[k] = st[k]; return o; }
  function fresh(inst) {
    var st = inst.state; if (!st || inst.__dead) return;
    var p = MZ.prefs(), u = {}, d = false, t = MZ.th(), m = MZ.mode();
    if ('th' in st && st.th !== t) { u.th = t; d = true; }
    if ('mode' in st && st.mode !== m) { u.mode = m; d = true; }
    for (var k in p) if (st[k] !== p[k]) { u[k] = p[k]; d = true; }
    if (d) { inst.__last = snap(Object.assign({}, st, u)); inst.setState(u); }
  }
  MZ.refreshAll = function (src) { live.forEach(function (x) { if (x !== src) fresh(x); }); };
  MZ.sync = function (inst) {
    var st = inst && inst.state; if (!st) { applyAttrs(); return; }
    var last = inst.__last, now = snap(st), changed = false;
    if (last) {
      /* тему сменил сам экран (луна/солнце, «Настройки»): записать; «Как в системе» сохраняется, только если экран его и выбрал */
      if (now.th && (now.th !== last.th || (now.mode && now.mode !== last.mode)) && (now.th !== MZ.th() || (now.mode && now.mode !== MZ.mode()))) {
        MZ.setTh(now.th, now.mode || now.th); changed = true;
      }
      for (var k in PREF) if (k in now && now[k] !== last[k]) { put(PREF[k].k, PREF[k].w(now[k])); changed = true; }
      /* выбран цвет «Лекция ГН» — тема по-настоящему дневная (и в хранилище, и у <html>), «Как в системе» снимается */
      if (now.acc === 'g' && (get('la_theme') !== 'paper' || get('la_tmode') || H.getAttribute('data-theme') !== 'paper')) { MZ.setTh('d', 'd'); changed = true; }
    }
    inst.__last = now;
    applyAttrs();
    if (changed) MZ.refreshAll(inst);
  };
  /* ── адреса ── */
  var URL = {
    Main: 'index.html', Menu: 'index.html', Desktop: 'index.html',
    Tickets: 'algebra-sem1.html', DesktopTk: 'algebra-sem1.html', Ticket: 'algebra-sem1.html', TicketAa: 'algebra-sem1.html',
    Tickets2: 'algebra-sem2.html', DeskTk2: 'algebra-sem2.html', Ticket79: 'algebra-sem2.html',
    Prep: 'algebra-sem1.html#prep', DeskPrep: 'algebra-sem1.html#prep', Quiz: 'algebra-sem1.html#prep', DeskQuiz: 'algebra-sem1.html#prep',
    Task: 'algebra-sem1.html#prep', DeskTask: 'algebra-sem1.html#prep',
    Demo: 'algebra-sem2.html#demo', DeskDemo: 'algebra-sem2.html#demo', Basics: 'algebra-sem2.html#basics', DeskBasics: 'algebra-sem2.html#basics',
    Lectures: 'lekcii-sem1.html', Lectures2: 'lekcii-sem2.html', DeskLect: 'lekcii-sem1.html',
    Literature: 'literatura.html', DeskLit: 'literatura.html', Notation: 'oboznacheniya.html', DeskNota: 'oboznacheniya.html',
    Links: 'links.html', DeskLinks: 'links.html', Settings: '#settings'
  };
  MZ.url = function (n) { return URL[n] || 'index.html'; };
  MZ.urls = function (o) { for (var k in o) URL[k] = o[k]; };

  /* ── прогресс «Знаю» и «Продолжить» ── */
  var PK = { 1: 'la_prog_s1_66', 2: 'la_prog' }, TOT = { 1: 66, 2: 93 };
  MZ.prog = function (sem) { try { return JSON.parse(get(PK[sem]) || '{}') || {}; } catch (e) { return {}; } };
  MZ.known = function (sem) { var p = MZ.prog(sem), n = 0; for (var k in p) if (p[k] === 'know' && +k <= TOT[sem]) n++; return n; };
  MZ.total = function (sem) { return TOT[sem]; };
  MZ.resume = function () {
    var r = null;
    try { r = JSON.parse(get('la_resume') || 'null'); } catch (e) {}
    if (!r) { /* старые записи без времени: берём ту, что есть */
      var a = null, b = null;
      try { a = JSON.parse(get('la_last_66') || 'null'); } catch (e) {}
      try { b = JSON.parse(get('la_last') || 'null'); } catch (e) {}
      if (a) { r = a; r.sem = 1; } else if (b) { r = b; r.sem = 2; }
    }
    if (!r || !r.href) return null;
    var m = /#b(\d+)/.exec(r.href); if (!m) return null;
    r.n = +m[1]; r.sem = r.sem || (/sem2/.test(r.href) ? 2 : 1);
    return r;
  };
  MZ.knownList = function (sem) { var p = MZ.prog(sem), a = []; for (var k in p) if (p[k] === 'know' && +k <= TOT[sem]) a.push(+k); return a; };
  MZ.setKnow = function (sem, n, on) { var p = MZ.prog(sem); if (on) p[n] = 'know'; else p[n] = 'read'; put(PK[sem], JSON.stringify(p)); };
  MZ.markRead = function (sem, n) { var p = MZ.prog(sem); if (p[n] !== 'know' && p[n] !== 'read') { p[n] = 'read'; put(PK[sem], JSON.stringify(p)); } };
  MZ.remember = function (sem, n, title) {
    var pad = (n < 10 ? '0' : '') + n;
    put(sem === 1 ? 'la_last_66' : 'la_last', JSON.stringify({ href: 'algebra-sem' + sem + '.html#b' + n, title: 'Вопрос ' + pad + ' · ' + title }));
  };
  var QK = { 1: 'la_quiz_s1', 2: 'la_quiz' };
  MZ.quizRes = function (sem) { try { return JSON.parse(get(QK[sem]) || '{}') || {}; } catch (e) { return {}; } };
  MZ.saveQuiz = function (sem, n, r) { var a = MZ.quizRes(sem); a[n] = r; put(QK[sem], JSON.stringify(a)); };

  /* ── карточки билетов: отдельный файл на семестр, грузится один раз ── */
  var CW = {};
  MZ.cardsReady = function (sem, defs, q) {
    var w = CW[sem] || (CW[sem] = {});
    if (defs && !D.getElementById('mz-defs' + sem)) { var box = D.createElement('div'); box.id = 'mz-defs' + sem; box.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; box.innerHTML = defs; D.body.appendChild(box); }
    w.data = q; if (w.res) w.res(q);
  };
  MZ.cards = function (sem) {
    var w = CW[sem] || (CW[sem] = {});
    if (w.data) return Promise.resolve(w.data);
    if (!w.p) {
      w.p = new Promise(function (res) { w.res = res; });
      var s = D.createElement('script'); s.src = 'cards-sem' + sem + '.js'; s.async = true;
      s.onerror = function () { w.p = null; MZ.toast('Нет связи — текст билета не загрузился'); };
      D.head.appendChild(s);
    }
    return w.p;
  };
  /* вставить билет в контейнер: формулы уже готовы, скрипты живых доказательств — запускаем */
  /* цвет «Лекция ГН»: карточки оформлены как слайды лекций. Разделу — вид (data-k) и метка как на слайдах:
     «Теор.», «Утв.», «Лемма.», «Следствие.», «Пример.», «Замечание.»; заголовок-«вид» (просто «Теорема») — data-g, его прячет CSS.
     Метки видны только при этом цвете (класс mz-k). */
  var GNK = [[/^Теорем/, 'thm', 'Теор.'], [/^Утвержден/, 'st', 'Утв.'], [/^Лемм/, 'lem', 'Лемма.'], [/^Следстви/, 'cor', 'Следствие.'],
    [/^Пример/, 'ex', 'Пример.'], [/^Замечани/, 'note', 'Замечание.'], [/^Определени/, 'def', ''], [/^Свойств/, 'prop', '']];
  var GNG = /^(Теорема|Утверждение|Лемма|Следствие|Пример|Примеры|Замечание|Замечания|Определение|Определения)$/;
  function gnTag(host) {
    var list = host.querySelectorAll('.mzc-sec, .mzc-note');
    for (var i = 0; i < list.length; i++) {
      var s = list[i], h = s.firstElementChild; if (!h || !h.classList.contains('mzc-h') || s.hasAttribute('data-k')) continue;
      var t = (h.textContent || '').replace(/\s+/g, ' ').trim(), k = '', lb = '';
      for (var j = 0; j < GNK.length; j++) if (GNK[j][0].test(t)) { k = GNK[j][1]; lb = GNK[j][2]; break; }
      if (!k) { if (s.classList.contains('mzc-thm')) { k = 'thm'; lb = 'Теор.'; } else if (s.classList.contains('mzc-ex')) { k = 'ex'; lb = 'Пример.'; }
        else if (s.classList.contains('mzc-note')) { k = 'note'; lb = 'Замечание.'; } else k = 'def'; }
      s.setAttribute('data-k', k); if (GNG.test(t)) s.setAttribute('data-g', '1');
      var b = h.nextElementSibling; if (!lb || !b || !b.classList.contains('mzc-b')) continue;
      var p = b.firstElementChild, sp = D.createElement('span'); sp.className = 'mzk-lbl'; sp.textContent = lb;
      if (p && p.classList.contains('mz-p')) p.insertBefore(sp, p.firstChild);
      else { sp.className = 'mzk-lbl mzk-lbb'; b.insertBefore(sp, p); }
    }
  }
  MZ.fillCard = function (host, sem, n, q) {
    var c = q && q[n]; if (!host || !c) return false;
    host.innerHTML = '<div class="q-card open" data-q="' + n + '">' + c[0] + '</div>';
    gnTag(host);
    if (c[2]) c[2].forEach(function (code) { var s = D.createElement('script'); s.text = code; host.appendChild(s); });
    host.__q = sem + ':' + n;
    return true;
  };
  /* раскрытие «Доказательства» внутри вставленного текста */
  D.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('.mzc-pb') : null; if (!b) return;
    var pf = b.parentNode, on = !pf.classList.contains('on');
    pf.classList.toggle('on', on); b.setAttribute('aria-expanded', on ? 'true' : 'false');
    var h = b.querySelector('.mzc-ph'); if (h) h.textContent = on ? 'скрыть' : 'показать';
    var ev; try { ev = new CustomEvent('mzproof', { bubbles: true }); } catch (x) { ev = D.createEvent('Event'); ev.initEvent('mzproof', true, true); }
    pf.dispatchEvent(ev);
  });

  MZ.resetKnow = function () {
    [1, 2].forEach(function (s) {
      var p = MZ.prog(s), ch = false;
      for (var k in p) if (p[k] === 'know') { p[k] = 'read'; ch = true; }
      if (ch) put(PK[s], JSON.stringify(p));
    });
  };
  MZ.knowLabel = function () {
    var a = MZ.known(1), b = MZ.known(2);
    return (a + b) ? '1 семестр: знаю ' + a + ' из 66 · 2 семестр: ' + b + ' из 93' : 'Отметок пока нет';
  };

  /* ── установка и обновление ── */
  MZ.inApp = function () { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; };
  MZ.install = function () { if (typeof window.moziInstall === 'function') window.moziInstall(); };
  MZ.checkUpdate = function (cb) {
    if (!('serviceWorker' in navigator)) { cb('ok'); return; }
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg) { cb('ok'); return; }
      reg.update().then(function () {
        var w = reg.installing || reg.waiting;
        if (!w) { cb('ok'); return; }
        cb('new');
        var go = function () { location.reload(); };
        if (w.state === 'installed' || w.state === 'activated') setTimeout(go, 500);
        else w.addEventListener('statechange', function () { if (w.state === 'installed' || w.state === 'activated') setTimeout(go, 500); });
      }, function () { cb('off'); });
    }, function () { cb('ok'); });
  };

  /* ── файлы для чтения без интернета (тот же кэш, что у service worker: mozi-files) ── */
  MZ.saved = function (urls) {
    if (!window.caches) return Promise.resolve({});
    return caches.open('mozi-files').then(function (c) {
      return Promise.all(urls.map(function (u) { return c.match(u).then(function (r) { return [u, !!r]; }); }));
    }).then(function (pairs) { var o = {}; pairs.forEach(function (p) { o[p[0]] = p[1]; }); return o; }, function () { return {}; });
  };
  MZ.save = function (urls) {
    if (!window.caches) return Promise.reject(new Error('no cache'));
    return caches.open('mozi-files').then(function (c) {
      return Promise.all(urls.map(function (u) {
        return fetch(u, { cache: 'reload' }).then(function (r) { if (!r.ok) throw new Error(r.status); return c.put(u, r); });
      }));
    });
  };

  /* ── скрипты по требованию (база квизов, задачи) и формулы в них ── */
  var LS = {};
  MZ.load = function (src) {
    if (LS[src]) return LS[src];
    return (LS[src] = new Promise(function (res, rej) {
      var s = D.createElement('script'); s.src = src; s.async = true;
      s.onload = function () { res(); }; s.onerror = function () { LS[src] = null; rej(new Error(src)); };
      D.head.appendChild(s);
    }));
  };
  /* MathJax — только для квизов и задач (текст билетов отрисован заранее).
     Размеры переводим из ex в em по метрике MathJax — как у готовых формул. */
  var MJ = null;
  MZ.mj = function () {
    if (MJ) return MJ;
    window.MathJax = { tex: { inlineMath: [['$', '$'], ['\\(', '\\)']], displayMath: [['$$', '$$'], ['\\[', '\\]']], processEscapes: true, tags: 'none' },
      svg: { fontCache: 'global' }, options: { skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'] }, startup: { typeset: false } };
    var urls = ['https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-svg.js', 'https://cdnjs.cloudflare.com/ajax/libs/mathjax/3.2.2/es5/tex-svg.js', 'https://unpkg.com/mathjax@3/es5/tex-svg.js'];
    MJ = new Promise(function (res, rej) {
      var i = 0;
      (function next() {
        if (i >= urls.length) { MJ = null; rej(new Error('mathjax')); return; }
        MZ.load(urls[i++]).then(function () { MathJax.startup.promise.then(res); }, next);
      })();
    });
    return MJ;
  };
  function emFix(root) {
    var k = 0.442 * 1.06, L = root.querySelectorAll('mjx-container > svg');
    for (var i = 0; i < L.length; i++) {
      var s = L[i];
      if (s.__em) continue; s.__em = 1;
      ['width', 'height'].forEach(function (a) { var v = s.getAttribute(a); if (v && /ex$/.test(v)) s.setAttribute(a, (parseFloat(v) * k).toFixed(3) + 'em'); });
      var va = s.style.verticalAlign; if (va && /ex$/.test(va)) s.style.verticalAlign = (parseFloat(va) * k).toFixed(3) + 'em';
      var c = s.parentNode; if (c.getAttribute('display') !== 'true' && parseFloat(s.getAttribute('width')) > 15) c.classList.add('mz-nwl');
    }
  }
  MZ.tex = function (els) {
    els = [].concat(els).filter(Boolean);
    if (!els.length) return Promise.resolve();
    var has = els.some(function (e) { return /\$|\\\(/.test(e.textContent); });
    if (!has) return Promise.resolve();
    return MZ.mj().then(function () {
      return MathJax.typesetPromise(els).then(function () { els.forEach(emFix); });
    }).catch(function () {});
  };

  /* живое доказательство: показать текущую строку под «плеером» */
  window.mzIntoView = function (l) {
    if (!l) return; var sc = l.closest('#mzd-rd') || l.closest('.mz-sc'); if (!sc) return;
    var w = l.closest('.mzp-wrap'), p = w && w.querySelector('.mzp-panel'), r = l.getBoundingClientRect();
    var top = p && getComputedStyle(p).position === 'sticky' ? p.getBoundingClientRect().bottom + 10 : sc.getBoundingClientRect().top + 80;
    var bot = window.innerHeight - 96;
    if (r.top < top || r.bottom > bot) sc.scrollBy({ top: r.top - (top + Math.max(0, (bot - top - r.height) * 0.35)), behavior: 'smooth' });
  };

  /* ── всплывающее сообщение (для экранов без своего) ── */
  var tEl, tT;
  MZ.toast = function (t) {
    if (!tEl) { tEl = D.createElement('div'); tEl.className = 'mz-app-toast'; tEl.setAttribute('role', 'status'); D.body.appendChild(tEl); }
    tEl.textContent = t; tEl.classList.add('on'); clearTimeout(tT);
    tT = setTimeout(function () { tEl.classList.remove('on'); }, 2000);
  };

  /* ── экраны ── */
  var app, cur = null, curKind = null, spec = null, deskMQ = window.matchMedia ? matchMedia('(min-width: 900px)') : null;
  function wrap(inst) {
    var r = inst.__render;
    inst.__render = function () { r(); if (!inst.__dead) MZ.sync(inst); };
    /* экран только что отрисован с этим состоянием — от него и считаем изменения */
    if (inst.state) inst.__last = snap(inst.state);
    live.push(inst);
    Promise.resolve().then(function () { fresh(inst); });
    /* тема или настройки поменялись в другой вкладке */
    inst.__onStore = function (e) {
      if (!e || !(e.key === 'la_theme' || e.key === 'la_tmode' || PKEY[e.key])) return;
      if (e.key === 'la_theme' || e.key === 'la_tmode') rereadTheme();
      applyAttrs(); fresh(inst);
    };
    addEventListener('storage', inst.__onStore);
    return inst;
  }
  function unwrap(inst) {
    if (!inst) return;
    inst.__dead = true; removeEventListener('storage', inst.__onStore);
    var i = live.indexOf(inst); if (i >= 0) live.splice(i, 1);
    window.mzUnmount(inst);
  }
  /* тема из localStorage → <html> (страница вернулась из кэша «назад», вкладка снова видна, сменили в другой вкладке) */
  function rereadTheme() {
    var v = get('la_theme') === 'paper' ? 'paper' : 'dusk';
    if (get('la_tmode') === 'auto' && window.matchMedia) v = matchMedia('(prefers-color-scheme: light)').matches ? 'paper' : 'dusk';
    if (get('la_acc') === 'g') v = 'paper';
    if (H.getAttribute('data-theme') !== v) H.setAttribute('data-theme', v);
    paintBars();
  }
  MZ.reread = function () { rereadTheme(); applyAttrs(); live.forEach(fresh); };
  /* ── адрес внутри страницы семестра: #bN, #prep, #q28, #t14 … ── */
  MZ.route = function () {
    var h = (location.hash || '').replace(/^#/, ''), m;
    if (!h || h === 'settings') return { name: 'list' };
    if ((m = /^b(\d+)$/.exec(h))) return { name: 'ticket', n: +m[1] };
    if ((m = /^q(\d+)$/.exec(h))) return { name: 'quiz', n: +m[1] };
    if ((m = /^qt$/.exec(h))) return { name: 'quiz', n: 0, terms: true };
    if ((m = /^qc(\d+)$/.exec(h))) return { name: 'quiz', n: 0, chap: +m[1] };
    if ((m = /^t(\d+)(?:-(\d+))?$/.exec(h))) return { name: 'task', n: +m[1], i: m[2] ? +m[2] : 0 };
    if ((m = /^prep(?:-(quiz|var|tasks))?$/.exec(h))) return { name: 'prep', pane: m[1] || '' };
    if (h === 'demo' || h === 'basics') return { name: h };
    return { name: 'list' };
  };
  var memo = {};   /* прокрутка экранов, чтобы «назад» возвращал на то же место */
  function pick(kind) { var s = spec[kind] || spec.phone; return typeof s === 'function' ? s(MZ.route()) : s; }
  function mount(kind) {
    var s = pick(kind);
    if (cur) {
      var sc = app.querySelector('.mz-sc'); if (sc && cur.__key) memo[cur.__key] = sc.scrollTop;
      unwrap(cur); cur = null;
    }
    app.className = 'mz-' + (s[5] || kind);
    cur = wrap(window.mzMount(app, s[0], MZ.prepare(s[1]), s[2] || {}));
    cur.__key = kind + ':' + (s[3] || s[0]);
    curKind = kind;
    MZ.sync(cur);
    var y = memo[cur.__key];
    if (y && s[4] !== false) requestAnimationFrame(function () { var sc = app.querySelector('.mz-sc'); if (sc) sc.scrollTop = y; });
  }
  MZ.boot = function (sp) {
    spec = sp; app = D.getElementById('mz-app');
    var kind = function () { return spec.desk && deskMQ && deskMQ.matches ? 'desk' : 'phone'; };
    mount(kind());
    if (deskMQ) {
      var on = function () { var k = kind(); if (k !== curKind) mount(k); };
      if (deskMQ.addEventListener) deskMQ.addEventListener('change', on); else if (deskMQ.addListener) deskMQ.addListener(on);
    }
    addEventListener('hashchange', function () {
      if (location.hash === '#settings') return;
      var s = pick(curKind), key = curKind + ':' + (s[3] || s[0]);
      if (cur && cur.__key === key) { if (cur.onRoute) cur.onRoute(MZ.route()); else cur.setState({ route: MZ.route() }); }
      else mount(curKind);
    });
    /* «Как в системе»: следуем за системой */
    var sys = window.matchMedia ? matchMedia('(prefers-color-scheme: light)') : null;
    if (sys) {
      var onSys = function () { if (get('la_tmode') !== 'auto') return; MZ.setTh(sys.matches ? 'd' : 'n', 'a'); MZ.reread(); };
      if (sys.addEventListener) sys.addEventListener('change', onSys); else if (sys.addListener) sys.addListener(onSys);
    }
    addEventListener('pageshow', function (e) { if (e && e.persisted) MZ.reread(); });
    D.addEventListener('visibilitychange', function () { if (!D.hidden) MZ.reread(); });
    paintBars();
  };
  /* «назад» внутри страницы: если предыдущий адрес — тот, куда идём, то по истории (жест «назад» работает так же) */
  /* список билетов — и «#», и «#list» (у вкладок и рейла свой адрес: «#» у них значит «этот же экран») */
  var norm = function (h) { return (!h || h === '#' || h === '#list') ? '' : h; };
  var stack = [norm(location.hash)];
  addEventListener('hashchange', function () {
    var h = norm(location.hash);
    if (stack.length > 1 && stack[stack.length - 2] === h) stack.pop(); else stack.push(h);
  });
  MZ.back = function (to) {
    to = norm(to ? (to.charAt(0) === '#' ? to : '#' + to) : '');
    if (stack.length > 1 && stack[stack.length - 2] === to) history.back(); else location.hash = to;
  };
  MZ.current = function () { return cur; };

  /* ── «Настройки» на телефоне: экран поверх, въезжает справа ── */
  var over = null, set = null;
  MZ.openSettings = function (where) {
    if (!MZ.settingsSpec) return;
    if (curKind === 'desk' && cur && cur.state && 'set' in cur.state) { cur.setState({ set: true }); return; }
    if (!over) { over = D.createElement('div'); over.id = 'mz-over'; over.className = 'mz-phone'; D.body.appendChild(over); }
    if (set) return;
    set = wrap(window.mzMount(over, MZ.settingsSpec[0], MZ.prepare(MZ.settingsSpec[1]), {}));
    over.classList.remove('out'); void over.offsetWidth; over.classList.add('in');
    if (where === 'about') setTimeout(function () { var sc = over.querySelector('.mz-sc'); if (sc) sc.scrollTop = sc.scrollHeight; }, 60);
    if (cur && cur.state && cur.state.menu) cur.setState({ menu: false });
  };
  MZ.closeSettings = function () {
    if (!set) return;
    over.classList.remove('in'); over.classList.add('out');
    var s = set; set = null;
    /* экран под настройками уже получил тему и настройки в момент выбора; на всякий случай — сверка */
    if (cur) fresh(cur);
    setTimeout(function () { unwrap(s); over.classList.remove('out'); }, H.getAttribute('data-motion') === 'calm' ? 0 : 380);
  };
  /* ссылки «#settings» открывают настройки */
  /* Если экран сам ведёт по ссылке после анимации иконки (шестерёнка крутится ≈0,46 с), он отменяет
     переход и потом нажимает ссылку ещё раз — тогда и открываем. */
  D.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href="#settings"]') : null;
    if (!a || e.defaultPrevented) return; e.preventDefault(); MZ.openSettings(a.getAttribute('data-to'));
  });
  /* установленное приложение на iPhone: WebKit иногда укорачивает окно на высоту строки состояния (≈59 pt) —
     сразу или после первой клавиатуры, — и нижняя панель «всплывает», а снизу остаётся пустая полоса.
     Высоту экрана задаём сами: полный экран в текущей ориентации (класс mz-sa ставит скрипт в <head>). */
  if (H.classList.contains('mz-sa')) {
    var fitH = function () {
      var ls = innerWidth > innerHeight, sh = ls ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height);
      var mh = Math.max(innerHeight, sh);
      H.style.setProperty('--mz-h', mh + 'px'); H.style.setProperty('--mz-gap', (mh - innerHeight) + 'px');
    };
    addEventListener('resize', fitH); addEventListener('orientationchange', function () { setTimeout(fitH, 300); });
    /* после клавиатуры — пересчитать раскладку (WebKit заново меряет окно, когда приложение на миг скрывается и показывается) */
    D.addEventListener('focusout', function (e) {
      var t = e.target; if (!t || !/^(INPUT|TEXTAREA)$/.test(t.tagName)) return;
      setTimeout(function () {
        fitH(); var a = D.getElementById('mz-app'); if (!a) return;
        var sc = a.querySelectorAll('.mz-sc'), ys = []; for (var i = 0; i < sc.length; i++) ys.push(sc[i].scrollTop);
        a.style.display = 'none'; void a.offsetHeight; a.style.display = '';
        for (var j = 0; j < sc.length; j++) sc[j].scrollTop = ys[j];
      }, 160);
    });
  }
  /* iPhone: без обработчика касаний Safari не показывает нажатие (:active) — кнопки не «проседают» */
  try { D.addEventListener('touchstart', function () {}, { passive: true }); } catch (e) {}
  /* смена темы «каплей» — только когда анимации включены */
  if (D.startViewTransition && !D.__mzvt) {
    D.__mzvt = true;
    var svt = D.startViewTransition;
    D.startViewTransition = function (cb) {
      if (H.getAttribute('data-motion') === 'calm') {
        var r; try { r = cb && cb(); } catch (x) {}
        var pr = Promise.resolve(r).then(function () {});
        return { finished: pr, ready: pr, updateCallbackDone: pr, skipTransition: function () {} };
      }
      return svt.call(D, cb);
    };
  }
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && set) MZ.closeSettings(); });
  addEventListener('popstate', function () { if (set) MZ.closeSettings(); });

  /* ── учёт «Продолжить» со старых страниц семестров (пишут la_last / la_last_66) ── */
  try {
    var _set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      _set.call(this, k, v);
      if (this === window.localStorage && (k === 'la_last' || k === 'la_last_66')) {
        try { var d = JSON.parse(v); d.sem = k === 'la_last' ? 2 : 1; d.t = Date.now(); _set.call(this, 'la_resume', JSON.stringify(d)); } catch (e) {}
      }
    };
  } catch (e) {}
})();
