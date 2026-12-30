// hesham tech — بحث وتصنيفات
(function () {
  var q = document.getElementById('q');
  var grid = document.getElementById('grid');
  var empty = document.getElementById('empty');
  var count = document.getElementById('count');
  if (!q) return;

  // صفحة من غير شبكة تطبيقات (زي التواصل): البحث بيودّي للرئيسية
  if (!grid) {
    q.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && q.value.trim()) {
        var base = document.body.getAttribute('data-base') || './';
        location.href = base + 'index.html#' + encodeURIComponent(q.value.trim());
      }
    });
    return;
  }

  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.app-card'));
  var sections = ['sec-our', 'sec-new', 'sec-quran'].map(function (id) { return document.getElementById(id); });
  var cat = 'all';

  function norm(s) {
    return (s || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function apply() {
    var term = norm(q.value);
    var shown = 0;
    cards.forEach(function (c) {
      var okCat = cat === 'all' || c.getAttribute('data-cat') === cat;
      var okTerm = !term || norm(c.getAttribute('data-name')).indexOf(term) !== -1;
      var ok = okCat && okTerm;
      c.style.display = ok ? '' : 'none';
      if (ok) shown++;
    });
    if (empty) empty.style.display = shown ? 'none' : 'block';
    if (count) count.textContent = shown + ' تطبيقات';
    var searching = term.length > 0 || cat !== 'all';
    sections.forEach(function (s) { if (s) s.style.display = searching ? 'none' : ''; });
  }

  chips.forEach(function (ch) {
    ch.addEventListener('click', function () {
      cat = ch.getAttribute('data-cat');
      chips.forEach(function (o) { o.setAttribute('aria-pressed', o === ch ? 'true' : 'false'); });
      apply();
    });
  });

  function fromHash() {
    var h = decodeURIComponent((location.hash || '').replace(/^#/, ''));
    if (h) { q.value = h; apply(); }
  }
  q.addEventListener('input', apply);
  q.addEventListener('search', apply);
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
