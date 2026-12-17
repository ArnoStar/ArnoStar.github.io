// Апгрейд себя: меню, формы, «Поделиться», цели Метрики, A/B-тест страницы курсов
(function () {
  var cfg = window.SITE_CFG || {};
  function goal(name, params) {
    if (window.ym && cfg.metrika) window.ym(cfg.metrika, 'reachGoal', name, params || {});
    if (window.gtag) window.gtag('event', name, params || {});
  }

  // мобильное меню
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // A/B-тест (ЛР9): посетитель случайно и навсегда попадает в группу A или B.
  // Группа передается в Метрику параметром визита, по ней сравниваются конверсии.
  var test = document.documentElement.dataset.abTest;
  if (test) {
    var key = 'ab_' + test;
    var v = localStorage.getItem(key);
    if (v !== 'A' && v !== 'B') {
      v = Math.random() < 0.5 ? 'A' : 'B';
      localStorage.setItem(key, v);
    }
    var forced = new URLSearchParams(location.search).get('ab');
    if (forced === 'A' || forced === 'B') v = forced;
    document.documentElement.dataset.abVariant = v;
    document.querySelectorAll('[data-ab-' + v.toLowerCase() + ']').forEach(function (el) {
      el.textContent = el.getAttribute('data-ab-' + v.toLowerCase());
    });
    var p = {}; p[key] = v;
    if (window.ym && cfg.metrika) window.ym(cfg.metrika, 'params', p);
    if (window.gtag) window.gtag('set', 'user_properties', p);
  }

  // формы без сервера: проверка, «спасибо», цель в Метрике
  document.querySelectorAll('form.js-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var ok = form.querySelector('.form-ok');
      if (ok) ok.hidden = false;
      form.querySelectorAll('input, select, textarea, button').forEach(function (el) { el.disabled = true; });
      var params = {};
      if (document.documentElement.dataset.abVariant) params.variant = document.documentElement.dataset.abVariant;
      goal(form.getAttribute('data-goal') || 'form', params);
    });
  });

  // кнопки с целями
  document.querySelectorAll('[data-goal]:not(form)').forEach(function (el) {
    el.addEventListener('click', function () { goal(el.getAttribute('data-goal')); });
  });

  // поделиться: цель + копирование ссылки
  document.querySelectorAll('.share a').forEach(function (a) {
    a.addEventListener('click', function () { goal('share', { net: a.getAttribute('data-net') }); });
  });
  document.querySelectorAll('.share-copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var url = b.getAttribute('data-url');
      if (navigator.share && /Mobi/.test(navigator.userAgent)) { navigator.share({ url: url, title: document.title }); return; }
      navigator.clipboard.writeText(url).then(function () {
        b.title = 'Ссылка скопирована';
        b.style.background = '#f2a541';
        setTimeout(function () { b.style.background = ''; }, 1200);
      });
      goal('share', { net: 'copy' });
    });
  });
})();
