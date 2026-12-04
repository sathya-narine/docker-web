/*
 * Claybanks Township: small enhancements on top of plain HTML pages.
 * Every page works without this file; it adds:
 *   1. the mobile menu button
 *   2. next Board meeting dates
 *   3. photo slideshows
 *   4. form checking with an accessible error summary
 * Accessibility notes are next to each part (WCAG 2.1 AA).
 */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Mobile menu ---------- */
  // Escape closes the menu and returns focus to the button (WCAG 2.1.2, 2.4.3).
  function initMenu() {
    var button = document.querySelector('.menu-toggle');
    var nav = document.getElementById('primary-nav');
    if (!button || !nav) return;
    function setOpen(open) {
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('is-open', open);
    }
    button.addEventListener('click', function () {
      setOpen(button.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        button.focus();
      }
    });
  }

  /* ---------- 2. Board meeting dates ---------- */
  // The Board meets on the second Monday of each month at 7:00 p.m.
  function secondMonday(year, month) {
    var first = new Date(year, month, 1);
    var offset = (8 - first.getDay()) % 7; // days until the first Monday
    return new Date(year, month, 1 + offset + 7, 19, 0);
  }
  function nextBoardMeeting(from) {
    var candidate = secondMonday(from.getFullYear(), from.getMonth());
    if (candidate < from) candidate = secondMonday(from.getFullYear(), from.getMonth() + 1);
    return candidate;
  }
  function formatLongDate(d) {
    return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  }
  function initMeetingDates() {
    var now = new Date();
    document.querySelectorAll('[data-next-meeting]').forEach(function (el) {
      var m = nextBoardMeeting(now);
      el.setAttribute('datetime', m.toISOString());
      el.textContent = formatLongDate(m);
    });
    document.querySelectorAll('[data-upcoming-meetings]').forEach(function (tbody) {
      var count = Number(tbody.getAttribute('data-upcoming-meetings')) || 4;
      var rows = [];
      var from = now;
      for (var i = 0; i < count; i += 1) {
        var m = nextBoardMeeting(from);
        rows.push('<tr><td><time datetime="' + m.toISOString() + '">' + formatLongDate(m) +
          '</time></td><td>7:00 p.m.</td></tr>');
        from = new Date(m.getFullYear(), m.getMonth(), m.getDate() + 1);
      }
      tbody.innerHTML = rows.join('');
    });
    document.querySelectorAll('[data-current-year]').forEach(function (el) {
      el.textContent = String(now.getFullYear());
    });
  }

  /* ---------- 3. Slideshows ---------- */
  // WAI-ARIA APG carousel pattern. Two modes:
  //  - autoplay: changes every 6 seconds with a visible Pause/Play button
  //    (WCAG 2.2.2). Doesn't auto-play if the user asked for reduced motion.
  //    Changes aren't announced, so screen readers aren't interrupted.
  //  - manual: Previous/Next buttons that wrap around, so focus is never
  //    stranded. Each change announces "Photo X of Y" and what it shows (4.1.3).
  // Photos sit in a fixed frame, so the buttons never move.
  var INTERVAL_MS = 6000;

  function initSlideshow(root) {
    var dataEl = root.querySelector('.slideshow__data');
    var img = root.querySelector('.slideshow__img');
    if (!dataEl || !img) return;
    var slides = JSON.parse(dataEl.textContent);
    var total = slides.length;
    var index = Number(root.getAttribute('data-start')) || 0;

    function preload(i) {
      var n = slides[(i + total) % total];
      var p = new Image();
      p.src = n.src;
    }
    function show(i) {
      index = (i + total) % total;
      var s = slides[index];
      img.srcset = s.srcset;
      img.src = s.src;
      img.width = s.width;
      img.height = s.height;
      img.alt = s.alt;
      preload(index + 1);
    }
    preload(index + 1);

    if (root.getAttribute('data-slideshow') === 'autoplay') {
      var toggle = root.querySelector('.slideshow__toggle');
      var timer = null;
      var setPlaying = function (on) {
        clearInterval(timer);
        timer = on ? setInterval(function () { show(index + 1); }, INTERVAL_MS) : null;
        toggle.innerHTML = on
          ? '<span aria-hidden="true">❚❚</span>Pause slideshow'
          : '<span aria-hidden="true">▶</span>Play slideshow';
      };
      toggle.addEventListener('click', function () { setPlaying(!timer); });
      setPlaying(!reducedMotion);
      toggle.hidden = false;
    } else {
      var controls = root.querySelector('.slideshow__controls');
      var count = root.querySelector('.slideshow__count');
      var live = root.querySelector('[aria-live]');
      controls.querySelectorAll('[data-step]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          show(index + Number(btn.getAttribute('data-step')));
          count.textContent = (index + 1) + ' / ' + total;
          live.textContent = 'Photo ' + (index + 1) + ' of ' + total + '. ' + slides[index].alt;
        });
      });
      controls.hidden = false;
    }
  }

  /* ---------- 4. Forms ---------- */
  // Errors are explained in text next to each field and listed in a summary
  // that receives focus on a failed submit, with links to each field
  // (WCAG 3.3.1, 3.3.3, 2.4.3). Fields marked aria-invalid.
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var validators = {
    contact: function (v) {
      var e = {};
      if (!v.recipient) e.recipient = 'Choose who should receive your message.';
      if (!v.name.trim()) e.name = 'Enter your name.';
      if (!v.email.trim()) e.email = 'Enter your email address so we can reply.';
      else if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter an email address in the format name@example.com.';
      if (v.phone && v.phone.replace(/\D/g, '').length < 10) e.phone = 'Enter a 10-digit phone number, for example 231-555-0100.';
      if (!v.message.trim()) e.message = 'Enter your message.';
      else if (v.message.length > 5000) e.message = 'Your message must be 5,000 characters or fewer.';
      return e;
    },
    accessibility: function (v) {
      var e = {};
      if (!v.description.trim()) e.description = 'Describe the problem you had.';
      if (!v.contactMethod) e.contactMethod = 'Choose how we should contact you.';
      if (v.contactMethod === 'email' && !v.email.trim()) e.email = 'Enter your email address, or choose a different contact method.';
      if (v.email && !EMAIL_RE.test(v.email.trim())) e.email = 'Enter an email address in the format name@example.com.';
      if (v.contactMethod === 'phone' && !v.phone.trim()) e.phone = 'Enter your phone number, or choose a different contact method.';
      return e;
    },
  };

  function initForm(form) {
    var validate = validators[form.getAttribute('data-accessible-form')];
    if (!validate) return;
    var errors = {};
    var summary = null;

    function values() {
      var v = {};
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name) return;
        if (el.type === 'radio') { if (el.checked) v[el.name] = el.value; else if (!(el.name in v)) v[el.name] = ''; }
        else v[el.name] = el.value;
      });
      return v;
    }
    function control(name) { return form.querySelector('[name="' + name + '"]'); }
    function labelFor(name) {
      var el = control(name);
      if (!el) return '';
      if (el.type === 'radio') return el.closest('fieldset').getAttribute('data-label');
      return el.getAttribute('data-label');
    }
    function describe(el, ids) {
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    }

    // Show or clear the error next to one field.
    function renderFieldError(name) {
      var el = control(name);
      if (!el) return;
      var isGroup = el.type === 'radio';
      var holder = isGroup ? el.closest('fieldset') : el.closest('.field');
      var errId = name + '-error';
      var old = document.getElementById(errId);
      if (old) old.remove();
      var hint = document.getElementById(name + '-hint');
      var msg = errors[name];
      if (msg) {
        var p = document.createElement('p');
        p.id = errId;
        p.className = 'field__error';
        p.innerHTML = '<span class="visually-hidden">Error: </span>';
        p.appendChild(document.createTextNode(msg));
        if (isGroup) holder.querySelector('legend').after(p);
        else (hint || holder.querySelector('label')).after(p);
      }
      if (isGroup) {
        describe(holder, msg ? [errId] : []);
      } else {
        holder.classList.toggle('field--error', !!msg);
        if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
        describe(el, [hint ? hint.id : null, msg ? errId : null].filter(Boolean));
      }
    }

    function renderSummary() {
      var names = Object.keys(errors);
      if (summary) { summary.remove(); summary = null; }
      if (!names.length) return;
      summary = document.createElement('div');
      summary.className = 'error-summary';
      summary.tabIndex = -1;
      summary.setAttribute('aria-labelledby', 'error-summary-title');
      var h = document.createElement('h2');
      h.id = 'error-summary-title';
      h.textContent = 'There ' + (names.length === 1 ? 'is 1 problem' : 'are ' + names.length + ' problems') + ' with your submission';
      var ul = document.createElement('ul');
      names.forEach(function (name) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + control(name).id;
        a.textContent = (labelFor(name) ? labelFor(name) + ': ' : '') + errors[name];
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var target = control(name);
          target.focus();
          target.scrollIntoView({ block: 'center' });
        });
        li.appendChild(a);
        ul.appendChild(li);
      });
      summary.appendChild(h);
      summary.appendChild(ul);
      var note = form.querySelector('#form-required-note');
      if (note) note.after(summary); else form.prepend(summary);
    }

    // Accessibility form: Email or Phone becomes required to match the chosen contact method.
    function syncRequired() {
      var method = values().contactMethod;
      if (method === undefined) return;
      [['email', 'email'], ['phone', 'phone']].forEach(function (pair) {
        var el = control(pair[0]);
        if (!el) return;
        var req = method === pair[1];
        el.required = req;
        el.closest('.field').querySelector('.field__req').textContent = req ? '(required)' : '(optional)';
      });
    }

    // Clear a field's error as soon as the user edits it.
    form.addEventListener('input', function (e) {
      var name = e.target.name;
      if (name === 'contactMethod') syncRequired();
      if (name && errors[name]) {
        delete errors[name];
        renderFieldError(name);
        renderSummary();
      }
    });
    form.addEventListener('change', function (e) {
      if (e.target.name === 'contactMethod') {
        syncRequired();
        if (errors.contactMethod) { delete errors.contactMethod; renderFieldError('contactMethod'); renderSummary(); }
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = values();
      var previous = Object.keys(errors);
      errors = validate(v);
      previous.concat(Object.keys(errors)).forEach(renderFieldError);
      renderSummary();
      var notice = form.querySelector('[data-form-unavailable]');
      if (summary) {
        if (notice) notice.hidden = true;
        summary.focus();
        return;
      }
      if (v.website) return; // spam trap filled in: ignore quietly
      // No server yet: say so plainly and move focus to the message (WCAG 3.3.4, 4.1.3).
      if (notice) { notice.hidden = false; notice.focus(); }
    });
    syncRequired();
  }

  function init() {
    initMenu();
    initMeetingDates();
    document.querySelectorAll('[data-slideshow]').forEach(initSlideshow);
    document.querySelectorAll('form[data-accessible-form]').forEach(initForm);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
