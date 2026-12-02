/* motion.js — progressive enhancement only. Content is visible without it. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var supportsIO = 'IntersectionObserver' in window;

  function finaliseCounters() {
    document.querySelectorAll('[data-count]').forEach(function (el) {
      el.textContent = el.getAttribute('data-count') + (el.getAttribute('data-suffix') || '');
    });
  }

  if (!supportsIO || reduce) {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
    finaliseCounters();
  } else {
    document.documentElement.classList.add('js');

    var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -48px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
    /* Failsafe: never leave content hidden if the observer stalls. */
    window.setTimeout(function () {
      reveals.forEach(function (el) { el.classList.add('is-visible'); });
    }, 2200);

    /* Pointer tilt, 6 degrees maximum */
    if (fine) {
      document.querySelectorAll('[data-tilt]').forEach(function (el) {
        var rect;
        el.addEventListener('pointerenter', function () { rect = el.getBoundingClientRect(); });
        el.addEventListener('pointermove', function (event) {
          if (!rect) rect = el.getBoundingClientRect();
          var x = (event.clientX - rect.left) / rect.width - 0.5;
          var y = (event.clientY - rect.top) / rect.height - 0.5;
          el.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
          el.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
        });
        el.addEventListener('pointerleave', function () {
          el.style.setProperty('--ry', '0deg');
          el.style.setProperty('--rx', '0deg');
        });
      });
    }
  }

  /* Case study rail */
  var railLinks = Array.prototype.slice.call(document.querySelectorAll('.case-rail a[href^="#"]'));
  if (railLinks.length && supportsIO) {
    var byId = {};
    railLinks.forEach(function (link) { byId[link.getAttribute('href').slice(1)] = link; });
    var sections = Object.keys(byId).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        railLinks.forEach(function (link) { link.removeAttribute('aria-current'); });
        var active = byId[entry.target.id];
        if (active) active.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-20% 0px -60% 0px' });
    sections.forEach(function (section) { rio.observe(section); });
  }

  /* Work preview rail */
  var rows = Array.prototype.slice.call(document.querySelectorAll('[data-preview]'));
  if (rows.length) {
    var previews = Array.prototype.slice.call(document.querySelectorAll('.work-preview .preview'));
    function activate(id) {
      previews.forEach(function (preview) {
        var on = preview.id === id;
        preview.classList.toggle('is-active', on);
        preview.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
    }
    rows.forEach(function (row) {
      var id = row.getAttribute('data-preview');
      ['mouseenter', 'focusin', 'touchstart'].forEach(function (event) {
        row.addEventListener(event, function () { activate(id); }, { passive: true });
      });
    });
  }

  /* Citation widget */
  var widget = document.querySelector('[data-citation]');
  if (widget) {
    var data = JSON.parse(document.getElementById('citation-data').textContent);
    var buttons = Array.prototype.slice.call(widget.querySelectorAll('[data-citation-id]'));
    var answer = widget.querySelector('[data-citation-answer]');
    var source = widget.querySelector('[data-citation-source]');
    var quote = widget.querySelector('[data-citation-quote]');
    var current = data[0];

    function render(item) {
      current = item;
      answer.textContent = item.answer;
      source.textContent = item.source;
      quote.textContent = item.quote;
      buttons.forEach(function (button) {
        var on = button.getAttribute('data-citation-id') === item.id;
        button.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        var item = data.filter(function (entry) {
          return entry.id === button.getAttribute('data-citation-id');
        })[0];
        if (item) render(item);
      });
    });
    render(current);
  }
})();
