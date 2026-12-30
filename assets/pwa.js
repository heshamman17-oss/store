// تسجيل service worker + زرار «ثبّت المتجر» في الهيدر
(function () {
  // 1) service worker
  if ('serviceWorker' in navigator) {
    var base = document.body.getAttribute('data-base') || './';
    navigator.serviceWorker.register(base + 'sw.js', { scope: base }).catch(function () {});
  }

  var btn = document.getElementById('installBtn');
  if (!btn) return;

  var standalone = window.matchMedia('(display-mode: standalone)').matches ||
                   window.navigator.standalone === true;
  if (standalone) { btn.hidden = true; return; }

  var deferred = null;
  btn.hidden = false; // الزرار ظاهر دايماً؛ لو المتصفح مش بيدعم prompt بنشرح الخطوات

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
  });

  window.addEventListener('appinstalled', function () {
    btn.hidden = true;
    deferred = null;
    closeSheet();
  });

  // ---- ورقة تعليمات التثبيت ----
  var sheet = null;
  function ua() { return navigator.userAgent || ''; }
  function steps() {
    var u = ua();
    if (/iPhone|iPad|iPod/i.test(u)) {
      return ['اضغط زر المشاركة في سفاري (المربع اللي فيه سهم لفوق).',
              'اختار «إضافة إلى الشاشة الرئيسية» ثم «إضافة».'];
    }
    if (/Android/i.test(u)) {
      return ['اضغط قائمة المتصفح (⋮) فوق على اليمين.',
              'اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».'];
    }
    return ['اضغط أيقونة التثبيت في شريط العنوان فوق.',
            'أو من قائمة المتصفح اختار «تثبيت hesham tech».'];
  }
  function closeSheet() {
    if (sheet && sheet.parentNode) sheet.parentNode.removeChild(sheet);
    sheet = null;
    document.removeEventListener('keydown', onKey);
  }
  function onKey(e) { if (e.key === 'Escape') closeSheet(); }
  function openSheet() {
    if (sheet) return;
    var brandImg = document.querySelector('.brand-mark img');
    var iconSrc = brandImg ? brandImg.getAttribute('src') : 'assets/icons/icon-192.png';
    var s = document.createElement('div');
    s.className = 'inst-sheet';
    s.setAttribute('role', 'dialog');
    s.setAttribute('aria-label', 'طريقة تثبيت المتجر');
    var list = steps().map(function (t, i) {
      return '<li><span>' + (i + 1) + '</span>' + t + '</li>';
    }).join('');
    s.innerHTML =
      '<div class="inst-card">' +
        '<div class="inst-head">' +
          '<img src="' + iconSrc + '" alt="" width="40" height="40">' +
          '<div><b>ثبّت hesham tech</b><span>يفتح من شاشتك زي أي تطبيق</span></div>' +
          '<button class="inst-x" type="button" aria-label="إغلاق">&times;</button>' +
        '</div>' +
        '<ol class="inst-steps">' + list + '</ol>' +
      '</div>';
    s.addEventListener('click', function (e) {
      if (e.target === s || e.target.closest('.inst-x')) closeSheet();
    });
    document.body.appendChild(s);
    sheet = s;
    document.addEventListener('keydown', onKey);
  }

  btn.addEventListener('click', function () {
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.then(function (choice) {
        if (choice && choice.outcome === 'accepted') btn.hidden = true;
        deferred = null;
      }).catch(function () { deferred = null; });
      return;
    }
    openSheet();
  });
})();
