// Shared behaviour for the blog pages: theme toggle, language reordering,
// usage bars, ranking chart, code windows and the comparison table.
// Data comes from data/languages.js and data/usage-data.js.
(function () {
  'use strict';

  var LANGS = window.LANGUAGES || [];
  var DATA = window.USAGE_DATA || { usageSources: {}, rankingSources: {}, langs: {} };
  var USAGE_ORDER = ['tiobe', 'so', 'pypl', 'innovation'];
  var RANK_ORDER = ['tiobe', 'langpop', 'pypl', 'innovation'];
  var RANK_MAX = 50; // shared rank scale for the ranking chart: #1 (top) to #50 (bottom)
  var SVG_NS = 'http://www.w3.org/2000/svg';

  // ---------- small DOM helpers ----------
  var el = function (tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined) n.textContent = txt;
    return n;
  };
  var link = function (txt, href) {
    var a = el('a', null, txt);
    a.href = href;
    return a;
  };
  var text = function (s) { return document.createTextNode(s); };
  var svgEl = function (tag, attrs) {
    var n = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  };

  // Missing keys read as null. Values are numbers, strings (shown as text) or null.
  var lookup = function (map, key) {
    return (map && map[key] !== undefined) ? map[key] : null;
  };
  var valueOf = function (entry) {
    if (entry === null || entry === undefined) return null;
    if (typeof entry === 'object') return entry.value;
    return entry;
  };
  var langData = function (name) {
    return DATA.langs[name] || { usage: {}, ranks: {}, langpopScore: null };
  };

  // Code stats computed from the code text.
  var codeStats = function (code) {
    return {
      lines: code.split('\n').length,
      chars: Array.from(code).length,
      // Symbols: anything that is not a letter, digit or whitespace.
      symbols: (code.match(/[^\p{L}\p{N}\s]/gu) || []).length,
      bytes: typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(code).length : code.length
    };
  };

  // ---------- theme ----------
  var initTheme = function () {
    var root = document.documentElement;
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;

    var systemDark = function () {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    };
    var current = function () {
      var set = root.getAttribute('data-theme');
      if (set) return set;
      return systemDark() ? 'dark' : 'light';
    };
    var apply = function (theme) {
      root.setAttribute('data-theme', theme);
      btn.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
      try { localStorage.setItem('theme', theme); } catch (e) { /* storage blocked */ }
    };

    var saved = null;
    try { saved = localStorage.getItem('theme'); } catch (e) { /* storage blocked */ }
    if (saved === 'light' || saved === 'dark') {
      apply(saved);
    } else {
      btn.textContent = current() === 'dark' ? 'Light mode' : 'Dark mode';
    }
    btn.addEventListener('click', function () {
      apply(current() === 'dark' ? 'light' : 'dark');
    });
  };

  // ---------- language blocks and up/down reordering ----------
  // Each language is one .lang block: a head (heading plus arrows), then its content.
  var makeBlock = function (lang) {
    var block = el('div', 'lang');
    var head = el('div', 'lang-head');
    var h2 = el('h2');
    h2.appendChild(link(lang.name, lang.install));
    head.appendChild(h2);
    block.appendChild(head);
    return { block: block, head: head, h2: h2 };
  };

  var addArrows = function (head) {
    var make = function (cls, label, arrow, dir) {
      var b = el('button', 'move ' + cls, arrow);
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.title = label;
      b.addEventListener('click', function () {
        moveBlock(b.closest('.lang'), dir);
      });
      return b;
    };
    head.appendChild(make('up', 'Move up', '▲', -1));
    head.appendChild(make('down', 'Move down', '▼', 1));
  };

  var refreshArrows = function (container) {
    var blocks = container.querySelectorAll(':scope > .lang');
    blocks.forEach(function (block, i) {
      var up = block.querySelector('.move.up');
      var down = block.querySelector('.move.down');
      if (up) up.disabled = (i === 0);
      if (down) down.disabled = (i === blocks.length - 1);
    });
  };

  var moveBlock = function (block, dir) {
    var parent = block.parentNode;
    if (dir < 0) {
      var prev = block.previousElementSibling;
      if (prev && prev.classList.contains('lang')) parent.insertBefore(block, prev);
    } else {
      var next = block.nextElementSibling;
      if (next && next.classList.contains('lang')) parent.insertBefore(next, block);
    }
    refreshArrows(parent);
  };

  // ---------- usage (percent bars) ----------
  var makeRow = function (src, middle, valueText, extra) {
    var row = el('div', 'bar-row');
    var label = el('span', 'bar-label');
    label.appendChild(link(src.label, src.url));
    label.appendChild(text(' ' + src.measure));
    row.appendChild(label);
    row.appendChild(middle || el('span', 'bar-gap'));
    var value = el('span', 'bar-value');
    value.textContent = valueText;
    if (extra) value.appendChild(extra);
    if (!middle && !extra) value.classList.add('bar-none');
    row.appendChild(value);
    return row;
  };

  var usageRow = function (key, lang) {
    var src = DATA.usageSources[key];
    var v = lookup(langData(lang.name).usage, key);
    if (typeof v === 'string') return makeRow(src, null, v);
    if (v === null) return makeRow(src, null, 'not listed');

    var track = el('div', 'bar-track');
    var fill = el('div', 'bar-fill');
    // Shared 0 to 100 scale: bar length equals the percentage.
    fill.style.width = Math.max(2, Math.min(100, v)).toFixed(1) + '%';
    track.appendChild(fill);
    return makeRow(src, track, v + '%');
  };

  // ---------- ranking (vertical line chart, #1 at the top) ----------
  var rankChart = function (lang) {
    var ld = langData(lang.name);
    var ranks = ld.ranks || {};
    var W = 360, H = 230, top = 22, bottom = 170, left = 56, right = W - 60;
    var yFor = function (r) { return top + ((r - 1) / (RANK_MAX - 1)) * (bottom - top); };
    var xs = RANK_ORDER.map(function (_, i) {
      return left + (i * (right - left)) / (RANK_ORDER.length - 1);
    });

    var svg = svgEl('svg', {
      viewBox: '0 0 ' + W + ' ' + H,
      role: 'img',
      'aria-label': 'Ranking of ' + lang.name + ' across four sources'
    });

    // Scale: guide lines and labels on the left.
    [1, 10, 20, 30, 40, 50].forEach(function (t) {
      var y = yFor(t);
      svg.appendChild(svgEl('line', {
        x1: left, x2: W - 20, y1: y, y2: y,
        style: 'stroke: var(--muted); stroke-opacity: 0.25'
      }));
      var lab = svgEl('text', {
        x: left - 8, y: y + 4, 'text-anchor': 'end',
        style: 'fill: var(--muted); font-size: 11px'
      });
      lab.textContent = '#' + t;
      svg.appendChild(lab);
    });

    // Line through the positions that exist.
    var pts = [];
    RANK_ORDER.forEach(function (key, i) {
      if (typeof ranks[key] === 'number') pts.push(xs[i] + ',' + yFor(ranks[key]));
    });
    if (pts.length > 1) {
      svg.appendChild(svgEl('polyline', {
        points: pts.join(' '),
        style: 'fill: none; stroke: var(--accent); stroke-width: 2'
      }));
    }

    RANK_ORDER.forEach(function (key, i) {
      var src = DATA.rankingSources[key];
      var x = xs[i];
      var r = ranks[key] === undefined ? null : ranks[key];

      if (typeof r === 'number') {
        svg.appendChild(svgEl('circle', {
          cx: x, cy: yFor(r), r: 5,
          style: 'fill: var(--accent); stroke: var(--bg); stroke-width: 2'
        }));
        var shown = '#' + r;
        if (key === 'langpop' && ld.langpopScore !== null && ld.langpopScore !== undefined) {
          shown += ' · ' + ld.langpopScore;
        }
        var t = svgEl('text', {
          x: x, y: yFor(r) - 10, 'text-anchor': 'middle',
          style: 'fill: var(--text); font-size: 12px; font-family: ui-monospace, monospace'
        });
        t.textContent = shown;
        svg.appendChild(t);
      }

      // Source name under its column, linked to the source.
      var a = svgEl('a', { href: src.url, target: '_blank', rel: 'noopener' });
      var lbl = svgEl('text', {
        x: x, y: H - 30, 'text-anchor': 'middle',
        style: 'fill: var(--accent); font-size: 11px'
      });
      lbl.textContent = src.label;
      a.appendChild(lbl);
      svg.appendChild(a);

      if (typeof r !== 'number') {
        var none = svgEl('text', {
          x: x, y: H - 12, 'text-anchor': 'middle',
          style: 'fill: var(--muted); font-size: 10px; font-style: italic'
        });
        none.textContent = typeof r === 'string' ? r : 'not listed';
        svg.appendChild(none);
      }
    });

    var wrap = el('div', 'rank-chart');
    wrap.appendChild(svg);
    return wrap;
  };

  // ---------- sources note ----------
  var sourceList = function (note, map, keys) {
    keys.forEach(function (key, i) {
      var src = map[key];
      if (i > 0) note.appendChild(text(i === keys.length - 1 ? ' and ' : ', '));
      note.appendChild(link(src.label, src.url));
      note.appendChild(text(' (' + src.measure + ', ' + src.asOf + (src.note ? '; ' + src.note : '') + ')'));
    });
  };

  var writeSourcesNote = function (note) {
    if (!note) return;
    note.appendChild(text('Usage sources: '));
    sourceList(note, DATA.usageSources, USAGE_ORDER);
    note.appendChild(text('. Ranking sources: '));
    sourceList(note, DATA.rankingSources, RANK_ORDER);
    note.appendChild(text('. Usage bars are percentages on a 0 to 100 scale. ' +
      'Ranking charts use one scale from #1 (top) to #50 (bottom) for every source. ' +
      'Innovation Graph counts developers who pushed code in each language (Bash is "Shell" there). ' +
      'PYPL publishes C and C++ together. TIOBE does not rate or rank Bash.'));
  };

  // ---------- page: usage and ranking ----------
  var renderUsageRanking = function (container) {
    LANGS.forEach(function (lang) {
      var parts = makeBlock(lang);
      parts.head.insertBefore(el('span', 'year', lang.released + ' – Current'), parts.head.querySelector('.move') || null);
      addArrows(parts.head);

      var usage = el('details', 'usage');
      usage.appendChild(el('summary', null, 'Usage'));
      USAGE_ORDER.forEach(function (key) { usage.appendChild(usageRow(key, lang)); });
      parts.block.appendChild(usage);

      var ranking = el('details', 'ranking');
      ranking.appendChild(el('summary', null, 'Ranking'));
      ranking.appendChild(rankChart(lang));
      parts.block.appendChild(ranking);

      container.appendChild(parts.block);
    });
    refreshArrows(container);
  };

  // ---------- page: code and details ----------
  var renderCodeDetails = function (container) {
    LANGS.forEach(function (lang) {
      var parts = makeBlock(lang);
      addArrows(parts.head);
      parts.block.appendChild(codeWindow(lang));
      parts.block.appendChild(detailsSection(lang));
      container.appendChild(parts.block);
    });
    refreshArrows(container);
  };

  var codeWindow = function (lang) {
    var section = el('section', 'window');
    section.setAttribute('aria-label', lang.name);

    var bar = el('div', 'window-bar');
    ['dot r', 'dot y', 'dot g'].forEach(function (c) { bar.appendChild(el('span', c)); });
    bar.appendChild(el('span', 'title', lang.file));
    var copy = el('button', 'copy', 'Copy');
    copy.type = 'button';
    copy.addEventListener('click', function () {
      var done = function () {
        copy.textContent = 'Copied';
        setTimeout(function () { copy.textContent = 'Copy'; }, 1500);
      };
      try {
        navigator.clipboard.writeText(lang.code).then(done, function () {});
      } catch (e) {
        // Clipboard not available; leave the button unchanged.
      }
    });
    bar.appendChild(copy);
    section.appendChild(bar);

    var pre = el('pre');
    pre.appendChild(el('code', null, lang.code));
    section.appendChild(pre);

    var out = el('div', 'output');
    var outPre = el('pre');
    outPre.appendChild(el('span', 'label', lang.output.label));
    outPre.appendChild(text(lang.output.text));
    out.appendChild(outPre);
    section.appendChild(out);
    return section;
  };

  var detailsSection = function (lang) {
    var details = el('details', 'details');
    details.appendChild(el('summary', null, 'Details'));

    var s = codeStats(lang.code);
    var stats = el('div', 'stat-chips');
    var chip = function (label, value) {
      var c = el('span', 'chip');
      c.appendChild(el('b', null, label));
      c.appendChild(text(' ' + value));
      stats.appendChild(c);
    };
    chip('Lines', String(s.lines));
    chip('Characters', String(s.chars));
    chip('Symbols', String(s.symbols));
    chip('Bytes', String(s.bytes));
    details.appendChild(stats);

    var dl = el('dl', 'info');
    var addRow = function (label, value) {
      dl.appendChild(el('dt', null, label));
      dl.appendChild(el('dd', null, String(value)));
    };
    addRow('Typing', lang.typing);
    addRow('Runs as', lang.runsAs);
    addRow('Needs', lang.needs);
    addRow('First released', lang.released);
    details.appendChild(dl);
    return details;
  };

  // ---------- page: compare ----------
  // Each property reads one value per language. Values are numbers, strings
  // (shown as text) or null (missing).
  var PROPS = [
    { key: 'typing', group: 'Facts', label: 'Typing', get: function (l) { return l.typing; } },
    { key: 'runsAs', group: 'Facts', label: 'Runs as', get: function (l) { return l.runsAs; } },
    { key: 'needs', group: 'Facts', label: 'Needs', get: function (l) { return l.needs; } },
    { key: 'released', group: 'Facts', label: 'First released', get: function (l) { return l.released; } },
    { key: 'lines', group: 'Code', label: 'Lines', get: function (l) { return codeStats(l.code).lines; } },
    { key: 'chars', group: 'Code', label: 'Characters', get: function (l) { return codeStats(l.code).chars; } },
    { key: 'bytes', group: 'Code', label: 'Bytes', get: function (l) { return codeStats(l.code).bytes; } },
    { key: 'u_tiobe', group: 'Usage', label: 'TIOBE rating', unit: '%', get: function (l) { return valueOf(lookup(langData(l.name).usage, 'tiobe')); } },
    { key: 'u_so', group: 'Usage', label: 'Stack Overflow', unit: '%', get: function (l) { return valueOf(lookup(langData(l.name).usage, 'so')); } },
    { key: 'u_pypl', group: 'Usage', label: 'PYPL share', unit: '%', get: function (l) { return valueOf(lookup(langData(l.name).usage, 'pypl')); } },
    { key: 'u_inno', group: 'Usage', label: 'Innovation Graph share', unit: '%', get: function (l) { return valueOf(lookup(langData(l.name).usage, 'innovation')); } },
    { key: 'r_tiobe', group: 'Ranking', label: 'TIOBE rank', rank: true, get: function (l) { return valueOf(lookup(langData(l.name).ranks, 'tiobe')); } },
    { key: 'r_langpop', group: 'Ranking', label: 'LangPop rank', rank: true, get: function (l) { return valueOf(lookup(langData(l.name).ranks, 'langpop')); } },
    { key: 'r_pypl', group: 'Ranking', label: 'PYPL rank', rank: true, get: function (l) { return valueOf(lookup(langData(l.name).ranks, 'pypl')); } },
    { key: 'r_inno', group: 'Ranking', label: 'Innovation Graph rank', rank: true, get: function (l) { return valueOf(lookup(langData(l.name).ranks, 'innovation')); } },
    { key: 'langpop_score', group: 'Ranking', label: 'LangPop score', get: function (l) { return langData(l.name).langpopScore; } }
  ];
  var DEFAULT_PROPS = ['typing', 'released', 'u_tiobe', 'r_tiobe'];

  var formatCell = function (prop, v) {
    if (v === null || v === undefined) return '—';
    if (typeof v === 'string') return v;
    if (prop.rank) return '#' + v;
    if (prop.unit) return v + prop.unit;
    return String(v);
  };

  var renderCompare = function (container) {
    var selected = {};
    DEFAULT_PROPS.forEach(function (k) { selected[k] = true; });
    var sort = { key: 'released', dir: 1 };

    // Property checkboxes, grouped.
    var controls = el('div', 'compare-controls');
    var groups = {};
    PROPS.forEach(function (p) {
      if (!groups[p.group]) {
        var box = el('div', 'prop-group');
        box.appendChild(el('h3', null, p.group));
        groups[p.group] = box;
        controls.appendChild(box);
      }
      var label = el('label', 'prop');
      var cb = el('input');
      cb.type = 'checkbox';
      cb.checked = !!selected[p.key];
      cb.addEventListener('change', function () {
        selected[p.key] = cb.checked;
        draw();
      });
      label.appendChild(cb);
      label.appendChild(text(' ' + p.label));
      groups[p.group].appendChild(label);
    });
    container.appendChild(controls);

    var wrap = el('div', 'table-wrap');
    container.appendChild(wrap);

    var compareValues = function (a, b) {
      var an = typeof a === 'number', bn = typeof b === 'number';
      if (an && bn) return a - b;
      if (an) return -1;
      if (bn) return 1;
      return String(a || '').localeCompare(String(b || ''));
    };

    var draw = function () {
      var props = PROPS.filter(function (p) { return selected[p.key]; });
      var sortProp = PROPS.filter(function (p) { return p.key === sort.key; })[0];

      var rows = LANGS.map(function (lang) { return { lang: lang, values: {} }; });
      rows.forEach(function (r) {
        props.forEach(function (p) { r.values[p.key] = p.get(r.lang); });
      });
      rows.sort(function (x, y) {
        var c;
        if (sort.key === 'name') c = x.lang.name.localeCompare(y.lang.name);
        else c = compareValues(x.values[sortProp.key] !== undefined ? x.values[sortProp.key] : sortProp.get(x.lang),
                               y.values[sortProp.key] !== undefined ? y.values[sortProp.key] : sortProp.get(y.lang));
        return c * sort.dir;
      });

      wrap.innerHTML = '';
      var table = el('table', 'compare');
      var thead = el('thead');
      var hr = el('tr');
      var columns = [{ key: 'name', label: 'Language' }].concat(props.map(function (p) {
        return { key: p.key, label: p.label };
      }));
      columns.forEach(function (c) {
        var th = el('th');
        var btn = el('button', 'sort', c.label + (sort.key === c.key ? (sort.dir > 0 ? ' ▲' : ' ▼') : ''));
        btn.type = 'button';
        btn.addEventListener('click', function () {
          if (sort.key === c.key) sort.dir = -sort.dir;
          else { sort.key = c.key; sort.dir = 1; }
          draw();
        });
        th.appendChild(btn);
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      table.appendChild(thead);

      var tbody = el('tbody');
      rows.forEach(function (r) {
        var tr = el('tr');
        var nameCell = el('th', 'row-name');
        nameCell.appendChild(link(r.lang.name, r.lang.install));
        tr.appendChild(nameCell);
        props.forEach(function (p) {
          tr.appendChild(el('td', null, formatCell(p, r.values[p.key])));
        });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      wrap.appendChild(table);
    };

    draw();
  };

  // ---------- entry point ----------
  // Each page calls Site.init('usage-ranking' | 'code-details' | 'compare', noteElement).
  window.Site = {
    init: function (page, note) {
      initTheme();
      var container = document.getElementById('content-body');
      if (container) {
        if (page === 'usage-ranking') renderUsageRanking(container);
        if (page === 'code-details') renderCodeDetails(container);
        if (page === 'compare') renderCompare(container);
      }
      if (note) writeSourcesNote(note);
    }
  };
})();
