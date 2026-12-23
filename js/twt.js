/* Reading pattern files exported from Twisted Threads (twistedthreads.org).
 *
 * Twisted Threads saves a pattern as JSON text with a .twt extension. Every
 * pattern type that turns tablets is converted to a threaded-in pattern with
 * one GTT pick per Twisted Threads row, so the band and turning sequence are
 * the ones the designer saw on that site.
 *
 * The double-faced and 3/1 broken twill rules below follow Twisted Threads'
 * own code (weavingUtils.js in github.com/Shelagh-Lewins/twisted-threads-2,
 * MIT licence, by Shelagh Lewins), because they differ a little from GTT's.
 *
 * Conventions match GTT Web's: holes are listed A, B, C, D; a forward turn
 * first shows hole D and a backward turn hole A. Orientation "/" is S
 * threading and "\" is Z.
 */
(function (GTT) {
  'use strict';

  var SEQUENCE = ['F', 'F', 'B', 'B']; // both DOUBLE_FACED_SEQUENCE and BROKEN_TWILL_SEQUENCE

  function looksLikeTwt(text) {
    var s = String(text || '').replace(/^﻿/, '').trim();
    if (s.charAt(0) !== '{') return false;
    return /"source"\s*:\s*"Twisted Threads"/.test(s.slice(0, 400)) || /"Pattern type"\s*:/.test(s);
  }

  function field(o, names) {
    for (var i = 0; i < names.length; i++) if (o[names[i]] !== undefined) return o[names[i]];
    return undefined;
  }

  function mod(n, m) { return ((n % m) + m) % m; }

  // ---------- turning instructions per tablet (Twisted Threads' rules) ----------

  // Each design row covers two picks. Twill charts are staggered: odd tablets
  // take their second pick from the next chart row.
  function doubledDF(chart, t) {
    var out = [];
    chart.forEach(function (row) { var c = String(row[t] || '.'); out.push(c, c); });
    return out;
  }

  function doubledTwill(patternChart, changeChart, t) {
    var pat = [], chg = [], rows = patternChart.length;
    for (var i = 0; i < rows; i++) {
      var last = i === rows - 1;
      pat.push(patternChart[i][t]);
      pat.push(last || t % 2 === 0 ? patternChart[i][t] : patternChart[i + 1][t]);
      var a = changeChart[i] ? changeChart[i][t] : '.';
      if (t % 2 === 1 && a === 'X') a = 'Y';
      var b = changeChart[last || t % 2 === 0 ? i : i + 1];
      b = b ? b[t] : '.';
      if (t % 2 === 0 && b === 'X') b = 'Y';
      chg.push(a, b);
    }
    return { pat: pat, chg: chg };
  }

  // Shared by double-faced and twill: keep turning the same way across a
  // colour change, otherwise move on through F F B B.
  function chartInstructions(colours, changes, rows, start) {
    var out = [], position = start;
    for (var i = 0; i < rows; i++) {
      var cur = colours[i];
      var next = i < rows - 1 ? colours[i + 1] : cur;
      var prev = i > 0 ? colours[i - 1] : '.';
      var change = next !== cur;
      if (prev !== cur) {
        change = true;
        if (i === 0) position = (position + 3) % 4; // starts in the foreground colour
      }
      if (!change) position = (position + 1) % 4;
      if (changes && changes[i] === 'Y') position = (position + 2) % 4; // twill direction change
      out.push({ direction: SEQUENCE[position], numberOfTurns: 1 });
    }
    return out;
  }

  function instructionsByTablet(t, design, type, rows, nTablets) {
    var list = [];
    if (type === 'individual') {
      for (var j = 0; j < rows; j++) list.push((design.weavingInstructions[j] || [])[t] || { direction: 'F', numberOfTurns: 1 });
      return list;
    }
    if (type === 'allTogether') {
      for (var k = 0; k < rows; k++) list.push({ direction: design.weavingInstructions[k] || 'F', numberOfTurns: 1 });
      return list;
    }
    if (type === 'doubleFaced') {
      return chartInstructions(doubledDF(design.doubleFacedPatternChart, t), null, rows, -1);
    }
    if (type === 'brokenTwill') {
      var d = doubledTwill(design.twillPatternChart, design.twillDirectionChangeChart || [], t);
      var start = design.twillDirection === 'Z' ? 3 - (t % 4) : (t + 3) % 4;
      return chartInstructions(d.pat, d.chg, rows, start);
    }
    throw new Error('Unknown Twisted Threads pattern type "' + type + '".');
  }

  // ---------- conversion ----------

  function parse(text, fileName) {
    var src = String(text || '').replace(/^﻿/, '');
    var o;
    try { o = JSON.parse(src); } catch (e) { throw new Error('This Twisted Threads file is not valid JSON (' + e.message + ').'); }

    var type = field(o, ['Pattern type', 'patternType']);
    var name = field(o, ['Name', 'name']) || (fileName || 'Twisted Threads pattern').replace(/(\.twt)?(\.txt)?$/i, '');
    if (type === 'freehand') {
      throw new Error('"' + name + '" is a freehand drawing in Twisted Threads. It has no tablet turning to weave, so GTT Web cannot open it.');
    }
    var holes = field(o, ['Number of holes', 'holes']);
    var nTablets = field(o, ['Number of tablets', 'numberOfTablets']);
    var rows = field(o, ['Number of weaving rows', 'numberOfRows']);
    var palette = (field(o, ['Colour palette', 'palette']) || []).slice();
    var threading = field(o, ['Threading chart', 'threading']);
    var orientations = field(o, ['Tablet orientations', 'orientations']) || [];
    var design = field(o, ['Pattern design', 'patternDesign']) || {};
    if (!type || !holes || !nTablets || !rows || !threading) throw new Error('This does not look like a Twisted Threads pattern: some required parts are missing.');

    var warnings = [];
    if (holes < 3) warnings.push('This pattern uses ' + holes + '-hole tablets. GTT works with 3 to 8 holes, so the band may not look exactly as it does in Twisted Threads.');

    // Palette: GTT files hold 16 colours.
    palette = palette.map(function (c) { return /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : '#000000'; });
    while (palette.length < 16) palette.push(GTT.colour.defaultPalette()[palette.length]);
    if (palette.length > 16) warnings.push('Twisted Threads used more than 16 colours. Only the first 16 are kept.');

    // Empty holes (-1) get a palette slot of their own.
    var emptySlot = null;
    function colourIndex(v) {
      v = Number(v);
      if (v === -1 || isNaN(v)) {
        if (emptySlot === null) {
          var used = {};
          [threading, (left || {}).threading, (right || {}).threading].forEach(function (chart) {
            (chart || []).forEach(function (row) { row.forEach(function (x) { used[x] = true; }); });
          });
          for (var s = 15; s >= 0; s--) if (!used[s]) { emptySlot = s; break; }
          if (emptySlot === null) emptySlot = 15;
          palette[emptySlot] = '#ececec';
          warnings.push('Some holes are empty in Twisted Threads. GTT has no empty holes, so they are shown in palette colour ' + (emptySlot + 1) + ' (light grey).');
        }
        return emptySlot;
      }
      return Math.max(0, Math.min(15, v));
    }

    // Tablets: main ones plus any border tablets on either side.
    var groups = [];
    var left = field(o, ['Left border', 'leftBorder']);
    var right = field(o, ['Right border', 'rightBorder']);
    function borderGroup(b) {
      if (!b || !b.numberOfTablets) return null;
      return { n: b.numberOfTablets, holes: b.holes || holes, threading: b.threading, orientations: b.orientations || [],
        instr: function (t) { var l = []; for (var j = 0; j < rows; j++) l.push(((b.weavingInstructions || [])[j] || [])[t] || { direction: 'F', numberOfTurns: 1 }); return l; } };
    }
    var lb = borderGroup(left), rb = borderGroup(right);
    if (lb) groups.push(lb);
    groups.push({ n: nTablets, holes: holes, threading: threading, orientations: orientations,
      instr: function (t) { return instructionsByTablet(t, design, type, rows, nTablets); } });
    if (rb) groups.push(rb);

    // Broken twill can start partway in: the earlier rows only set the
    // tablets' starting positions.
    var skip = (type === 'brokenTwill' && design.weavingStartRow > 1) ? design.weavingStartRow - 1 : 0;

    var cards = [], perCard = [];
    groups.forEach(function (g) {
      for (var t = 0; t < g.n; t++) {
        var h = [];
        for (var j = 0; j < g.holes; j++) h.push(colourIndex((g.threading[j] || [])[t]));
        var instr = g.instr(t);
        if (skip) {
          // Turn the threading on by the skipped turns, as Twisted Threads
          // does for its threading chart, then drop those rows.
          var total = 0;
          for (var k = 0; k < skip; k++) total += (instr[k].direction === 'B' ? -1 : 1) * (instr[k].numberOfTurns || 0);
          var rotated = [];
          for (var q = 0; q < h.length; q++) rotated.push(h[mod(q - total, h.length)]);
          h = rotated;
          instr = instr.slice(skip);
        }
        cards.push({ number: cards.length + 1, holes: h, threading: g.orientations[t] === '\\' ? 'Z' : 'S' });
        perCard.push(instr);
      }
    });

    var nPicks = rows - skip;
    var picks = [];
    for (var k2 = 0; k2 < nPicks; k2++) {
      var acts = [];
      perCard.forEach(function (instr, ci) {
        var x = instr[k2] || { direction: 'F', numberOfTurns: 1 };
        var turns = x.numberOfTurns === undefined ? 1 : x.numberOfTurns;
        acts.push({ type: 'Turn', target: 'Card', id: String(ci + 1), dir: turns === 0 ? 'I' : (x.direction === 'B' ? 'B' : 'F'), dist: Math.max(1, turns) });
      });
      picks.push(acts);
    }

    var TYPE_LABEL = { individual: 'individual', allTogether: 'all together', doubleFaced: 'double faced', brokenTwill: '3/1 broken twill' };
    var notes = [];
    var desc = field(o, ['Description', 'description']);
    if (desc) notes.push(desc);
    var tn = field(o, ['Threading notes', 'threadingNotes']);
    if (tn) notes.push('Threading notes: ' + tn);
    var wn = field(o, ['Weaving notes', 'weavingNotes']);
    if (wn) notes.push('Weaving notes: ' + wn);
    var tags = field(o, ['Tags', 'tags']);
    var info = 'Imported from Twisted Threads (' + (TYPE_LABEL[type] || type) + ' pattern).';
    var weft = field(o, ['Weft colour', 'weftColor']);
    if (typeof weft === 'number' && palette[weft]) info += ' Weft colour: palette colour ' + (weft + 1) + ' (' + palette[weft] + ').';
    if (tags && tags.length) info += ' Tags: ' + tags.join(', ') + '.';
    if (lb || rb) info += ' Border tablets: ' + (lb ? lb.n + ' on the left' : '') + (lb && rb ? ', ' : '') + (rb ? rb.n + ' on the right' : '') + '.';
    if (skip) info += ' Weaving starts at Twisted Threads row ' + design.weavingStartRow + '; the threading shown is the tablets’ position at that row.';
    notes.push(info);

    return {
      kind: 'threaded', kindLabel: GTT.io.KIND_LABEL.threaded,
      fileName: (fileName || name).replace(/(\.twt)?(\.txt)?$/i, '') + '.gtt',
      version: '1.17', name: name, notes: notes.join('\n\n'),
      palette: palette.slice(0, 16), paletteName: '', paletteInFile: true,
      cards: cards, packs: [], picks: picks, selvedges: { left: [], right: [] },
      warnings: warnings, importedFrom: 'twt'
    };
  }

  GTT.twt = { parse: parse, looksLikeTwt: looksLikeTwt, _instructionsByTablet: instructionsByTablet };
})(typeof window !== 'undefined' ? (window.GTT = window.GTT || {}) : (module.exports = global.GTT = global.GTT || {}));
