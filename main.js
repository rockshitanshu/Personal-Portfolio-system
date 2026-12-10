/* ==========================================================
   Portfolio interactions. No dependencies.
   ========================================================== */
(function () {
  'use strict';

  /* ---------- Theme toggle ---------- */
  var root = document.documentElement;
  var themeBtn = document.getElementById('themeToggle');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }

  applyTheme(root.getAttribute('data-theme') || 'light');

  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) { /* storage may be blocked */ }
  });

  /* ---------- Mobile navigation ---------- */
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');

  function setMenu(open) {
    navLinks.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  navToggle.addEventListener('click', function () {
    setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
  });

  navLinks.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') setMenu(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      navToggle.focus();
    }
  });

  /* ---------- Scroll-spy: highlight the current section in the nav ---------- */
  var links = Array.prototype.slice.call(navLinks.querySelectorAll('a'));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + entry.target.id;
          a.classList.toggle('active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ==========================================================
     Trie autocomplete demo
     A small, real prefix tree with top-K ranking by frequency.
     ========================================================== */
  function TrieNode() {
    this.children = Object.create(null);
    this.freq = 0;      // > 0 marks the end of a word
  }

  function Trie() { this.root = new TrieNode(); this.size = 0; }

  Trie.prototype.insert = function (word, freq) {
    var node = this.root;
    for (var i = 0; i < word.length; i++) {
      var ch = word[i];
      if (!node.children[ch]) node.children[ch] = new TrieNode();
      node = node.children[ch];
    }
    if (node.freq === 0) this.size++;
    node.freq = freq;
  };

  // Walk down the prefix: O(L) where L = prefix length.
  Trie.prototype.find = function (prefix) {
    var node = this.root;
    for (var i = 0; i < prefix.length; i++) {
      node = node.children[prefix[i]];
      if (!node) return null;
    }
    return node;
  };

  // Collect every word under a node (depth-first).
  function collect(node, path, out) {
    if (node.freq > 0) out.push({ word: path, freq: node.freq });
    for (var ch in node.children) collect(node.children[ch], path + ch, out);
  }

  Trie.prototype.suggest = function (prefix, k) {
    var start = this.find(prefix);
    if (!start) return { items: [], steps: 0 };
    var found = [];
    collect(start, prefix, found);
    found.sort(function (a, b) { return b.freq - a.freq || a.word.localeCompare(b.word); });
    return { items: found.slice(0, k), total: found.length };
  };

  var WORDS = [
    ['react', 98], ['reactive', 41], ['reactor', 12], ['read', 77], ['readme', 64],
    ['readable', 38], ['real', 70], ['realtime', 52], ['reduce', 60], ['redux', 55],
    ['router', 58], ['recursion', 47], ['regex', 36], ['render', 66],
    ['node', 95], ['nodejs', 90], ['nginx', 30], ['null', 44], ['npm', 72], ['nosql', 49],
    ['aws', 93], ['awesome', 20], ['awk', 8], ['api', 91], ['array', 85], ['async', 68],
    ['algorithm', 80], ['axios', 34], ['authentication', 46],
    ['trie', 62], ['tree', 74], ['tailwind', 57], ['typescript', 69], ['token', 40],
    ['heap', 59], ['hash', 71], ['hashmap', 65], ['http', 63], ['html', 89], ['hooks', 53],
    ['express', 84], ['ec2', 45], ['express-session', 14],
    ['git', 92], ['github', 88], ['graph', 61], ['gradle', 15],
    ['java', 87], ['javascript', 96], ['json', 78], ['jwt', 43],
    ['python', 94], ['pandas', 51], ['promise', 56], ['prefix', 50],
    ['sql', 82], ['mysql', 73], ['s3', 67], ['stack', 75], ['queue', 54]
  ];

  var trie = new Trie();
  WORDS.forEach(function (pair) { trie.insert(pair[0], pair[1]); });

  var input = document.getElementById('trieInput');
  var list = document.getElementById('trieResults');
  var meta = document.getElementById('trieMeta');

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderSuggestions() {
    var raw = input.value.trim().toLowerCase();
    list.innerHTML = '';

    if (!raw) {
      meta.textContent = trie.size + ' words loaded in the Trie.';
      return;
    }

    var t0 = performance.now();
    var result = trie.suggest(raw, 6);
    var elapsed = performance.now() - t0;
    var ms = elapsed < 0.1 ? '< 0.1' : elapsed.toFixed(1);

    if (!result.items.length) {
      list.innerHTML = '<li class="empty">No words start with "' + escapeHtml(raw) + '". Try a shorter prefix.</li>';
      meta.textContent = 'Prefix not found in ' + ms + ' ms.';
      return;
    }

    list.innerHTML = result.items.map(function (item) {
      var head = escapeHtml(item.word.slice(0, raw.length));
      var tail = escapeHtml(item.word.slice(raw.length));
      return '<li><span><mark>' + head + '</mark>' + tail + '</span><span class="freq">' + item.freq + '</span></li>';
    }).join('');

    meta.textContent = 'Showing top ' + result.items.length + ' of ' + result.total +
      ' match' + (result.total === 1 ? '' : 'es') + ' in ' + ms + ' ms.';
  }

  if (input) {
    input.addEventListener('input', renderSuggestions);
    renderSuggestions();
  }

  /* ==========================================================
     Contact form: validates, then opens the visitor's email app.
     (No backend, so nothing is sent until they press send there.)
     ========================================================== */
  var form = document.getElementById('contactForm');
  var TO = 'padhi02shitanshu@gmail.com';

  function setError(inputId, errId, message) {
    var field = document.getElementById(inputId);
    var err = document.getElementById(errId);
    err.textContent = message;
    if (message) {
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', errId);
    } else {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
    }
    return !message;
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var message = form.elements.message.value.trim();

      var okName = setError('cName', 'cNameErr', name ? '' : 'Enter your name.');
      var okEmail = setError('cEmail', 'cEmailErr',
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Enter a valid email address, like name@example.com.');
      var okMsg = setError('cMsg', 'cMsgErr',
        message.length >= 10 ? '' : 'Write a message of at least 10 characters.');

      if (!(okName && okEmail && okMsg)) {
        var firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        return;
      }

      var subject = 'Portfolio message from ' + name;
      var body = message + '\n\nFrom: ' + name + ' <' + email + '>';
      window.location.href = 'mailto:' + TO +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
    });
  }
})();
