(() => {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  /* тема */
  var themeBtn = document.getElementById('theme-toggle');
  var storageKey = 'stopymed-theme';

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeBtn) {
      var dark = theme === 'dark';
      themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      themeBtn.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0F1226' : '#4338CA');
  }

  var savedTheme = null;
  try { savedTheme = localStorage.getItem(storageKey); } catch (e) { savedTheme = null; }
  applyTheme(savedTheme === 'dark' ? 'dark' : 'light');

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(storageKey, next); } catch (e) { /* хранилище недоступно */ }
    });
  }

  /* меню */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('main-nav');
  var desktop = window.matchMedia('(min-width: 1024px)');

  function setMenu(open) {
    if (!burger || !nav) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.setAttribute('data-open', open ? 'true' : 'false');
  }

  function syncMenuForViewport() {
    if (!nav) return;
    if (desktop.matches) {
      nav.removeAttribute('inert');
      nav.removeAttribute('aria-hidden');
      nav.removeAttribute('data-open');
      if (burger) burger.setAttribute('aria-expanded', 'false');
    } else if (nav.getAttribute('data-open') !== 'true') {
      nav.setAttribute('data-open', 'false');
    }
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      var target = e.target;
      if (target && target.closest && target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (burger.getAttribute('aria-expanded') !== 'true') return;
      if (!nav.contains(e.target) && !burger.contains(e.target)) setMenu(false);
    });
    if (desktop.addEventListener) desktop.addEventListener('change', syncMenuForViewport);
    else if (desktop.addListener) desktop.addListener(syncMenuForViewport);
    syncMenuForViewport();
  }

  /* появление блоков */
  var revealItems = document.querySelectorAll('.reveal');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (el) { io.observe(el); });
  }

  /* вопросы: открыт один пункт */
  var accordion = document.getElementById('accordion');
  if (accordion) {
    var items = accordion.querySelectorAll('details');
    items.forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (!item.open) return;
        items.forEach(function (other) {
          if (other !== item) other.removeAttribute('open');
        });
      });
    });
  }

  /* форма заявки */
  var form = document.getElementById('lead-form');
  if (form) {
    var nameInput = document.getElementById('f-name');
    var phoneInput = document.getElementById('f-phone');
    var noteInput = document.getElementById('f-note');
    var errName = document.getElementById('err-name');
    var errPhone = document.getElementById('err-phone');

    function setError(input, box, message) {
      if (message) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', box.id);
        box.textContent = message;
      } else {
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
        box.textContent = '';
      }
    }

    function validPhone(value) {
      var digits = value.replace(/\D/g, '');
      return digits.length >= 10 && digits.length <= 12;
    }

    nameInput.addEventListener('input', function () { setError(nameInput, errName, ''); });
    phoneInput.addEventListener('input', function () { setError(phoneInput, errPhone, ''); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = nameInput.value.trim();
      var phone = phoneInput.value.trim();
      var note = noteInput.value.trim();
      var ok = true;

      if (name.length < 2) {
        setError(nameInput, errName, 'Укажите имя, чтобы мы знали, как к вам обращаться');
        ok = false;
      } else {
        setError(nameInput, errName, '');
      }

      if (!validPhone(phone)) {
        setError(phoneInput, errPhone, 'Введите телефон, например +7 900 000-00-00');
        ok = false;
      } else {
        setError(phoneInput, errPhone, '');
      }

      if (!ok) {
        var firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        return;
      }

      var subject = 'Заявка на приём: ' + name;
      var lines = [
        'Имя: ' + name,
        'Телефон: ' + phone,
        'Что беспокоит: ' + (note || 'не указано')
      ];
      var href = 'mailto:stopymed8@gmail.com?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(lines.join('\n'));
      window.location.href = href;
    });
  }
})();
