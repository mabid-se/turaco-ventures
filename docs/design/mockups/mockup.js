/*
  Turaco mockups: shared script. Load in <head> BEFORE the Tailwind browser script.
  1. Gives Tailwind the theme (mirrors @theme inline in src/app/globals.css), so screens
     use the same class names as the app (bg-primary, text-muted-foreground, dark:...).
  2. Toggles. The script only flips aria-* and data-* attributes; CSS does the rest. (Exceptions: the board
     drag below moves the dropped card into its new list, and the count-up writes its number.)
*/
(function () {
  // The big scroll effects (spec M8-01): only from 1024 px, with a mouse, and without reduced motion.
  var BIG_MOTION = '@media (min-width: 64rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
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
    '--shadow-sm: var(--shadow-sm); --shadow-md: var(--shadow-md); --shadow-lg: var(--shadow-lg);' +
    // Layout tokens (spec M0-13), the same as @theme inline in src/app/globals.css.
    '--tracking-eyebrow: 0.14em; --tracking-tagline: 0.16em;' +
    '--spacing-header: var(--header-height); --spacing-header-offset: calc(var(--header-height) + 1.5rem);' +
    '--spacing-viewport-sm: 62dvh; --spacing-viewport-md: 68dvh; --spacing-viewport-lg: 90dvh; --spacing-viewport-xl: 92dvh;' +
    '--breakpoint-xs: 23.75rem;' +
    // Page container (spec M0-04): px-gutter and max-w-page, the same as the ui-container class.
    '--spacing-gutter: var(--space-gutter); --container-page: calc(var(--container-max) + 2 * var(--space-gutter));' +
    // Section padding (spec M1-01): py-section, the same as the ui-section class.
    '--spacing-section: var(--space-section);';
  // Named utilities and the details-marker variant (spec M0-13), the same as in src/app/globals.css.
  var utilities = '@custom-variant details-marker (&::-webkit-details-marker);' +
    '@utility grid-cols-start-* { grid-template-columns: --spacing(--value(integer)) minmax(0, 1fr); }' +
    '@utility grid-cols-end-* { grid-template-columns: minmax(0, 1fr) --spacing(--value(integer)); }' +
    '@utility auto-rows-* { grid-auto-rows: --spacing(--value(integer)); }' +
    '@utility grid-cols-footer { grid-template-columns: 1.4fr 1fr 1fr 1.2fr; }' +
    '@utility grid-cols-feature { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); }' +
    '@utility scrollbar-none { scrollbar-width: none; }' +
    '@utility min-w-trigger { min-width: var(--radix-popover-trigger-width); max-width: var(--radix-popover-content-available-width); }' +
    '@utility rich-text { & > * + * { margin-top: 0.75rem; } & h2 { font-size: var(--text-xl); font-weight: 600; } & h3 { font-size: var(--text-lg); font-weight: 600; } & ul { list-style: disc; padding-left: 1.5rem; } & ol { list-style: decimal; padding-left: 1.5rem; } & a { font-weight: 600; text-decoration: underline; text-underline-offset: 4px; } & strong { font-weight: 600; } & mark { border-radius: calc(var(--radius) * 0.6); padding-inline: 0.125rem; color: var(--foreground); } & blockquote { border-left: 4px solid var(--primary); padding-left: 1rem; color: var(--muted-foreground); } & hr { border-color: var(--border); } & img { width: 100%; height: auto; border-radius: calc(var(--radius) * 1.8); } & img.ProseMirror-selectednode { outline: 2px solid var(--ring); outline-offset: 2px; } & .rich-table, & .tableWrapper { overflow-x: auto; border: 1px solid var(--border); border-radius: calc(var(--radius) * 1.4); } & table { width: 100%; min-width: 32rem; border-collapse: collapse; font-size: var(--text-sm); } & th, & td { position: relative; padding: 0.75rem 1rem; border-bottom: 1px solid var(--border); text-align: left; vertical-align: top; } & th { background-color: var(--muted); font-weight: 600; } & tr:last-child > td { border-bottom: 0; } & .selectedCell { background-color: var(--accent); } }' +
    // Scroll motion (spec M2-12, DESIGN.md "Motion"): linked to scrolling by the browser itself, no script. Off with
    // reduced motion; browsers without scroll-driven animations show the page still. Parallax only from 1024 px
    // with a mouse. Mirrored into src/app/globals.css by spec M8-02-motion-on-built-screens.
    '@keyframes scroll-reveal { from { opacity: 0; translate: 0 1.5rem; } }' +
    '@keyframes scroll-parallax { to { translate: 0 30vh; } }' +
    '@utility scroll-reveal { @media (prefers-reduced-motion: no-preference) { @supports (animation-timeline: view()) { animation: scroll-reveal linear both; animation-timeline: view(); animation-range: entry 0% entry 50%; } } }' +
    '@utility scroll-parallax { @media (min-width: 64rem) and (pointer: fine) and (prefers-reduced-motion: no-preference) { @supports (animation-timeline: scroll()) { animation: scroll-parallax linear both; animation-timeline: scroll(root); animation-range: 0 100vh; } } }' +
    // Scroll motion (spec M8-01, DESIGN.md "Scroll motion"; mockup m8-01-landing-motion.html). The same conditions as
    // above. Ease-in also runs on phones (1rem, 2rem from 1024 px); the hero text, the strip and the sticky story only
    // from 1024 px with a mouse. Mirrored into src/app/globals.css by M8-02 and M8-03 once the owner picks an option.
    '@keyframes scroll-hero-text { 50% { opacity: 1; } to { opacity: 0; translate: 0 -4rem; } }' +
    '@utility scroll-hero-text { ' + BIG_MOTION + ' { @supports (animation-timeline: scroll()) { animation: scroll-hero-text linear both; animation-timeline: scroll(root); animation-range: 0 80vh; } } }' +
    // Ease-in finishes as the card is fully in view (not at the bottom edge), so it is seen.
    '@keyframes scroll-ease-in { from { opacity: 0; translate: 0 1rem; scale: 0.96; } }' +
    '@keyframes scroll-ease-in-lg { from { opacity: 0; translate: 0 2rem; scale: 0.96; } }' +
    '@utility scroll-ease-in { @media (prefers-reduced-motion: no-preference) { @supports (animation-timeline: view()) { animation: scroll-ease-in linear both; animation-timeline: view(); animation-range: entry 0% entry 100%; @media (min-width: 64rem) { animation-name: scroll-ease-in-lg; } } } }' +
    // Photo depth (replaces the sideways strip, owner's round 2 review): on a photo frame (the overflow-hidden parent of
    // an img) the photo is enlarged to 118 % and moves (at most 8 % of its height each way) a little slower than its frame while the frame crosses the
    // screen. The frame names the timeline, because its own overflow would otherwise become the img's scroller.
    '@keyframes scroll-photo-depth { from { transform: translateY(-8%) scale(1.18); } to { transform: translateY(8%) scale(1.18); } }' +
    '@utility scroll-photo-frame { ' + BIG_MOTION + ' { @supports (animation-timeline: view()) { view-timeline-name: --photo-frame; view-timeline-axis: block; & > img { animation: scroll-photo-depth linear both; animation-timeline: --photo-frame; animation-range: cover 0% cover 100%; } } } }' +
    // Sticky story: scroll-story on the section shares the step timelines; each pane names one (scroll-story-name-n).
    // With the effect on, the stage (stacked photos) stays in place and photo n fades in as pane n passes the middle;
    // without it each pane shows its own photo above its caption (scroll-story-pair, scroll-story-inline).
    '@utility scroll-story { timeline-scope: --story-1, --story-2, --story-3; }' +
    '@utility scroll-story-name-1 { view-timeline-name: --story-1; view-timeline-axis: block; }' +
    '@utility scroll-story-name-2 { view-timeline-name: --story-2; view-timeline-axis: block; }' +
    '@utility scroll-story-name-3 { view-timeline-name: --story-3; view-timeline-axis: block; }' +
    '@utility scroll-story-stage { display: none; ' + BIG_MOTION + ' { @supports (timeline-scope: none) { display: block; position: sticky; top: 16dvh; } } }' +
    '@utility scroll-story-pane { ' + BIG_MOTION + ' { @supports (timeline-scope: none) { min-height: 68dvh; display: flex; flex-direction: column; justify-content: center; } } }' +
    '@utility scroll-story-pair { display: grid; gap: 1.5rem; @media (min-width: 48rem) { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; } ' + BIG_MOTION + ' { @supports (timeline-scope: none) { display: block; } } }' +
    '@utility scroll-story-inline { ' + BIG_MOTION + ' { @supports (timeline-scope: none) { display: none; } } }' +
    '@keyframes scroll-story-photo { from { opacity: 0; transform: scale(1.06); } }' +
    '@keyframes scroll-story-focus { 0%, 100% { opacity: 0.35; } 40%, 60% { opacity: 1; } }' +
    '@utility scroll-story-focus { ' + BIG_MOTION + ' { @supports (timeline-scope: none) { animation: scroll-story-focus linear both; animation-timeline: view(); animation-range: cover 0% cover 100%; } } }' +
    '@utility scroll-story-photo-2 { ' + BIG_MOTION + ' { @supports (timeline-scope: none) { animation: scroll-story-photo linear both; animation-timeline: --story-2; animation-range: cover 30% cover 45%; } } }' +
    '@utility scroll-story-photo-3 { ' + BIG_MOTION + ' { @supports (timeline-scope: none) { animation: scroll-story-photo linear both; animation-timeline: --story-3; animation-range: cover 30% cover 45%; } } }' +
    // Grid rearrange (spec M8-01 AC-9, proof for M8-05): each item keeps its own view transition name, so the
    // browser glides it to its new place when a filter changes (see animateFilter below).
    '@utility view-transition-match { view-transition-name: match-element; }';
  var tw = document.createElement('style');
  tw.setAttribute('type', 'text/tailwindcss');
  tw.textContent = '@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));' +
    '@theme inline {' + theme + '}' + utilities;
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

  // Date Picker (spec M0-17 AC-7; shadcn Popover + Calendar in the app). The trigger is a [data-disclosure] with
  // data-date-trigger; a [data-date-day] button marks itself (data-selected, aria-selected on its cell), writes its
  // date into the trigger, closes the calendar and returns focus. Escape or a click outside closes it too.
  function openDateTrigger() { return document.querySelector('[data-date-trigger][aria-expanded="true"]'); }
  function pickDate(day) {
    var calendar = day.closest('[data-date-calendar]');
    calendar.querySelectorAll('[data-date-day]').forEach(function (d) {
      d.setAttribute('data-selected', String(d === day));
      d.parentNode.setAttribute('aria-selected', String(d === day));
    });
    var trigger = document.querySelector('[aria-controls="' + calendar.id + '"]');
    trigger.querySelector('[data-date-value]').textContent = day.getAttribute('aria-label').replace(/^\w+, /, '');
    trigger.setAttribute('data-empty', 'false');
    setOpen(trigger, false);
    trigger.focus();
  }

  document.addEventListener('click', function (event) {
    var openDate = openDateTrigger();
    if (openDate && !openDate.contains(event.target) &&
      !document.getElementById(openDate.getAttribute('aria-controls')).contains(event.target)) setOpen(openDate, false);
    // Menus (spec M2-08; shadcn DropdownMenu in the app): a [data-disclosure][data-menu] closes on a click outside it.
    document.querySelectorAll('[data-menu][aria-expanded="true"]').forEach(function (b) {
      if (!b.contains(event.target) && !document.getElementById(b.getAttribute('aria-controls')).contains(event.target)) setOpen(b, false);
    });
    if (viewer && event.target.hasAttribute('data-viewer-backdrop')) { closeViewer(); return; }
    var el = event.target.closest('[data-theme-toggle], [data-disclosure], [data-set-state], [data-close], [data-filter-value], [data-filter-reset], [data-viewer-open], [data-viewer-close], [data-viewer-step], [data-viewer-go], [data-carousel-step], [data-carousel-slide], [data-date-day], [data-password-toggle], [data-combobox-option], [data-combobox-clear], [data-combobox-mode], [data-sort-button], [role="tab"]');
    if (!el) return;
    if (el.hasAttribute('data-combobox-option')) {
      if (el.closest('[data-multiple]')) toggleMulti(el);
      else pickOption(el);
    } else if (el.hasAttribute('data-combobox-mode')) {
      var modeBox = el.closest('[data-combobox]');
      var modeValues = (modeBox.getAttribute('data-values') || '').split(' ').filter(Boolean);
      sameKey(modeBox).forEach(function (b) { syncMulti(b, modeValues, el.getAttribute('data-combobox-mode')); });
      var modeForm = modeBox.closest('[data-filter]');
      if (modeForm) applyFilter(modeForm);
    } else if (el.hasAttribute('data-combobox-clear')) {
      // A clear button puts every combobox with that data-key back to its default (a multi-select to nothing).
      document.querySelectorAll('[data-combobox][data-key="' + el.getAttribute('data-combobox-clear') + '"]').forEach(function (b) {
        resetCombobox(b);
      });
      var cleared = el.closest('[data-filter]');
      if (cleared) applyFilter(cleared);
    } else if (el.hasAttribute('data-sort-button')) {
      // Sortable column (spec M2-08 round 3 review): aria-sort on the th, descending first, then ascending.
      var th = el.closest('th');
      var dir = th.getAttribute('aria-sort') === 'descending' ? 'ascending' : 'descending';
      th.closest('tr').querySelectorAll('th[aria-sort]').forEach(function (h) { h.setAttribute('aria-sort', 'none'); });
      th.setAttribute('aria-sort', dir);
    } else if (el.hasAttribute('data-password-toggle')) {
      // Show or hide password (spec M2-08 AC-1): flips aria-pressed and the type of the input named by aria-controls.
      var show = el.getAttribute('aria-pressed') !== 'true';
      el.setAttribute('aria-pressed', String(show));
      document.getElementById(el.getAttribute('aria-controls')).setAttribute('type', show ? 'text' : 'password');
    } else if (el.hasAttribute('data-date-day')) {
      pickDate(el);
    } else if (el.hasAttribute('data-carousel-step')) {
      stepCarousel(el.closest('[data-carousel]'), Number(el.getAttribute('data-carousel-step')));
    } else if (el.hasAttribute('data-carousel-slide')) {
      // A click (not a swipe) on a card photo opens the viewer, like the "View photos" button.
      var carousel = el.closest('[data-carousel]');
      if (carousel.getAttribute('data-swiped') !== 'true') carousel.querySelector('[data-carousel-open]').click();
    } else if (el.hasAttribute('data-viewer-open')) {
      openViewer(el);
    } else if (el.hasAttribute('data-viewer-close')) {
      closeViewer();
    } else if (el.hasAttribute('data-viewer-step')) {
      showPhoto(Number(viewer.getAttribute('data-index')) + Number(el.getAttribute('data-viewer-step')));
    } else if (el.hasAttribute('data-viewer-go')) {
      showPhoto(Number(el.getAttribute('data-viewer-go')));
    } else if (el.hasAttribute('data-filter-reset')) {
      document.querySelectorAll('form[data-filter]').forEach(function (form) { form.reset(); });
    } else if (el.hasAttribute('data-filter-value')) {
      var scope = el.closest('[data-filter-group]') || el.closest('[data-filter]');
      scope.querySelectorAll('[data-filter-value]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === el));
      });
      animateFilter(el.closest('[data-filter]'));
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
      // [data-autofocus] inside the opened panel takes focus (spec M2-08 round 2: the command palette's search box).
      var opened = document.getElementById(el.getAttribute('aria-controls'));
      var autofocus = opened && opened.getAttribute('data-state') === 'open' && opened.querySelector('[data-autofocus]');
      if (autofocus) autofocus.focus();
    } else if (el.hasAttribute('data-set-state')) {
      // Segmented control: <div data-state-group="#target"><button data-set-state="loading" aria-pressed>
      var group = el.closest('[data-state-group]');
      var value = el.getAttribute('data-set-state');
      group.querySelectorAll('[data-set-state][aria-pressed]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-set-state') === value));
      });
      var stateTarget = document.querySelector(group.getAttribute('data-state-group'));
      stateTarget.setAttribute('data-state', value);
      // data-invalid-in="errors other" sets aria-invalid on a field while one of those states shows (spec M2-08 AC-11).
      stateTarget.querySelectorAll('[data-invalid-in]').forEach(function (field) {
        field.setAttribute('aria-invalid', String(field.getAttribute('data-invalid-in').split(' ').indexOf(value) > -1));
      });
      // data-focus="#id" moves focus there after the change (for example to the next step's heading).
      if (el.hasAttribute('data-focus')) document.querySelector(el.getAttribute('data-focus')).focus();
    } else {
      // [data-close="menu-id"] closes a disclosure, for example links inside the mobile menu. With data-return-focus
      // (a sheet's close button or backdrop, spec M2-08 AC-5) focus goes back to the button that opened it.
      var opener = document.querySelector('[aria-controls="' + el.getAttribute('data-close') + '"]');
      if (opener) setOpen(opener, false);
      if (opener && el.hasAttribute('data-return-focus')) opener.focus();
    }
  });

  // Combobox (spec M2-08 round 3 review; shadcn Popover + Command in the app): [data-combobox] holds a
  // [data-disclosure][data-menu] trigger, an optional [data-combobox-search] input and [data-combobox-option] buttons
  // with data-value and a [data-option-label]. Typing hides the options that do not match (data-match) and flips
  // data-results on the combobox; Arrow keys move between options, Enter in the search picks the first match. Picking
  // sets aria-selected, data-value and data-set (value differs from data-default) on the combobox and on every
  // combobox with the same data-key, copies the option's label into [data-combobox-label], closes the popover and
  // refilters a [data-filter] form.
  function setCombobox(box, value) {
    box.setAttribute('data-value', value);
    box.setAttribute('data-set', String(value !== (box.getAttribute('data-default') || '')));
    var picked = null;
    box.querySelectorAll('[data-combobox-option]').forEach(function (o) {
      var on = o.getAttribute('data-value') === value;
      o.setAttribute('aria-selected', String(on));
      if (on) picked = o;
    });
    var label = box.querySelector('[data-combobox-label]');
    if (picked && label) label.innerHTML = picked.querySelector('[data-option-label]').innerHTML;
    // A trigger with data-empty shows its placeholder muted until something is picked (spec M2-12).
    var trigger = box.querySelector('[data-empty]');
    if (trigger) trigger.setAttribute('data-empty', String(!picked));
    // data-other-code: "Other city" flips data-other on the nearest [data-other] wrapper, which shows the
    // "Which city?" input (spec M2-12).
    var holder = box.hasAttribute('data-other-code') && box.closest('[data-other]');
    if (holder) holder.setAttribute('data-other', String(value === 'other'));
  }
  function pickOption(option) {
    var box = option.closest('[data-combobox]');
    var key = box.getAttribute('data-key');
    var value = option.getAttribute('data-value');
    (key ? document.querySelectorAll('[data-combobox][data-key="' + key + '"]') : [box]).forEach(function (b) {
      setCombobox(b, value);
    });
    var trigger = box.querySelector('[aria-controls]');
    setOpen(trigger, false);
    trigger.focus();
    var form = box.closest('[data-filter]');
    if (form) applyFilter(form);
  }
  function searchCombobox(input) {
    var box = input.closest('[data-combobox]');
    var query = input.value.trim().toLowerCase();
    var shown = 0;
    box.querySelectorAll('[data-combobox-option]').forEach(function (o) {
      var match = o.textContent.toLowerCase().indexOf(query) > -1;
      o.setAttribute('data-match', String(match));
      if (match) shown++;
    });
    box.setAttribute('data-results', shown ? 'some' : 'none');
    // A group heading hides when none of its options match (DESIGN.md, searchable dropdown).
    box.querySelectorAll('[data-combobox-group]').forEach(function (h) {
      var group = h.getAttribute('data-combobox-group');
      var any = Array.prototype.some.call(box.querySelectorAll('[data-combobox-option][data-group="' + group + '"]'), function (o) {
        return o.getAttribute('data-match') !== 'false';
      });
      h.setAttribute('data-match', String(any));
    });
  }
  // Multi-select combobox ([data-multiple], spec M2-08 round 3 review): options toggle and the popover stays open;
  // data-values holds the picked values, data-mode is include or exclude ([data-combobox-mode] buttons), and
  // data-pick is off, in or out for the trigger's look. The label shows the first pick's data-name and "+n".
  function sameKey(box) {
    var key = box.getAttribute('data-key');
    return key ? document.querySelectorAll('[data-combobox][data-key="' + key + '"]') : [box];
  }
  function syncMulti(box, values, mode) {
    box.setAttribute('data-values', values.join(' '));
    box.setAttribute('data-mode', mode);
    box.setAttribute('data-pick', values.length ? (mode === 'exclude' ? 'out' : 'in') : 'off');
    var names = [];
    box.querySelectorAll('[data-combobox-option]').forEach(function (o) {
      var on = values.indexOf(o.getAttribute('data-value')) > -1;
      o.setAttribute('aria-selected', String(on));
      if (on) names.push(o.getAttribute('data-name'));
    });
    box.querySelectorAll('[data-combobox-mode]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-combobox-mode') === mode));
    });
    var label = box.querySelector('[data-combobox-label]');
    if (label) label.textContent = names.length ? names[0] + (names.length > 1 ? ' +' + (names.length - 1) : '') : (box.getAttribute('data-placeholder') || '');
  }
  function toggleMulti(option) {
    var box = option.closest('[data-combobox]');
    var values = (box.getAttribute('data-values') || '').split(' ').filter(Boolean);
    var value = option.getAttribute('data-value');
    var at = values.indexOf(value);
    if (at > -1) values.splice(at, 1);
    else values.push(value);
    var mode = box.getAttribute('data-mode') || 'include';
    sameKey(box).forEach(function (b) { syncMulti(b, values, mode); });
    var form = box.closest('[data-filter]');
    if (form) applyFilter(form);
  }
  function resetCombobox(box) {
    if (box.hasAttribute('data-multiple')) syncMulti(box, [], 'include');
    else setCombobox(box, box.getAttribute('data-default') || '');
  }
  function visibleOptions(box) {
    return Array.prototype.filter.call(box.querySelectorAll('[data-combobox-option]'), function (o) { return o.offsetParent !== null; });
  }

  // Indexed dialog: the photo viewer and the quick-quote dialog (mockup only; shadcn Dialog, with Carousel
  // for photos, in the app). A list [data-viewer-gallery="#dialog"] holds [data-viewer-open="n"] buttons.
  // Opening flips data-state="open" on the dialog and shows item n: data-active on [data-slide],
  // aria-current on [data-viewer-go]; arrow keys and [data-viewer-step] move between photos. Elements with
  // data-state-initial go back to that state on every open. Escape, the close button or a click on
  // [data-viewer-backdrop] closes and returns focus to the button that opened it.
  // One viewer can hold the photos of several items: slides, thumbnails and titles carry data-group, and a
  // trigger with data-viewer-group="name" (and data-viewer-label) shows only that item's photos.
  var viewer = null;
  var lastFocus = null;
  function inGroup(el) {
    var group = viewer.getAttribute('data-group');
    return !group || el.getAttribute('data-group') === group;
  }
  function showPhoto(n) {
    var slides = Array.prototype.filter.call(viewer.querySelectorAll('[data-slide]'), inGroup);
    var index = (n + slides.length) % slides.length;
    viewer.querySelectorAll('[data-slide]').forEach(function (slide) { slide.setAttribute('data-active', String(slides.indexOf(slide) === index)); });
    var thumbs = Array.prototype.filter.call(viewer.querySelectorAll('[data-viewer-go]'), inGroup);
    viewer.querySelectorAll('[data-viewer-go]').forEach(function (b) { b.setAttribute('aria-current', String(thumbs.indexOf(b) === index)); });
    viewer.setAttribute('data-index', String(index));
  }
  function openViewer(trigger) {
    var n = Number(trigger.getAttribute('data-viewer-open'));
    viewer = document.querySelector(trigger.closest('[data-viewer-gallery]').getAttribute('data-viewer-gallery'));
    lastFocus = trigger;
    viewer.setAttribute('data-group', trigger.getAttribute('data-viewer-group') || '');
    if (trigger.hasAttribute('data-viewer-label')) viewer.setAttribute('aria-label', trigger.getAttribute('data-viewer-label'));
    viewer.querySelectorAll('[data-group]').forEach(function (el) { el.setAttribute('data-in-group', String(inGroup(el))); });
    viewer.querySelectorAll('[data-state-initial]').forEach(function (el) {
      var initial = el.getAttribute('data-state-initial');
      el.setAttribute('data-state', initial);
      viewer.querySelectorAll('[data-state-group="#' + el.id + '"] [data-set-state][aria-pressed]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-set-state') === initial));
      });
    });
    viewer.setAttribute('data-state', 'open');
    showPhoto(n);
    viewer.querySelector('[data-viewer-close]').focus();
  }
  function closeViewer() {
    viewer.setAttribute('data-state', 'closed');
    viewer = null;
    if (lastFocus) lastFocus.focus();
  }

  document.addEventListener('keydown', function (event) {
    // Ctrl+K or Cmd+K opens the command palette (spec M2-08 round 2, admin layout A) when its button is on the page.
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      var command = document.querySelector('[data-command-open]');
      if (command && command.offsetParent && command.getAttribute('aria-expanded') !== 'true') {
        event.preventDefault();
        command.click();
      }
      return;
    }
    // Escape closes an open calendar first, even inside the quote dialog.
    var openDate = openDateTrigger();
    if (openDate && event.key === 'Escape') { setOpen(openDate, false); openDate.focus(); return; }
    if (viewer) {
      // closeViewer() clears viewer, so stop here (it threw on Escape before spec M2-12).
      if (event.key === 'Escape') { closeViewer(); return; }
      // Arrow keys move between photos only, so they keep working inside form fields.
      var photos = viewer.querySelector('[data-viewer-go]');
      if (photos && event.key === 'ArrowRight') showPhoto(Number(viewer.getAttribute('data-index')) + 1);
      if (photos && event.key === 'ArrowLeft') showPhoto(Number(viewer.getAttribute('data-index')) - 1);
      return;
    }
    var cardCarousel = event.target.closest && event.target.closest('[data-carousel]');
    if (cardCarousel && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
      stepCarousel(cardCarousel, event.key === 'ArrowRight' ? 1 : -1);
      return;
    }
    var box = event.target.closest && event.target.closest('[data-combobox]');
    if (box && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      var trigger = box.querySelector('[aria-controls]');
      if (event.target === trigger && trigger.getAttribute('aria-expanded') !== 'true') trigger.click();
      var options = visibleOptions(box);
      var at = options.indexOf(event.target);
      var down = event.key === 'ArrowDown';
      if (options.length) options[at < 0 ? (down ? 0 : options.length - 1) : (at + (down ? 1 : options.length - 1)) % options.length].focus();
      event.preventDefault();
      return;
    }
    if (box && event.key === 'Enter' && event.target.hasAttribute('data-combobox-search')) {
      var first = visibleOptions(box)[0];
      if (first && box.hasAttribute('data-multiple')) toggleMulti(first);
      else if (first) pickOption(first);
      event.preventDefault();
      return;
    }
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
  // holds input[data-filter-search], toggle buttons [data-filter-value] ("" means all), optionally in
  // several [data-filter-group="name"] blocks (one pressed button per group), and select[data-filter-select]
  // dropdowns (value "" means all). [data-filter-reset] clears every filter form on the page. Items inside #results carry
  // data-tags (and data-text for search). Flips data-match on items, data-results="some|none" on #results
  // and data-active="true|false" on the form. A type="reset" button (form="<form id>") clears everything.
  // ?name=value in the page URL presses that button on load (for example ?category=families).
  // Grid rearrange (spec M8-01 AC-9): with data-filter-animate on the results, a filter change runs inside the
  // browser's view transition, so items glide to their new place (view-transition-match on each item). Browsers
  // without it, and reduced motion, change at once.
  function animateFilter(form) {
    var results = document.querySelector(form.getAttribute('data-filter'));
    var animate = results && results.hasAttribute('data-filter-animate') && document.startViewTransition &&
      window.CSS && CSS.supports('view-transition-name', 'match-element') &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (animate) document.startViewTransition(function () { applyFilter(form); });
    else applyFilter(form);
  }

  // Count-up (spec M8-01, DESIGN.md "Scroll motion"): [data-count-up="2400"] (optional data-suffix="+") counts from 0
  // to its number once, in 1.2 s with ease-out, when half of it is in view. The final text is in the HTML, so with
  // reduced motion or without IntersectionObserver it simply stays.
  function initCountUp(el) {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var target = Number(el.getAttribute('data-count-up'));
    var suffix = el.getAttribute('data-suffix') || '';
    var finalText = el.textContent;
    el.textContent = '0' + suffix;
    var observer = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      var start = performance.now();
      function step(now) {
        var t = Math.min((now - start) / 1200, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))).toLocaleString('en-US') + suffix;
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = finalText;
      }
      requestAnimationFrame(step);
    }, { threshold: 0.5 });
    observer.observe(el);
  }

  function applyFilter(form) {
    var results = document.querySelector(form.getAttribute('data-filter'));
    var search = form.querySelector('[data-filter-search]');
    var query = search ? search.value.trim().toLowerCase() : '';
    var tags = [];
    form.querySelectorAll('[data-filter-value][aria-pressed="true"]').forEach(function (b) {
      if (b.getAttribute('data-filter-value')) tags.push(b.getAttribute('data-filter-value'));
    });
    form.querySelectorAll('select[data-filter-select]').forEach(function (select) {
      if (select.value) tags.push(select.value);
    });
    // Every tag is a group of one; a multi-select adds one group of its values that an item must hit (include) or
    // miss (exclude). Comboboxes with data-filter-combobox count once per data-key.
    var groups = tags.map(function (t) { return { values: [t], out: false }; });
    var keys = {};
    var changed = 0;
    form.querySelectorAll('[data-combobox][data-filter-combobox]').forEach(function (box) {
      var key = box.getAttribute('data-key');
      if (keys[key]) return;
      keys[key] = true;
      if (box.hasAttribute('data-multiple')) {
        var values = (box.getAttribute('data-values') || '').split(' ').filter(Boolean);
        if (values.length) {
          groups.push({ values: values, out: box.getAttribute('data-mode') === 'exclude' });
          changed++;
        }
        return;
      }
      var value = box.getAttribute('data-value') || '';
      if (value) groups.push({ values: [value], out: false });
      if (value !== (box.getAttribute('data-default') || '')) changed++;
    });
    form.querySelectorAll('[data-filter-count]').forEach(function (c) {
      c.textContent = String(changed);
      c.setAttribute('data-count', String(changed));
    });
    // data-changed: something differs from the first view button, an empty search or the default comboboxes.
    var viewChanged = Array.prototype.some.call(form.querySelectorAll('[data-filter-group]'), function (g) {
      var firstView = g.querySelector('[data-filter-value]');
      return firstView && firstView.getAttribute('aria-pressed') !== 'true';
    });
    form.setAttribute('data-changed', String(changed > 0 || viewChanged || query !== ''));
    var shown = 0;
    results.querySelectorAll('[data-tags]').forEach(function (item) {
      var itemTags = item.getAttribute('data-tags').split(' ');
      var match = groups.every(function (g) {
        var hit = g.values.some(function (v) { return itemTags.indexOf(v) > -1; });
        return g.out ? !hit : hit;
      }) && (item.getAttribute('data-text') || '').indexOf(query) > -1;
      item.setAttribute('data-match', String(match));
      if (match) shown++;
    });
    results.setAttribute('data-results', shown ? 'some' : 'none');
    form.setAttribute('data-active', String(groups.length > 0 || query !== ''));
  }

  // Phone field (spec M3-09; PHONE_COUNTRIES in src/lib/phone-countries.ts): a [data-phone-countries] combobox lists
  // the eight most used codes in its HTML; this adds every other country A to Z, cloned from its last option, with
  // the browser's English names. Calling code: the countries that use it (from libphonenumber-js 1.13.18).
  var OTHER_COUNTRIES =
    '1:AG AI AS BB BM BS DM DO GD GU JM KN KY LC MP MS PR SX TC TT VC VG VI,7:RU KZ,20:EG,27:ZA,30:GR,' +
    '31:NL,32:BE,33:FR,34:ES,36:HU,39:IT VA,40:RO,41:CH,43:AT,44:GG IM JE,45:DK,46:SE,47:NO SJ,48:PL,' +
    '49:DE,51:PE,52:MX,53:CU,54:AR,55:BR,56:CL,57:CO,58:VE,60:MY,61:AU CC CX,62:ID,63:PH,64:NZ,65:SG,' +
    '66:TH,81:JP,82:KR,84:VN,86:CN,90:TR,91:IN,93:AF,94:LK,95:MM,98:IR,211:SS,212:MA EH,213:DZ,216:TN,' +
    '218:LY,220:GM,221:SN,222:MR,223:ML,224:GN,225:CI,226:BF,227:NE,228:TG,229:BJ,230:MU,231:LR,232:SL,' +
    '233:GH,234:NG,235:TD,236:CF,237:CM,238:CV,239:ST,240:GQ,241:GA,242:CG,243:CD,244:AO,245:GW,246:IO,' +
    '247:AC,248:SC,249:SD,250:RW,251:ET,252:SO,253:DJ,254:KE,255:TZ,256:UG,257:BI,258:MZ,260:ZM,261:MG,' +
    '262:RE YT,263:ZW,264:NA,265:MW,266:LS,267:BW,268:SZ,269:KM,290:SH TA,291:ER,297:AW,298:FO,299:GL,' +
    '350:GI,351:PT,352:LU,353:IE,354:IS,355:AL,356:MT,357:CY,358:FI AX,359:BG,370:LT,371:LV,372:EE,373:MD,' +
    '374:AM,375:BY,376:AD,377:MC,378:SM,380:UA,381:RS,382:ME,383:XK,385:HR,386:SI,387:BA,389:MK,420:CZ,' +
    '421:SK,423:LI,500:FK,501:BZ,502:GT,503:SV,504:HN,505:NI,506:CR,507:PA,508:PM,509:HT,590:GP BL MF,' +
    '591:BO,592:GY,593:EC,594:GF,595:PY,596:MQ,597:SR,598:UY,599:CW BQ,670:TL,672:NF,673:BN,674:NR,675:PG,' +
    '676:TO,677:SB,678:VU,679:FJ,680:PW,681:WF,682:CK,683:NU,685:WS,686:KI,687:NC,688:TV,689:PF,690:TK,' +
    '691:FM,692:MH,850:KP,852:HK,853:MO,855:KH,856:LA,880:BD,886:TW,960:MV,961:LB,962:JO,963:SY,964:IQ,' +
    '965:KW,967:YE,970:PS,972:IL,973:BH,975:BT,976:MN,977:NP,992:TJ,993:TM,994:AZ,995:GE,996:KG,998:UZ';
  function fillPhoneCountries(box) {
    var names = new Intl.DisplayNames(['en'], { type: 'region' });
    var options = box.querySelectorAll('[data-combobox-option]');
    var template = options[options.length - 1].closest('li');
    var countries = [];
    OTHER_COUNTRIES.split(',').forEach(function (entry) {
      var parts = entry.split(':');
      parts[1].split(' ').forEach(function (region) {
        countries.push({ value: region.toLowerCase(), name: names.of(region) || region, code: parts[0] });
      });
    });
    countries.sort(function (a, b) { return a.name.localeCompare(b.name, 'en'); });
    countries.forEach(function (country) {
      var item = template.cloneNode(true);
      var option = item.querySelector('[data-combobox-option]');
      var label = country.name + ' +' + country.code;
      option.setAttribute('data-value', country.value);
      option.setAttribute('data-name', label);
      option.setAttribute('aria-selected', 'false');
      option.querySelector('[data-option-label]').textContent = label;
      template.parentNode.appendChild(item);
    });
  }

  document.addEventListener('input', function (event) {
    if (event.target.hasAttribute && event.target.hasAttribute('data-combobox-search')) { searchCombobox(event.target); return; }
    var form = event.target.closest && event.target.closest('[data-filter]');
    // Several search boxes in one filter form (layout options) share their text.
    if (form && event.target.hasAttribute('data-filter-search')) {
      form.querySelectorAll('[data-filter-search]').forEach(function (i) { if (i !== event.target) i.value = event.target.value; });
    }
    if (form) applyFilter(form);
  });
  document.addEventListener('submit', function (event) {
    // Mockup forms never submit; the submit button's data-set-state shows the result instead.
    if (event.target.hasAttribute('data-filter') || event.target.hasAttribute('data-mock-form')) event.preventDefault();
  });
  document.addEventListener('reset', function (event) {
    var form = event.target;
    if (!form.hasAttribute('data-filter')) return;
    var groups = form.querySelectorAll('[data-filter-group]');
    (groups.length ? Array.prototype.slice.call(groups) : [form]).forEach(function (group) {
      group.querySelectorAll('[data-filter-value]').forEach(function (b, n) {
        b.setAttribute('aria-pressed', String(n === 0));
      });
    });
    form.querySelectorAll('[data-combobox]').forEach(resetCombobox);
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

  // Card photo carousel (mockup only; shadcn Carousel on Embla in the app). [data-carousel] holds
  // [data-carousel-slide] photos and one [data-carousel-dot] and [data-carousel-count] per photo,
  // [data-carousel-step="-1|1"] buttons and a [data-carousel-open] "View photos" button. Flips data-active,
  // data-index and the button's data-viewer-open, so the viewer opens on the photo the card shows.
  // A horizontal swipe of 40 px or more moves one photo; nothing plays by itself.
  function stepCarousel(carousel, delta) {
    var count = carousel.querySelectorAll('[data-carousel-slide]').length;
    var index = (Number(carousel.getAttribute('data-index') || 0) + delta + count) % count;
    carousel.setAttribute('data-index', String(index));
    ['[data-carousel-slide]', '[data-carousel-dot]', '[data-carousel-count]'].forEach(function (selector) {
      carousel.querySelectorAll(selector).forEach(function (el, k) { el.setAttribute('data-active', String(k === index)); });
    });
    carousel.querySelectorAll('[data-carousel-open]').forEach(function (b) { b.setAttribute('data-viewer-open', String(index)); });
  }
  var swipeStart = null;
  document.addEventListener('pointerdown', function (event) {
    var carousel = event.target.closest && event.target.closest('[data-carousel]');
    swipeStart = carousel ? { carousel: carousel, x: event.clientX } : null;
  });
  document.addEventListener('pointerup', function (event) {
    if (!swipeStart) return;
    var dx = event.clientX - swipeStart.x;
    if (Math.abs(dx) >= 40) {
      var swiped = swipeStart.carousel;
      swiped.setAttribute('data-swiped', 'true');
      stepCarousel(swiped, dx < 0 ? 1 : -1);
      // The click that follows a swipe is ignored; the flag is cleared right after it.
      setTimeout(function () { swiped.removeAttribute('data-swiped'); }, 0);
    }
    swipeStart = null;
  });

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

  // Board drag (spec M4-09, web M4-01 AC-11): [data-drag-item] cards (draggable) drop on a [data-drop-zone="<status>"]
  // in the same [data-drag-scope]; the card moves into the list named by data-drop-into, the [data-count] numbers
  // follow and #drop-toast tells the result. An unassigned New lead is refused, as the API does. "Move to" items
  // (data-move-to, inside the card or naming it with data-move-item) do the same without dragging. The [data-drag-board] gets data-dragging while a card is held.
  var dropTimer;
  function showDropToast(tone, title, body) {
    var toast = document.getElementById('drop-toast');
    if (!toast) return;
    toast.setAttribute('data-tone', tone);
    toast.setAttribute('role', tone === 'error' ? 'alert' : 'status');
    toast.querySelector('[data-drop-title]').textContent = title;
    toast.querySelector('[data-drop-body]').textContent = body;
    toast.setAttribute('data-state', 'closed');
    void toast.offsetWidth;
    toast.setAttribute('data-state', 'open');
    clearTimeout(dropTimer);
    dropTimer = setTimeout(function () { toast.setAttribute('data-state', 'closed'); }, 4000);
  }
  function moveLead(item, zone) {
    var from = item.getAttribute('data-status');
    var to = zone.getAttribute('data-drop-zone');
    var label = zone.getAttribute('data-drop-label');
    var name = item.getAttribute('data-name');
    var list = document.querySelector(zone.getAttribute('data-drop-into'));
    if (from === to || !list) return;
    if (from === 'new' && item.hasAttribute('data-unassigned')) {
      showDropToast('error', 'Assign this lead before moving it to ' + label, name + ' stays in New.');
      return;
    }
    list.insertBefore(item, list.firstChild);
    item.setAttribute('data-status', to);
    item.setAttribute('data-tags', (item.getAttribute('data-tags') || '').replace(from, to));
    var scope = zone.closest('[data-drag-scope]');
    [[from, -1], [to, 1]].forEach(function (pair) {
      scope.querySelectorAll('[data-count="' + pair[0] + '"] span').forEach(function (span) {
        if (!span.children.length && /^\d+$/.test(span.textContent)) span.textContent = String(Number(span.textContent) + pair[1]);
      });
    });
    showDropToast('ok', 'Lead updated', name + ' is now ' + label + '.');
  }
  function initBoardDrag(board) {
    var held = null;
    function clearOver() {
      board.querySelectorAll('[data-over]').forEach(function (zone) { zone.removeAttribute('data-over'); });
    }
    function zoneFor(event) {
      var zone = held && event.target.closest && event.target.closest('[data-drop-zone]');
      return zone && zone.closest('[data-drag-scope]') === held.closest('[data-drag-scope]') ? zone : null;
    }
    board.addEventListener('dragstart', function (event) {
      var item = event.target.closest && event.target.closest('[data-drag-item]');
      if (!item) return;
      held = item;
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', item.getAttribute('data-name'));
      // After the browser takes its drag picture, so the picture is not the faded card.
      setTimeout(function () { item.setAttribute('data-dragging', ''); board.setAttribute('data-dragging', ''); }, 0);
    });
    board.addEventListener('dragend', function () {
      if (held) held.removeAttribute('data-dragging');
      held = null;
      board.removeAttribute('data-dragging');
      clearOver();
    });
    board.addEventListener('dragover', function (event) {
      var zone = zoneFor(event);
      if (!zone) { clearOver(); return; }
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      if (!zone.hasAttribute('data-over')) { clearOver(); zone.setAttribute('data-over', ''); }
    });
    board.addEventListener('drop', function (event) {
      var zone = zoneFor(event);
      if (!zone) return;
      event.preventDefault();
      clearOver();
      moveLead(held, zone);
    });
  }
  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest('[data-move-to]');
    var item = button && (button.closest('[data-drag-item]') ||
      (button.hasAttribute('data-move-item') && document.querySelector(button.getAttribute('data-move-item'))));
    var scope = item && item.closest('[data-drag-scope]');
    var zone = scope && scope.querySelector('[data-drop-zone="' + button.getAttribute('data-move-to') + '"]');
    if (zone) moveLead(item, zone);
  });

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-drag-board]').forEach(initBoardDrag);
    document.querySelectorAll('[data-slideshow]').forEach(initSlideshow);
    document.querySelectorAll('[data-count-up]').forEach(initCountUp);
    document.querySelectorAll('[data-phone-countries]').forEach(fillPhoneCountries);
    // ?name=value presets a filter button, or a "Mockup only" preview switch whose target is #name (spec M3-08:
    // m3-02-vendor-form.html?page=new), or fills the form fields marked data-prefill with that name.
    new URLSearchParams(location.search).forEach(function (value, name) {
      var button = document.querySelector('[data-filter-group="' + name + '"] [data-filter-value="' + value + '"]');
      if (button) { button.click(); return; }
      var preset = document.querySelector('[data-state-group="#' + name + '"] [data-set-state="' + value + '"]');
      if (preset) { preset.click(); return; }
      document.querySelectorAll('[data-prefill][name="' + name + '"]').forEach(function (field) {
        if (field.hasAttribute('data-combobox')) setCombobox(field, value);
        else if (field.type === 'radio' || field.type === 'checkbox') field.checked = field.value === value;
        else field.value = value;
      });
    });
    // Account tabs (spec M5-10 AC-1): on a phone the row scrolls sideways, so it starts with the current tab in view.
    // Runs after load, once the Tailwind browser script has styled the row.
    window.addEventListener('load', function () {
      setTimeout(function () {
        document.querySelectorAll('nav[aria-label="Your account"] [aria-current="page"]').forEach(function (tab) {
          var row = tab.closest('nav');
          var offset = tab.getBoundingClientRect().left - row.getBoundingClientRect().left;
          row.scrollLeft += offset - (row.clientWidth - tab.offsetWidth) / 2;
        });
      }, 300);
    });
    syncThemeButtons();
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  });
})();
