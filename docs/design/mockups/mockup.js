/*
  Turaco mockups: shared script. Load in <head> BEFORE the Tailwind browser script.
  1. Gives Tailwind the theme (mirrors @theme inline in src/app/globals.css), so screens
     use the same class names as the app (bg-primary, text-muted-foreground, dark:...).
  2. Toggles. The script only flips aria-* and data-* attributes; CSS does the rest.
*/
(function () {
  var colors = [
    'background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground',
    'primary', 'primary-foreground', 'secondary', 'secondary-foreground', 'muted', 'muted-foreground',
    'accent', 'accent-foreground', 'destructive', 'destructive-foreground', 'border', 'input', 'ring',
    'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'sidebar', 'sidebar-foreground',
    'sidebar-primary', 'sidebar-primary-foreground', 'sidebar-accent', 'sidebar-accent-foreground',
    'sidebar-border', 'sidebar-ring', 'success', 'success-foreground', 'warning', 'warning-foreground',
    'info', 'info-foreground', 'inverse', 'inverse-foreground', 'inverse-muted', 'whatsapp',
    'whatsapp-foreground', 'logo-tile',
  ];
  var theme = colors.map(function (c) { return '--color-' + c + ': var(--' + c + ');'; }).join('') +
    '--font-sans: var(--font-body); --font-heading: var(--font-display);' +
    '--text-display: var(--font-size-display); --text-display--line-height: 1.02;' +
    '--text-h1: var(--font-size-h1); --text-h1--line-height: 1.08;' +
    '--text-h2: var(--font-size-h2); --text-h2--line-height: 1.1;' +
    '--text-h3: var(--font-size-h3); --text-h3--line-height: 1.25;' +
    '--radius-sm: calc(var(--radius) * 0.6); --radius-md: calc(var(--radius) * 0.8);' +
    '--radius-lg: var(--radius); --radius-xl: calc(var(--radius) * 1.4);' +
    '--radius-2xl: calc(var(--radius) * 1.8); --radius-3xl: calc(var(--radius) * 2.2);' +
    '--shadow-sm: var(--shadow-sm); --shadow-md: var(--shadow-md); --shadow-lg: var(--shadow-lg);';
  var tw = document.createElement('style');
  tw.setAttribute('type', 'text/tailwindcss');
  tw.textContent = '@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));' +
    '@theme inline {' + theme + '}';
  document.head.appendChild(tw);

  // Theme: saved choice, else the system preference.
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem('turaco-theme'); } catch {}
  var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.setAttribute('data-theme', saved || (prefersDark ? 'dark' : 'light'));

  function setOpen(button, open) {
    var target = document.getElementById(button.getAttribute('aria-controls'));
    button.setAttribute('aria-expanded', String(open));
    if (target) target.setAttribute('data-state', open ? 'open' : 'closed');
  }

  document.addEventListener('click', function (event) {
    var el = event.target.closest('[data-theme-toggle], [data-disclosure], [data-set-state], [data-close], [data-filter-value], [role="tab"]');
    if (!el) return;
    if (el.hasAttribute('data-filter-value')) {
      el.closest('[data-filter]').querySelectorAll('[data-filter-value]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === el));
      });
      applyFilter(el.closest('[data-filter]'));
    } else if (el.getAttribute('role') === 'tab') {
      // Tabs: aria-selected on the tab, data-state="active|inactive" on its panel.
      el.closest('[role="tablist"]').querySelectorAll('[role="tab"]').forEach(function (tab) {
        var selected = tab === el;
        tab.setAttribute('aria-selected', String(selected));
        tab.setAttribute('tabindex', selected ? '0' : '-1');
        document.getElementById(tab.getAttribute('aria-controls')).setAttribute('data-state', selected ? 'active' : 'inactive');
      });
    } else if (el.hasAttribute('data-theme-toggle')) {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('turaco-theme', next); } catch {}
      syncThemeButtons();
    } else if (el.hasAttribute('data-disclosure')) {
      setOpen(el, el.getAttribute('aria-expanded') !== 'true');
    } else if (el.hasAttribute('data-set-state')) {
      // Segmented control: <div data-state-group="#target"><button data-set-state="loading" aria-pressed>
      var group = el.closest('[data-state-group]');
      var value = el.getAttribute('data-set-state');
      group.querySelectorAll('[data-set-state][aria-pressed]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-set-state') === value));
      });
      document.querySelector(group.getAttribute('data-state-group')).setAttribute('data-state', value);
    } else {
      // [data-close="menu-id"] closes a disclosure, for example links inside the mobile menu.
      var opener = document.querySelector('[aria-controls="' + el.getAttribute('data-close') + '"]');
      if (opener) setOpen(opener, false);
    }
  });

  document.addEventListener('keydown', function (event) {
    var tab = event.target.closest && event.target.closest('[role="tab"]');
    if (tab && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
      var tabs = Array.prototype.slice.call(tab.closest('[role="tablist"]').querySelectorAll('[role="tab"]'));
      var next = tabs[(tabs.indexOf(tab) + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      next.focus();
      next.click();
      return;
    }
    if (event.key !== 'Escape') return;
    document.querySelectorAll('[data-disclosure][aria-expanded="true"]').forEach(function (b) {
      setOpen(b, false);
      b.focus();
    });
  });

  // Filter (mockup only; the app filters through the API and the URL). A <form data-filter="#results">
  // holds input[data-filter-search] and toggle buttons [data-filter-value] ("" means all). Items inside
  // #results carry data-tags and data-text. Flips data-match on items and data-results="some|none" on
  // #results. A type="reset" button (form="<form id>") clears the search and selects the first toggle.
  function applyFilter(form) {
    var results = document.querySelector(form.getAttribute('data-filter'));
    var search = form.querySelector('[data-filter-search]');
    var query = search ? search.value.trim().toLowerCase() : '';
    var active = form.querySelector('[data-filter-value][aria-pressed="true"]');
    var tag = active ? active.getAttribute('data-filter-value') : '';
    var shown = 0;
    results.querySelectorAll('[data-tags]').forEach(function (item) {
      var match = (!tag || item.getAttribute('data-tags').split(' ').indexOf(tag) > -1) &&
        item.getAttribute('data-text').indexOf(query) > -1;
      item.setAttribute('data-match', String(match));
      if (match) shown++;
    });
    results.setAttribute('data-results', shown ? 'some' : 'none');
  }

  document.addEventListener('input', function (event) {
    var form = event.target.closest && event.target.closest('[data-filter]');
    if (form) applyFilter(form);
  });
  document.addEventListener('submit', function (event) {
    if (event.target.hasAttribute('data-filter')) event.preventDefault();
  });
  document.addEventListener('reset', function (event) {
    var form = event.target;
    if (!form.hasAttribute('data-filter')) return;
    form.querySelectorAll('[data-filter-value]').forEach(function (b, n) {
      b.setAttribute('aria-pressed', String(n === 0));
    });
    setTimeout(function () { applyFilter(form); }, 0);
  });

  function syncThemeButtons() {
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(root.getAttribute('data-theme') === 'dark'));
    });
  }

  function syncHeader() {
    var header = document.querySelector('[data-scroll-header]');
    if (header) header.setAttribute('data-scrolled', String(window.scrollY > 24));
  }

  // Slideshow: [data-slideshow] holds [data-slide] and [data-slide-caption] items, [data-slide-to] buttons
  // and a [data-slideshow-toggle] pause button. Flips data-active, aria-current and aria-pressed only.
  // Autoplay is off with prefers-reduced-motion (WCAG 2.2.2: moving content can be paused).
  function initSlideshow(show) {
    var slides = show.querySelectorAll('[data-slide]');
    var captions = show.querySelectorAll('[data-slide-caption]');
    var dots = show.querySelectorAll('[data-slide-to]');
    var toggle = show.querySelector('[data-slideshow-toggle]');
    var index = 0;
    var timer = null;
    function go(next) {
      index = (next + slides.length) % slides.length;
      [slides, captions].forEach(function (list) {
        list.forEach(function (item, n) { item.setAttribute('data-active', String(n === index)); });
      });
      dots.forEach(function (dot, n) { dot.setAttribute('aria-current', String(n === index)); });
    }
    function play(on) {
      clearInterval(timer);
      timer = on ? setInterval(function () { go(index + 1); }, 7000) : null;
      if (toggle) toggle.setAttribute('aria-pressed', String(!on));
    }
    dots.forEach(function (dot, n) {
      dot.addEventListener('click', function () { go(n); if (timer) play(true); });
    });
    if (toggle) toggle.addEventListener('click', function () { play(!timer); });
    go(0);
    play(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-slideshow]').forEach(initSlideshow);
    syncThemeButtons();
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  });
})();
