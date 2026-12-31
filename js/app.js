/* GTT Web: user interface. */
(function (GTT) {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var t = GTT.t;
  var ZOOMS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16, 20];
  var BASE_ZOOM = 4;
  var STORE_KEY = 'gttweb.view.v1';

  var DEFAULT_VIEW = {
    mode: 'real', reverse: false, orient: 'v', zoom: BASE_ZOOM,
    ratios: { width: 3, end: 5, centre: 0 },
    flags: { colours: true, grid: true, numbers: true, boxes: true, threading: false, highlights: false,
      dirChanges: false, twists: false, idle: false, holeTags: false, turnDir: false, twining: false },
    turnDirStyle: 'letters',
    twillBoxes: 'rhythm',
    highlight: { x: 4, y: 4, colour: '#ff0000', width: 1 },
    tab: 'turning',
    weave: { interchange: 'turn', twistMode: 'turn' }
  };

  var state = { docs: [], active: null, view: loadView(), seq: 0 };

  /* ---------- persistence (per-browser conveniences only) ---------- */

  function loadView() {
    var v = JSON.parse(JSON.stringify(DEFAULT_VIEW));
    try {
      var saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        Object.keys(v).forEach(function (k) {
          if (saved[k] === undefined) return;
          if (typeof v[k] === 'object' && v[k] !== null) Object.assign(v[k], saved[k]);
          else v[k] = saved[k];
        });
      }
    } catch (e) { /* storage unavailable: use defaults */ }
    return v;
  }
  function saveView() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state.view)); } catch (e) { /* ignore */ }
  }

  /* ---------- messages ---------- */

  var toastTimer = null;
  function toast(msg, isError) {
    var box = $('toast');
    box.textContent = msg;
    box.className = 'toast' + (isError ? ' error' : '');
    box.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.hidden = true; }, isError ? 7000 : 3200);
  }

  /* ---------- documents ---------- */

  function activeDoc() {
    for (var i = 0; i < state.docs.length; i++) if (state.docs[i].id === state.active) return state.docs[i];
    return null;
  }

  // Work out the turning sequence (for block designs) and weave it.
  function rebuild(doc) {
    try {
      doc.woven = GTT.gen.generate(doc.p, state.view.weave) || doc.p;
    } catch (e) {
      doc.woven = null;
      toast(t('app.noTurningSequence', { reason: e.message }), true);
    }
    doc.sim = doc.woven ? GTT.sim.simulate(doc.woven) : null;
    if (doc.sim && doc.selectedPick !== null && doc.selectedPick >= doc.sim.nPicks) doc.selectedPick = null;
  }

  function addDoc(p) {
    var doc = { id: ++state.seq, p: p, sim: null, woven: null, selectedPick: null,
      history: new GTT.edit.History(), dirty: false, pickSel: [] };
    rebuild(doc);
    state.docs.push(doc);
    state.active = doc.id;
    fitZoom(doc);
    if (p.warnings && p.warnings.length) toast(p.warnings[0]);
    refresh();
  }

  // Pick a zoom so the band fills the viewing area without being tiny.
  function fitZoom(doc) {
    var p = doc.woven || doc.p, v = state.view;
    var wrap = $('band-wrap');
    var availH = (wrap && wrap.clientHeight) || (window.innerHeight - 160);
    var availW = (wrap && wrap.clientWidth) || (window.innerWidth - 420);
    if (availH < 200) availH = Math.max(320, window.innerHeight * 0.55);
    if (availW < 200) availW = window.innerWidth - 32;
    var across, along;
    if (p.kind === 'threaded' && p.cards) {
      across = p.cards.length * v.ratios.width;
      along = (p.picks.length + 1) * (v.ratios.end + v.ratios.centre);
    } else {
      across = (p.width || (p.font ? p.font.height : 20)) * 3;
      along = Math.max(1, (p.length || (p.visual ? p.visual.length : 20))) * 4.5;
    }
    if (v.orient === 'h') { var swap = across; across = along; along = swap; }
    var best = ZOOMS[0];
    ZOOMS.forEach(function (z) {
      if (z <= 10 && across * z + 60 <= availW && (along * z + 60 <= availH || z <= 3)) best = z;
    });
    v.zoom = best;
  }

  function closeDoc(id) {
    var i = state.docs.findIndex(function (d) { return d.id === id; });
    if (i < 0) return;
    if (state.docs[i].dirty && !window.confirm(t('app.confirmClose', { name: state.docs[i].p.name }))) return;
    state.docs.splice(i, 1);
    if (state.active === id) state.active = state.docs.length ? state.docs[Math.max(0, i - 1)].id : null;
    refresh();
  }

  function openText(text, fileName) {
    try {
      var isTwt = GTT.twt && GTT.twt.looksLikeTwt(text);
      addDoc(isTwt ? GTT.twt.parse(text, fileName) : GTT.io.parse(text, fileName));
      return true;
    } catch (e) {
      toast(t('app.cannotOpen', { file: fileName || t('app.theFile'), reason: e.message }), true);
      return false;
    }
  }

  function openFiles(fileList) {
    Array.prototype.forEach.call(fileList, function (f) {
      f.arrayBuffer().then(function (buf) {
        // Twisted Threads files are UTF-8 JSON; GTT files say their encoding.
        var bytes = new Uint8Array(buf), i = 0;
        if (bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) i = 3;
        while (i < bytes.length && bytes[i] <= 32) i++;
        var text = bytes[i] === 0x7B ? new TextDecoder('utf-8').decode(bytes) : GTT.io.decodeBytes(buf);
        openText(text, f.name);
      }).catch(function (e) { toast(t('app.cannotRead', { file: f.name, reason: e.message }), true); });
    });
  }

  /* ---------- rendering ---------- */

  function renderOptions(doc) {
    var v = state.view;
    var css = getComputedStyle(document.documentElement);
    return {
      zoom: v.zoom, ratios: v.ratios, mode: v.mode, orient: v.orient, reverse: v.reverse,
      flags: v.flags, turnDirStyle: v.turnDirStyle, highlight: v.highlight,
      twillBoxes: v.twillBoxes !== 'dirs',
      gridColour: '#808080',
      // Printing always uses a white page, whatever the screen theme.
      background: state.printing ? '#ffffff' : (css.getPropertyValue('--band-bg').trim() || '#f7f8f5'),
      textColour: state.printing ? '#000000' : (css.getPropertyValue('--ink').trim() || '#222'),
      selectedPick: doc && !state.printing ? doc.selectedPick : null
    };
  }

  function patternColour(p, card, which) {
    var c = p.cards[card] || p.cards[0];
    if (!c) return which === 'X' ? '#000000' : '#ffffff';
    if (p.kind === 'twill') {
      // Twill cards carry two colours; the pattern colour is the first card's hole A.
      var pc = p.cards[0].holes[0];
      var other = c.holes.find(function (h) { return h !== pc; });
      return p.palette[which === 'X' ? pc : (other === undefined ? pc : other)];
    }
    return p.palette[which === 'X' ? c.holes[0] : c.holes[Math.min(2, c.holes.length - 1)]];
  }

  function drawDoc(doc) {
    var canvas = $('band');
    var p = doc.p, o = renderOptions(doc);
    var note = $('band-note');
    note.hidden = true;
    var L;
    var showDesign = p.kind !== 'threaded' && (state.view.mode === 'design' || !doc.sim);
    if (!showDesign) {
      if (o.mode === 'design') o.mode = 'real';
      o.twiningReal = !!doc.woven.twining;
      o.brocade = doc.woven.brocade || null;
      L = GTT.render.drawThreaded(canvas, doc.woven, doc.sim, o);
      if (o.selectedPick !== null && o.selectedPick !== undefined) drawSelection(canvas, L, o.selectedPick, o);
    } else {
      var grid = [], opts = { cellW: 2, cellH: 2 }, colourFor;
      var dark = '#1c1c1c', light = '#ffffff';
      switch (p.kind) {
        case 'doubleface':
          grid = p.data; opts = { cellW: 2, cellH: 4 };
          colourFor = function (ch, c) { return patternColour(p, c, ch === 'X' ? 'X' : '.'); };
          break;
        case 'twill':
          grid = p.data; opts = { cellW: 2, cellH: 6, stagger: function (c) { return (c % 2) ? 0 : 0.5; } };
          var lf = p.longFloats || [];
          opts.mark = function (c, r) { return lf[r] && lf[r][c] === 'X'; };
          opts.markColour = '#ff0000';
          colourFor = function (ch, c) { return patternColour(p, c, ch === 'X' ? 'X' : '.'); };
          break;
        case 'twist':
          grid = p.data; opts = { cellW: 2, cellH: 3 };
          colourFor = function (ch) { return ch === 'X' ? dark : light; };
          break;
        case 'brocade':
          grid = p.visual; opts = { cellW: 2, cellH: 2 };
          colourFor = function (ch) {
            if (ch === '.' || !ch) return '#e9e4d8';
            var wi = ch.charCodeAt(0) - 65;
            return (p.wefts[wi] && p.wefts[wi].colour) || dark;
          };
          break;
        case 'letteredband':
          grid = p.font ? GTT.gen.letterRows(p.font, p.text || []) : [];
          opts = { cellW: 2, cellH: 4 };
          colourFor = function (ch) { return ch === 'X' ? dark : light; };
          break;
        case 'font':
          var all = GTT.gen.fontRows(p.font);
          grid = all; opts = { cellW: 2, cellH: 4 };
          colourFor = function (ch) { return ch === 'X' ? dark : light; };
          break;
      }
      if (!grid.length) {
        var ctx = canvas.getContext('2d'); canvas.width = canvas.height = 1; ctx.clearRect(0, 0, 1, 1);
        note.textContent = t('app.noDesign'); note.hidden = false;
        return;
      }
      L = GTT.render.drawGrid(canvas, grid, Object.assign({}, o, { mode: 'block' }), colourFor, opts);
    }
    doc.layout = L;
  }

  function drawSelection(canvas, L, k, o) {
    var ctx = canvas.getContext('2d');
    var css = getComputedStyle(document.documentElement);
    var weld = css.getPropertyValue('--weld').trim() || '#d4a72c';
    var v0 = k * L.P + L.s / 2, v1 = v0 + L.P;
    var x, y, wd, ht;
    if (L.orient === 'h') {
      x = L.ox + L.bandV - v1; wd = L.P;
      y = L.oy; ht = L.bandU + L.boxes;
    } else {
      x = L.ox; wd = L.bandU + L.boxes;
      y = L.oy + L.bandV - v1; ht = L.P;
    }
    ctx.save();
    ctx.lineWidth = 3; ctx.strokeStyle = weld;
    ctx.strokeRect(x - 2, y, wd + 4, ht);
    ctx.restore();
  }

  /* ---------- side panels ---------- */

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function packSummary(acts) {
    var out = [];
    acts.forEach(function (a) {
      if (a.target !== 'Pack') return;
      var verb = a.type === 'Twist' ? t('turning.pack.twist') : (a.dir === 'B' ? 'B' : (a.dir === 'I' ? t('turning.pack.idle') : 'F'));
      out.push(a.id + ' ' + verb);
    });
    return out.join(', ');
  }

  function turningPanel(doc) {
    var p = doc.p;
    var s = doc.sim;
    if (!s) return '<p class="muted">' + t('turning.none') + '</p>';
    if (!s.nPicks) return '<p class="muted">' + t('turning.noPicks') + '</p>';
    var gen = p.kind !== 'threaded' ? '<p class="muted">' + t('turning.workedOut') + '</p>' : '';
    var usesPacks = s.summary.some(function (x) { return x.packs; });
    var anyIdle = s.summary.some(function (x) { return x.I.length && x.I.length < s.nCards; });
    var rhythmBoxes = state.view.twillBoxes !== 'dirs' && doc.woven && doc.woven.rhythm;
    var legend = rhythmBoxes
      ? '<span class="bx f">5</span> ' + t('turning.box.withRhythm') + ' <span class="bx b">5</span> ' + t('turning.box.againstRhythm') + ' ' + t('turning.box.rhythmExplained')
      : '<span class="bx f">5</span> ' + t('turning.box.forwards') + ' <span class="bx b">5</span> ' + t('turning.box.backwards') +
        ' <span class="bx i">5</span> ' + t('turning.box.idle') + ' <span class="bx d">5</span> ' + t('turning.box.double') + ' ' + t('turning.box.explained');
    var h = gen + (state.view.flags.boxes ? '<p class="muted legend">' + legend + '</p>' : '');
    h += '<table class="seq"><thead><tr><th class="n">' + t('turning.pick') + '</th><th>' + t('turning.forwards') + '</th><th>' + t('turning.backwards') + '</th>' +
      (anyIdle ? '<th>' + t('turning.idle') + '</th>' : '') + '<th>' + t('turning.twist') + '</th>' + (usesPacks ? '<th>' + t('turning.packs') + '</th>' : '') + '</tr></thead><tbody>';
    for (var k = s.nPicks - 1; k >= 0; k--) {
      var x = s.summary[k];
      h += '<tr data-pick="' + k + '"' + (doc.selectedPick === k ? ' class="sel"' : '') + '><td class="n">' + (k + 1) + '</td><td>' +
        GTT.sim.formatRanges(x.F) + '</td><td>' + GTT.sim.formatRanges(x.B) + '</td>' +
        (anyIdle ? '<td>' + (x.I.length < s.nCards ? GTT.sim.formatRanges(x.I) : t('turning.all')) + '</td>' : '') +
        '<td>' + GTT.sim.formatRanges(x.twist) + '</td>' +
        (usesPacks ? '<td>' + esc(packSummary(x.actions)) + '</td>' : '') + '</tr>';
    }
    return h + '</tbody></table>';
  }

  function threadingPanel(doc) {
    var p = doc.woven || doc.p;
    var cards = p.cards || [];
    if (doc.p.kind === 'twist') {
      p = doc.p;
      var chart = '<p class="muted">' + t('threading.twistPatterned') + '</p><div class="chart-scroll"><table class="thread-chart"><tr>';
      (p.twistThreading || []).forEach(function (_, i) { chart += '<th>' + (i + 1) + '</th>'; });
      chart += '</tr><tr>';
      (p.twistThreading || []).forEach(function (th) { chart += '<td class="thr">' + th + '</td>'; });
      return chart + '</tr></table></div>';
    }
    if (!cards.length) return '<p class="muted">' + t('threading.noCards') + '</p>';
    var nH = 0;
    cards.forEach(function (c) { nH = Math.max(nH, c.holes.length); });
    var h = '<p class="muted">' + t('threading.explained', { lastHole: GTT.sim.holeLetter(nH - 1) }) + '</p>';
    h += '<div class="chart-scroll"><table class="thread-chart"><tr><th></th>';
    cards.forEach(function (_, i) { h += '<th>' + (i + 1) + '</th>'; });
    h += '</tr>';
    for (var r = 0; r < nH; r++) {
      h += '<tr><th>' + GTT.sim.holeLetter(r) + '</th>';
      cards.forEach(function (c) {
        if (r < c.holes.length) {
          var col = p.palette[c.holes[r]] || '#000';
          h += '<td style="background:' + col + '" title="' + esc(t('threading.hole', { hole: GTT.sim.holeLetter(r), number: c.holes[r] + 1, colour: col })) + '"></td>';
        } else h += '<td class="thr"></td>';
      });
      h += '</tr>';
    }
    h += '<tr><th></th>';
    cards.forEach(function (c) { h += '<td class="thr">' + c.threading + '</td>'; });
    h += '</tr></table></div>';
    var sel = p.selvedges;
    if (sel && (sel.left.length || sel.right.length)) {
      h += '<p class="muted">' + t('threading.selvedges', { left: sel.left.length, right: sel.right.length }) + '</p>';
    }
    h += '<h3>' + t('threading.colours') + '</h3>' + swatches(p);
    return h;
  }

  function swatches(p) {
    var used = {};
    (p.cards || []).forEach(function (c) { c.holes.forEach(function (x) { used[x] = (used[x] || 0) + 1; }); });
    var keys = Object.keys(used).map(Number).sort(function (a, b) { return a - b; });
    if (!keys.length) return '<p class="muted">' + t('threading.noColours') + '</p>';
    return '<div class="swatches">' + keys.map(function (k) {
      return '<span class="swatch"><i style="background:' + p.palette[k] + '"></i>' + (k + 1) + ' <span class="muted">' + t('threading.threads', { n: used[k] }) + '</span></span>';
    }).join('') + '</div>';
  }

  function pickPanel(doc) {
    var s = doc.sim;
    if (!s) return '<p class="muted">' + t('pick.none') + '</p>';
    if (!s.nPicks) return '<p class="muted">' + t('turning.noPicks') + '</p>';
    var k = doc.selectedPick === null ? 0 : doc.selectedPick;
    var x = s.summary[k];
    var h = '<div class="pick-nav"><button class="btn small" data-pick-step="-1" aria-label="' + esc(t('pick.previous.label')) + '">' + t('pick.previous') + '</button>' +
      '<label>' + t('pick.pick') + ' <input type="number" id="pick-input" min="1" max="' + s.nPicks + '" value="' + (k + 1) + '"></label>' +
      '<span class="muted">' + t('pick.of', { count: s.nPicks }) + '</span>' +
      '<button class="btn small" data-pick-step="1" aria-label="' + esc(t('pick.next.label')) + '">' + t('pick.next') + '</button></div>';
    var lines = [];
    function cardsText(list) { return list.length === s.nCards ? t('pick.allCards') : t('pick.cards', { n: list.length, list: GTT.sim.formatRanges(list) }); }
    if (x.twist.length) lines.push(t('pick.twist', { cards: cardsText(x.twist) }));
    if (x.F.length) lines.push(t('pick.forwards', { cards: cardsText(x.F) }));
    if (x.B.length) lines.push(t('pick.backwards', { cards: cardsText(x.B) }));
    if (x.I.length) lines.push(t('pick.idle', { cards: cardsText(x.I) }));
    var dist2 = s.rows[k].map(function (c, i) { return c.dist > 1 && c.dir !== 'I' ? i + 1 : 0; }).filter(Boolean);
    if (dist2.length) { var line = t('pick.double', { cards: cardsText(dist2) }); lines.push(line.charAt(0).toUpperCase() + line.slice(1)); }
    h += '<p>' + lines.map(esc).join('<br>') + '</p>';
    h += '<h3>' + t('pick.topThread') + '</h3><div class="cards-now">';
    s.rows[k].forEach(function (c, i) {
      var col = c.colour;
      h += '<div class="card-now dir-' + c.dir + '"><b>' + (i + 1) + '</b><span class="dot" style="background:' + col + ';color:' + (GTT.colour.isDark(col) ? '#fff' : '#000') + '">' +
        GTT.sim.holeLetter(c.tag) + '</span>' + (c.dir === 'I' ? t('pick.cardIdle') : c.dir) + ' ' + c.thread + '</div>';
    });
    return h + '</div><p class="muted">' + t('pick.explained') + '</p>';
  }

  function detailsPanel(doc) {
    var p = doc.p;
    function fact(name, value) { return '<dt>' + name + '</dt><dd>' + esc(value) + '</dd>'; }
    var h = '<h2>' + esc(p.name) + '</h2>';
    h += '<dl class="facts">' + fact(t('details.type'), GTT.io.kindLabel(p.kind));
    if (p.fileName) h += fact(t('details.file'), p.fileName);
    if (p.version) h += fact(t('details.savedBy'), 'GTT ' + p.version);
    if (p.kind === 'threaded') {
      var holes = {};
      p.cards.forEach(function (c) { holes[c.holes.length] = 1; });
      h += fact(t('details.cards'), t('details.cards.value', { cards: p.cards.length, holes: Object.keys(holes).join(', ') }));
      h += fact(t('details.picks'), p.picks.length);
      if (p.packs.length) h += fact(t('details.packs'), p.packs.map(function (pk) { return pk.name + ' (' + pk.cards.length + ')'; }).join(', '));
    } else if (p.kind === 'font') {
      h += fact(t('details.letters'), p.font.chars.length) + fact(t('details.height'), t('details.height.value', { cards: p.font.height }));
    } else if (p.kind === 'letteredband') {
      h += fact(t('details.text'), (p.text || []).join('')) + fact(t('details.font'), p.fontName || '');
    } else {
      h += fact(t('details.size'), p.kind === 'brocade'
        ? t('details.size.picks', { cards: p.width || 0, picks: p.length || (p.brocadePicks ? p.brocadePicks.length : 0) })
        : t('details.size.rows', { cards: p.width || 0, rows: p.length || 0 }));
      if (p.kind === 'doubleface' || p.kind === 'twill') h += fact(t('details.colours'), p.colourCount);
      if (p.kind === 'twill' && p.backgroundTwill) h += fact(t('details.background'), t('details.background.value', { direction: p.backgroundTwill }));
    }
    h += '</dl>';
    h += '<h3>' + t('details.notes') + '</h3>' + (p.notes ? '<div class="notes">' + esc(p.notes) + '</div>' : '<p class="muted">' + t('details.noNotes') + '</p>');
    if (p.kind !== 'font' && p.kind !== 'twist') h += '<h3>' + (p.paletteName ? t('details.palette.named', { name: esc(p.paletteName) }) : t('details.palette')) + '</h3>' +
      '<div class="swatches">' + p.palette.slice(0, 16).map(function (c, i) { return '<span class="swatch"><i style="background:' + c + '"></i>' + (i + 1) + '</span>'; }).join('') + '</div>';
    if (p.warnings && p.warnings.length) h += '<h3>' + t('details.warnings') + '</h3>' + p.warnings.map(function (w) { return '<p class="warn">' + esc(w) + '</p>'; }).join('');
    return h;
  }

  function renderSide(doc) {
    var tab = state.view.tab;
    document.querySelectorAll('.side-tabs [role=tab]').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === tab)); });
    var body = $('side-body');
    var f = { turning: turningPanel, threading: threadingPanel, pick: pickPanel, details: detailsPanel, edit: GTT.editor.panel }[tab] || turningPanel;
    // Redrawing the panel replaces its contents, so remember where the panel
    // and each sideways-scrolling chart were scrolled to and put them back.
    // Otherwise every click on a card far to the right jumps back to card 1.
    var same = body.dataset.tab === tab;
    var keep = body.scrollTop;
    var inner = same ? scrollState(body) : {};
    body.innerHTML = f(doc);
    body.dataset.tab = tab;
    if (same) { body.scrollTop = keep; restoreScroll(body, inner); }
    if (tab === 'edit') GTT.editor.afterRender(doc, body);
  }

  function scrollKey(el, i) {
    var chart = el.firstElementChild;
    return i + ':' + (chart ? chart.className : '');
  }
  function scrollState(root) {
    var out = {};
    root.querySelectorAll('.chart-scroll').forEach(function (el, i) {
      if (el.scrollLeft || el.scrollTop) out[scrollKey(el, i)] = [el.scrollLeft, el.scrollTop];
    });
    return out;
  }
  function restoreScroll(root, saved) {
    root.querySelectorAll('.chart-scroll').forEach(function (el, i) {
      var v = saved[scrollKey(el, i)];
      if (v) { el.scrollLeft = v[0]; el.scrollTop = v[1]; }
    });
  }

  /* ---------- toolbar state ---------- */

  function syncToolbar(doc) {
    var v = state.view;
    var threaded = doc && doc.p.kind === 'threaded';
    var mode = (threaded && v.mode === 'design') ? 'real' : v.mode;
    document.querySelectorAll('[data-set]').forEach(function (b) {
      var kv = b.dataset.set.split(':');
      var val = kv[1] === 'true' ? true : kv[1] === 'false' ? false : kv[1];
      var cur = kv[0] === 'mode' ? mode : v[kv[0]];
      b.setAttribute('aria-pressed', String(cur === val));
      b.disabled = (kv[1] === 'design' && threaded) || (kv[0] === 'reverse' && mode === 'design');
    });
    var kind = doc ? doc.p.kind : '';
    $('menu-weave').hidden = !(kind === 'twill' || kind === 'twist');
    $('weave-twill').hidden = kind !== 'twill';
    $('weave-twist').hidden = kind !== 'twist';
    document.querySelectorAll('[name=interchange]').forEach(function (r) { r.checked = r.value === v.weave.interchange; });
    document.querySelectorAll('[name=twistMode]').forEach(function (r) { r.checked = r.value === v.weave.twistMode; });
    document.querySelectorAll('[data-flag]').forEach(function (c) { c.checked = !!v.flags[c.dataset.flag]; });
    $('turn-style').value = v.turnDirStyle;
    $('twill-boxes-row').hidden = kind !== 'twill';
    $('twill-boxes').value = v.twillBoxes === 'dirs' ? 'dirs' : 'rhythm';
    $('hl-x').value = v.highlight.x; $('hl-y').value = v.highlight.y;
    $('r-width').value = v.ratios.width; $('r-end').value = v.ratios.end; $('r-centre').value = v.ratios.centre;
    $('zoom-val').textContent = Math.round(v.zoom / BASE_ZOOM * 100) + '%';
  }

  function renderTabs() {
    var nav = $('doc-tabs');
    nav.innerHTML = '';
    state.docs.forEach(function (d) {
      var b = document.createElement('div');
      b.className = 'doc-tab';
      b.setAttribute('aria-current', String(d.id === state.active));
      b.innerHTML = '<span></span><button class="x" aria-label="' + esc(t('header.closePattern')) + '">&times;</button>';
      b.querySelector('span').textContent = (d.dirty ? '\u2022 ' : '') + d.p.name;
      b.title = d.p.fileName || d.p.name;
      b.tabIndex = 0;
      b.addEventListener('click', function (e) {
        if (e.target.classList.contains('x')) { closeDoc(d.id); return; }
        state.active = d.id; refresh();
      });
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter') { state.active = d.id; refresh(); } });
      nav.appendChild(b);
    });
  }

  function refresh() {
    var doc = activeDoc();
    var has = !!doc;
    $('workspace').classList.toggle('is-empty', !has);
    $('welcome').hidden = has;
    $('viewer').hidden = !has;
    ['btn-save', 'btn-png', 'btn-print', 'btn-undo', 'btn-redo'].forEach(function (id) { $(id).disabled = !has; });
    if (has) { $('btn-undo').disabled = !doc.history.undo.length; $('btn-redo').disabled = !doc.history.redo.length; }
    renderTabs();
    if (!has) { drawWelcome(); document.title = 'GTT Web'; return; }
    document.title = doc.p.name + ' | GTT Web';
    syncToolbar(doc);
    drawDoc(doc);
    renderSide(doc);
  }

  function redraw() {
    var doc = activeDoc();
    if (!doc) return;
    syncToolbar(doc);
    drawDoc(doc);
  }

  function selectPick(doc, k, scroll) {
    if (!doc || !doc.sim) return;
    k = Math.max(0, Math.min(doc.sim.nPicks - 1, k));
    doc.selectedPick = k;
    drawDoc(doc);
    renderSide(doc);
    if (scroll) {
      var row = document.querySelector('table.seq tr[data-pick="' + k + '"]');
      if (row) row.scrollIntoView({ block: 'nearest' });
    }
  }

  /* ---------- welcome band ---------- */

  function drawWelcome() {
    var c = $('welcome-canvas');
    if (!c || !GTT.samples || !GTT.samples.length) return;
    var p = GTT.io.parse(GTT.samples[0].text, GTT.samples[0].file);
    var wrap = c.parentElement;
    var width = wrap.clientWidth || window.innerWidth;
    var z = window.innerWidth < 600 ? 3 : 4;
    var P = 5 * z;
    var need = Math.ceil(width / P) + 2;
    var picks = [];
    while (picks.length < need) picks = picks.concat(p.picks);
    p.picks = picks.slice(0, need);
    var sim = GTT.sim.simulate(p);
    var css = getComputedStyle(document.documentElement);
    GTT.render.drawThreaded(c, p, sim, {
      zoom: z, ratios: { width: 3, end: 5, centre: 0 }, mode: 'real', orient: 'h', reverse: false,
      flags: { colours: true, grid: true }, background: css.getPropertyValue('--band-bg').trim()
    });
  }

  /* ---------- saving and printing ---------- */

  function download(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function baseName(doc) {
    var n = doc.p.fileName ? doc.p.fileName.replace(/\.(gtt|xml)$/i, '') : doc.p.name;
    return (n || 'pattern').replace(/[\\/:*?"<>|]+/g, '-');
  }

  function saveGtt() {
    var doc = activeDoc(); if (!doc) return;
    var text = GTT.io.write(doc.p);
    if (!doc.p.fileName) doc.p.fileName = baseName(doc) + '.gtt';
    download(new Blob([GTT.io.encodeBytes(text)], { type: 'application/octet-stream' }), baseName(doc) + '.gtt');
    doc.dirty = false; renderTabs();
    toast(t('app.saved', { file: baseName(doc) + '.gtt' }));
  }

  function savePng() {
    var doc = activeDoc(); if (!doc) return;
    $('band').toBlob(function (b) { if (b) download(b, baseName(doc) + '.png'); }, 'image/png');
  }

  /* Printing, from the Print button or the browser's own menu. The band is
   * redrawn on white and the threading chart and turning sequence are added
   * below it; afterwards the screen view is restored. */
  function beforePrint() {
    var doc = activeDoc(); if (!doc) return;
    var extra = document.getElementById('print-extra');
    if (!extra) {
      extra = document.createElement('div');
      extra.id = 'print-extra';
      extra.className = 'print-only';
      $('viewer').appendChild(extra);
    }
    extra.innerHTML = '<h2>' + esc(doc.p.name) + '</h2>' + threadingPanel(doc) + '<h3>' + t('turning.title') + '</h3>' + turningPanel(doc);
    $('side').hidden = true;
    state.printing = true;
    redraw();
  }

  function afterPrint() {
    if (!state.printing) return;
    state.printing = false;
    $('side').hidden = false;
    if (activeDoc()) redraw();
  }

  function printDoc() {
    if (!activeDoc()) return;
    window.print();
  }

  /* ---------- wiring ---------- */

  function bind() {
    $('file-input').addEventListener('change', function (e) { openFiles(e.target.files); e.target.value = ''; });
    $('btn-sample').addEventListener('click', function () {
      GTT.samples.forEach(function (s) { openText(s.text, s.file); });
      state.active = state.docs.length ? state.docs[state.docs.length - GTT.samples.length].id : null;
      refresh();
    });
    $('btn-save').addEventListener('click', saveGtt);
    $('btn-png').addEventListener('click', savePng);
    $('btn-print').addEventListener('click', printDoc);
    $('btn-undo').addEventListener('click', function () { undo(activeDoc()); });
    $('btn-redo').addEventListener('click', function () { redo(activeDoc()); });
    window.addEventListener('beforeunload', function (e) {
      if (state.docs.some(function (d) { return d.dirty; })) { e.preventDefault(); e.returnValue = ''; }
    });

    document.querySelectorAll('[data-set]').forEach(function (b) {
      b.addEventListener('click', function () {
        var kv = b.dataset.set.split(':');
        state.view[kv[0]] = kv[1] === 'true' ? true : kv[1] === 'false' ? false : kv[1];
        saveView(); redraw();
      });
    });
    document.querySelectorAll('[data-flag]').forEach(function (c) {
      c.addEventListener('change', function () { state.view.flags[c.dataset.flag] = c.checked; saveView(); redraw(); });
    });
    $('turn-style').addEventListener('change', function (e) { state.view.turnDirStyle = e.target.value; state.view.flags.turnDir = true; saveView(); redraw(); });
    $('twill-boxes').addEventListener('change', function (e) { state.view.twillBoxes = e.target.value; state.view.flags.boxes = true; saveView(); refresh(); });
    ['hl-x', 'hl-y'].forEach(function (id) {
      $(id).addEventListener('change', function () {
        state.view.highlight.x = Math.max(0, parseInt($('hl-x').value, 10) || 0);
        state.view.highlight.y = Math.max(0, parseInt($('hl-y').value, 10) || 0);
        state.view.flags.highlights = true; saveView(); redraw();
      });
    });
    ['r-width', 'r-end', 'r-centre'].forEach(function (id) {
      $(id).addEventListener('change', function () {
        var w = parseFloat($('r-width').value), e = parseFloat($('r-end').value), c = parseFloat($('r-centre').value);
        state.view.ratios = { width: Math.max(1, w || 3), end: Math.max(1, e || 5), centre: Math.max(0, c || 0) };
        saveView(); redraw();
      });
    });
    document.querySelectorAll('[name=interchange], [name=twistMode]').forEach(function (r) {
      r.addEventListener('change', function () {
        state.view.weave[r.name] = r.value; saveView();
        state.docs.forEach(rebuild);
        var d = activeDoc(); if (d) { redraw(); renderSide(d); }
      });
    });
    $('r-reset').addEventListener('click', function () { state.view.ratios = { width: 3, end: 5, centre: 0 }; saveView(); redraw(); });

    function zoomBy(step) {
      var i = ZOOMS.indexOf(state.view.zoom);
      if (i < 0) i = ZOOMS.indexOf(BASE_ZOOM);
      state.view.zoom = ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, i + step))];
      saveView(); redraw();
    }
    $('zoom-in').addEventListener('click', function () { zoomBy(1); });
    $('zoom-out').addEventListener('click', function () { zoomBy(-1); });

    // Close the floating menus when clicking elsewhere
    document.addEventListener('click', function (e) {
      document.querySelectorAll('details.menu[open]').forEach(function (d) { if (!d.contains(e.target)) d.open = false; });
    });

    document.querySelectorAll('.side-tabs [role=tab]').forEach(function (b) {
      b.addEventListener('click', function () { state.view.tab = b.dataset.tab; saveView(); var d = activeDoc(); if (d) renderSide(d); });
    });

    $('side-body').addEventListener('click', function (e) {
      var doc = activeDoc(); if (!doc) return;
      var tr = e.target.closest('tr[data-pick]');
      if (tr) {
        var k = parseInt(tr.dataset.pick, 10);
        if (e.ctrlKey || e.metaKey || e.shiftKey) {
          var at = doc.pickSel.indexOf(k);
          if (at >= 0) doc.pickSel.splice(at, 1); else doc.pickSel.push(k);
        } else doc.pickSel = [k];
        selectPick(doc, k, false);
        return;
      }
      if (state.view.tab === 'edit') GTT.editor.handle(e, doc);
      var st = e.target.closest('[data-pick-step]');
      if (st) selectPick(doc, (doc.selectedPick || 0) + parseInt(st.dataset.pickStep, 10), false);
    });
    $('side-body').addEventListener('change', function (e) {
      var doc = activeDoc(); if (!doc) return;
      if (e.target.id === 'pick-input') { selectPick(doc, (parseInt(e.target.value, 10) || 1) - 1, false); return; }
      if (state.view.tab === 'edit') GTT.editor.handle(e, doc);
    });
    $('side-body').addEventListener('contextmenu', function (e) {
      var doc = activeDoc(); if (!doc || state.view.tab !== 'edit') return;
      if (e.target.closest('[data-rclick]')) { e.preventDefault(); GTT.editor.handle(e, doc); }
    });
    $('side-body').addEventListener('pointerdown', function (e) {
      var doc = activeDoc(); if (doc && state.view.tab === 'edit') GTT.editor.sidePointer('down', e, doc);
    });
    $('side-body').addEventListener('pointerover', function (e) {
      var doc = activeDoc(); if (doc && state.view.tab === 'edit') GTT.editor.sidePointer('over', e, doc);
    });
    window.addEventListener('pointerup', function (e) {
      var doc = activeDoc(); if (doc) GTT.editor.sidePointer('up', e, doc);
    });

    function bandHit(e, doc) {
      if (!doc || !doc.layout || !doc.layout.hit) return null;
      var r = $('band').getBoundingClientRect();
      return doc.layout.hit(e.clientX - r.left, e.clientY - r.top);
    }
    var bandDrag = null;
    $('band').addEventListener('pointerdown', function (e) {
      var doc = activeDoc(); if (!doc) return;
      var hit = bandHit(e, doc);
      if (state.view.tab === 'edit' && GTT.editor.wantsPointer(doc)) {
        e.preventDefault();
        bandDrag = { doc: doc };
        $('band').setPointerCapture(e.pointerId);
        GTT.editor.pointer('down', doc, hit, e);
        return;
      }
      if (hit && doc.sim && !(state.view.mode === 'design' && doc.p.kind !== 'threaded')) selectPick(doc, hit.pick, true);
    });
    $('band').addEventListener('pointermove', function (e) {
      if (!bandDrag) return;
      GTT.editor.pointer('move', bandDrag.doc, bandHit(e, bandDrag.doc), e);
    });
    function endDrag(e) {
      if (!bandDrag) return;
      var d = bandDrag; bandDrag = null;
      GTT.editor.pointer('up', d.doc, bandHit(e, d.doc), e);
    }
    $('band').addEventListener('pointerup', endDrag);
    $('band').addEventListener('pointercancel', endDrag);
    $('band').addEventListener('contextmenu', function (e) { if (state.view.tab === 'edit') e.preventDefault(); });

    document.addEventListener('keydown', function (e) {
      if (e.target.matches('input, select, textarea')) return;
      var doc = activeDoc(); if (!doc) return;
      if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z' || e.key === 'y')) {
        e.preventDefault();
        if (e.key === 'y' || e.shiftKey) redo(doc); else undo(doc);
        return;
      }
      if (e.key === '+' || e.key === '=') zoomBy(1);
      else if (e.key === '-' || e.key === '_') zoomBy(-1);
      else if (doc.sim && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && doc.selectedPick !== null) {
        e.preventDefault();
        var up = (e.key === 'ArrowUp') === (state.view.orient === 'v');
        selectPick(doc, doc.selectedPick + (up ? 1 : -1), true);
      }
    });

    // Drag and drop anywhere
    var depth = 0;
    window.addEventListener('dragenter', function (e) { if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') >= 0) { depth++; $('drop-veil').hidden = false; } });
    window.addEventListener('dragleave', function () { depth = Math.max(0, depth - 1); if (!depth) $('drop-veil').hidden = true; });
    window.addEventListener('dragover', function (e) { e.preventDefault(); });
    window.addEventListener('drop', function (e) {
      e.preventDefault(); depth = 0; $('drop-veil').hidden = true;
      if (e.dataTransfer && e.dataTransfer.files.length) openFiles(e.dataTransfer.files);
    });

    var resizeTimer = null;
    window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(function () { if (!activeDoc()) drawWelcome(); }, 150); });
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { refresh(); });
    window.addEventListener('beforeprint', beforePrint);
    window.addEventListener('afterprint', afterPrint);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (activeDoc()) redraw(); });
  }

  /* ---------- display profiles (GTT's "capture display profile") ---------- */

  var PROF_KEY = 'gttweb.profiles.v1';
  function loadProfiles() { try { return JSON.parse(localStorage.getItem(PROF_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function saveProfiles(o) { try { localStorage.setItem(PROF_KEY, JSON.stringify(o)); } catch (e) { toast(t('profiles.cannotSave'), true); } }
  function profileFields(v) {
    return JSON.parse(JSON.stringify({ mode: v.mode, reverse: v.reverse, orient: v.orient, zoom: v.zoom, ratios: v.ratios, flags: v.flags, turnDirStyle: v.turnDirStyle, twillBoxes: v.twillBoxes, highlight: v.highlight }));
  }
  function renderProfiles() {
    var list = $('prof-list'), all = loadProfiles(), names = Object.keys(all).sort();
    list.innerHTML = names.length ? names.map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('') : '<option value="">' + t('profiles.none') + '</option>';
    $('prof-apply').disabled = $('prof-del').disabled = !names.length;
  }
  function bindProfiles() {
    renderProfiles();
    $('prof-save').addEventListener('click', function () {
      var n = $('prof-name').value.trim();
      if (!n) { toast(t('profiles.needsName')); return; }
      var all = loadProfiles(); all[n] = profileFields(state.view); saveProfiles(all);
      $('prof-name').value = ''; renderProfiles(); toast(t('profiles.saved', { name: n }));
    });
    $('prof-apply').addEventListener('click', function () {
      var pr = loadProfiles()[$('prof-list').value]; if (!pr) return;
      Object.keys(pr).forEach(function (k) { state.view[k] = JSON.parse(JSON.stringify(pr[k])); });
      saveView(); redraw();
    });
    $('prof-del').addEventListener('click', function () {
      var all = loadProfiles(); delete all[$('prof-list').value]; saveProfiles(all); renderProfiles();
    });
  }

  /* ---------- editing ---------- */

  function afterEdit(doc, quick) {
    doc.dirty = true;
    rebuild(doc);
    redraw();
    if (!quick) { renderSide(doc); renderTabs(); }
    $('btn-undo').disabled = !doc.history.undo.length;
    $('btn-redo').disabled = !doc.history.redo.length;
  }
  // Record an undo step, change the pattern, and redraw.
  function commit(doc, fn) {
    if (!doc) return;
    doc.history.record(doc.p);
    try { fn(doc.p); }
    catch (e) { doc.p = doc.history.undo.pop(); toast(e.message, true); return; }
    afterEdit(doc);
  }
  // For drags: one undo step, many small changes.
  function beginLive(doc) { doc.history.record(doc.p); }
  function live(doc, fn) { if (fn(doc.p) !== false) afterEdit(doc, true); }
  function endLive(doc) { afterEdit(doc); }
  function undo(doc) {
    if (!doc) return;
    var prev = doc.history.back(doc.p); if (!prev) return;
    doc.p = prev; afterEdit(doc);
  }
  function redo(doc) {
    if (!doc) return;
    var nxt = doc.history.forward(doc.p); if (!nxt) return;
    doc.p = nxt; afterEdit(doc);
  }
  function openPattern(p, tab) {
    addDoc(p);
    var d = activeDoc();
    d.dirty = true;
    if (tab) { state.view.tab = tab; saveView(); }
    refresh();
  }

  /* ---------- language ---------- */

  function setLanguage(code) {
    GTT.i18n.useLanguage(code);
    renderProfiles();
    refresh();
  }
  // The menu lists every language in js/lang/ and stays hidden while there is only one.
  function bindLanguage() {
    var menu = $('language'), codes = Object.keys(GTT.languages);
    codes.forEach(function (code) { menu.add(new Option(GTT.languages[code]['language.name'], code)); });
    menu.hidden = codes.length < 2;
    menu.value = GTT.i18n.preferredLanguage();
    menu.addEventListener('change', function () { GTT.i18n.rememberLanguage(menu.value); setLanguage(menu.value); });
  }

  bind();
  bindProfiles();
  bindLanguage();
  setLanguage($('language').value);

  // Hooks for the editor, automated tests and the browser console.
  GTT.app = {
    view: function () { return state.view; }, saveView: saveView, redraw: redraw, refresh: refresh, active: activeDoc,
    docs: function () { return state.docs; }, commit: commit, beginLive: beginLive, live: live, endLive: endLive,
    undo: undo, redo: redo, openPattern: openPattern, toast: toast, renderSide: function () { var d = activeDoc(); if (d) renderSide(d); },
    selectPick: selectPick, fitZoom: fitZoom
  };
})(window.GTT = window.GTT || {});
