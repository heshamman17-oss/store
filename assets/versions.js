// يحدّث الإصدار والحجم ولينك التحميل من ملف version.json الرسمي بتاع كل تطبيق
// (لو النت قطع أو الملف اتغيّر شكله، الصفحة تفضل زي ما هي بالبيانات المكتوبة فيها)
(function () {
  var body = document.body;
  var src = body.getAttribute('data-ver');
  if (!src || !window.fetch) return;

  function fmtSize(bytes) {
    if (!bytes) return null;
    if (bytes >= 1048576) return (bytes / 1048576).toFixed(1) + ' MB';
    return Math.round(bytes / 1024) + ' KB';
  }

  function setAll(sel, text) {
    document.querySelectorAll(sel).forEach(function (el) { el.textContent = text; });
  }

  var repo = body.getAttribute('data-repo');

  function fmtDate(iso) {
    try {
      return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long' }).format(new Date(iso));
    } catch (e) { return null; }
  }

  // تاريخ آخر تحديث = تاريخ نشر نفس الإصدار على GitHub (مش مكتوب بالإيد)
  function setDate(v) {
    if (!repo || !window.fetch) return;
    fetch('https://api.github.com/repos/' + repo + '/releases?per_page=40', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (list) {
        if (!Array.isArray(list)) return;
        var hit = null;
        for (var i = 0; i < list.length; i++) {
          var r = list[i];
          if (r && !r.prerelease && !r.draft && r.tag_name && r.tag_name.indexOf('v' + v) > -1) { hit = r; break; }
        }
        if (!hit || !hit.published_at) return;
        var txt = fmtDate(hit.published_at);
        if (txt) setAll('[data-v="date"]', txt);
      })
      .catch(function () { /* نسيب التاريخ المكتوب */ });
  }

  fetch(src, { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d || !d.versionName) return;
      var v = d.versionName;
      var size = fmtSize(d.size || d.sizeBytes);

      setAll('[data-v="version"]', v);
      setAll('[data-v="badge"]', 'الإصدار ' + v);
      if (size) setAll('[data-v="size"]', size);
      setDate(v);
    })
    .catch(function () { /* نسيب البيانات المكتوبة */ });
})();
